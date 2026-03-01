"use server";

import { revalidatePath } from "next/cache";
import { supabase } from "@/lib/supabase";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { addShoppingListItem } from "@/lib/googleTasks";
import { genAI } from "@/lib/ai";

export async function parseReceiptImage(formData: FormData) {
    const file = formData.get("image") as File;
    if (!file) {
        return { success: false, error: "No image provided" };
    }

    try {
        const buffer = await file.arrayBuffer();
        const base64Image = Buffer.from(buffer).toString("base64");

        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        const result = await model.generateContent([
            {
                inlineData: {
                    data: base64Image,
                    mimeType: file.type
                }
            },
            "Analyze this Kenyan supermarket receipt (e.g., Naivas, Carrefour). Extract the purchased items. Return ONLY a valid JSON array of objects with the following keys: extractedName (string), quantity (number), totalPrice (number). Do not include markdown formatting."
        ]);

        const textResponse = result.response.text();
        const cleanedText = textResponse.replace(/```json/g, "").replace(/```/g, "").trim();
        const items = JSON.parse(cleanedText);

        return { success: true, items };
    } catch (error: any) {
        console.error("Error parsing receipt:", error);
        return { success: false, error: error.message || "Failed to parse receipt" };
    }
}

export async function commitReceiptData(items: Array<{ extractedName: string; quantity: number; totalPrice: number }>, storeName: string) {
    // 1. Get the current user's session to find the household_id (or we can just query the first one for now as per simple setup)
    const { data: household } = await supabase.from("households").select("id").limit(1).single();
    if (!household) return { success: false, error: "No household found" };

    try {
        for (const item of items) {
            // Check if product exists
            let { data: product } = await supabase
                .from("products")
                .select("id")
                .ilike("name", `%${item.extractedName}%`)
                .limit(1)
                .single();

            let productId = product?.id;

            // If not found, create new product
            if (!productId) {
                const { data: newProduct, error: createProductError } = await supabase
                    .from("products")
                    .insert([{ name: item.extractedName }])
                    .select("id")
                    .single();

                if (createProductError || !newProduct) {
                    console.error("Failed to create product for", item.extractedName, createProductError);
                    continue; // Skip this item on error
                }
                productId = newProduct.id;

                // Also create an inventory record for the new product
                await supabase.from("inventory").insert([{
                    household_id: household.id,
                    product_id: productId,
                    current_quantity: 0
                }]);
            }

            // Get current inventory id to update quantity later (or just use upsert)
            const { data: inventoryData } = await supabase
                .from("inventory")
                .select("id, current_quantity")
                .eq("product_id", productId)
                .limit(1)
                .single();

            if (inventoryData) {
                // Update Inventory
                await supabase
                    .from("inventory")
                    .update({ current_quantity: inventoryData.current_quantity + item.quantity })
                    .eq("id", inventoryData.id);
            }

            // Insert Price History
            const pricePerUnit = item.totalPrice / item.quantity;
            await supabase
                .from("price_history")
                .insert([{
                    product_id: productId,
                    store_name: storeName,
                    price: pricePerUnit,
                    source: "Receipt_OCR"
                }]);
        }

        revalidatePath("/");
        revalidatePath("/scan");
        return { success: true };
    } catch (error: any) {
        console.error("Error committing receipt data:", error);
        return { success: false, error: error.message };
    }
}

export async function deductInventoryItem(inventoryId: string) {
    // First, get the current quantity to prevent going below 0
    const { data: item, error: fetchError } = await supabase
        .from("inventory")
        .select("current_quantity")
        .eq("id", inventoryId)
        .single();

    if (fetchError || !item) {
        return { success: false, error: "Item not found" };
    }

    if (item.current_quantity <= 0) {
        return { success: false, error: "Quantity already at zero" };
    }

    const { error: updateError } = await supabase
        .from("inventory")
        .update({ current_quantity: item.current_quantity - 1 })
        .eq("id", inventoryId);

    if (updateError) {
        return { success: false, error: updateError.message };
    }

    revalidatePath("/");
    return { success: true };
}

export async function createRequest(productId: string, quantity: number, notes?: string) {
    const { error } = await supabase
        .from("requests")
        .insert([{
            product_id: productId,
            quantity_requested: quantity,
            notes,
            status: 'Pending'
        }]);

    if (error) {
        return { success: false, error: error.message };
    }

    revalidatePath("/");
    return { success: true };
}

export async function updateRequestStatus(requestId: string, status: 'Approved' | 'Rejected') {
    const { error } = await supabase
        .from("requests")
        .update({ status })
        .eq("id", requestId);

    if (error) {
        return { success: false, error: error.message };
    }

    if (status === 'Approved') {
        const session = await getServerSession(authOptions);
        const accessToken = (session as any)?.accessToken;

        if (accessToken) {
            // Get product name and request details to populate the task
            const { data: request, error: fetchError } = await supabase
                .from("requests")
                .select(`
                    quantity_requested, 
                    notes, 
                    products ( name )
                `)
                .eq("id", requestId)
                .single();

            if (!fetchError && request && request.products) {
                const productName = (request.products as any).name;
                const taskNotes = `Quantity: ${request.quantity_requested}${request.notes ? `\nNotes: ${request.notes}` : ''}`;

                try {
                    await addShoppingListItem(
                        accessToken,
                        process.env.GOOGLE_TASKS_LIST_ID || '@default',
                        productName,
                        taskNotes
                    );
                } catch (err) {
                    console.error("Failed to sync to Google Tasks API:", err);
                }
            }
        } else {
            console.warn("No Google Tasks access token found in session.");
        }
    }

    revalidatePath("/");
    return { success: true };
}
