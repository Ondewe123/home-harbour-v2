"use client";

import { useState } from "react";
import { parseReceiptImage, commitReceiptData } from "@/app/actions";

export default function ScanPage() {
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [parsedItems, setParsedItems] = useState<Array<{ extractedName: string; quantity: number; totalPrice: number }>>([]);
    const [storeName, setStoreName] = useState("Unknown Store");
    const [isCommitting, setIsCommitting] = useState(false);

    const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Create a local preview URL
        const previewUrl = URL.createObjectURL(file);
        setImagePreview(previewUrl);

        setIsLoading(true);

        const formData = new FormData();
        formData.append("image", file);

        const result = await parseReceiptImage(formData);

        if (result.success && result.items) {
            setParsedItems(result.items);
        } else {
            console.error(result.error);
            alert("Failed to parse receipt: " + result.error);
        }

        setIsLoading(false);
    };

    const handleItemChange = (index: number, field: string, value: string | number) => {
        const updatedItems = [...parsedItems];
        updatedItems[index] = { ...updatedItems[index], [field]: value };
        setParsedItems(updatedItems);
    };

    const handleCommit = async () => {
        setIsCommitting(true);
        const result = await commitReceiptData(parsedItems, storeName);
        if (result.success) {
            alert("Data committed successfully!");
            setParsedItems([]);
            setImagePreview(null);
        } else {
            alert("Failed to commit data: " + result.error);
        }
        setIsCommitting(false);
    };

    return (
        <div className="container mx-auto p-4 max-w-4xl space-y-6">
            <h1 className="text-3xl font-bold mb-6 text-gold-500">Scan Receipt</h1>

            {!parsedItems.length ? (
                <div className="flex flex-col items-center justify-center p-12 border-2 border-dashed border-gray-600 rounded-lg bg-gray-800">
                    <label className="cursor-pointer bg-gold-600 hover:bg-gold-500 text-white font-bold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2">
                        <span>Capture or Upload Receipt</span>
                        <input
                            type="file"
                            accept="image/*"
                            capture="environment"
                            className="hidden"
                            onChange={handleImageChange}
                            disabled={isLoading}
                        />
                    </label>
                    {isLoading && <p className="mt-4 text-gray-400">Analyzing receipt with AI...</p>}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Image Thumbnail */}
                    <div className="space-y-4">
                        <h2 className="text-xl font-semibold">Captured Image</h2>
                        {imagePreview && (
                            <img src={imagePreview} alt="Receipt Preview" className="w-full rounded-lg max-h-[600px] object-contain border border-gray-700 bg-gray-900" />
                        )}
                        <button
                            onClick={() => { setParsedItems([]); setImagePreview(null); }}
                            className="w-full py-2 bg-gray-700 hover:bg-gray-600 rounded-lg font-medium transition-colors"
                        >
                            Scan Another
                        </button>
                    </div>

                    {/* Verification UI */}
                    <div className="space-y-6">
                        <h2 className="text-xl font-semibold">Verify Extracted Data</h2>

                        <div className="space-y-2">
                            <label className="text-sm text-gray-400">Store Name</label>
                            <input
                                type="text"
                                value={storeName}
                                onChange={(e) => setStoreName(e.target.value)}
                                className="w-full bg-gray-800 border border-gray-700 rounded-md py-2 px-3 text-white focus:outline-none focus:border-gold-500"
                            />
                        </div>

                        <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                            {parsedItems.map((item, index) => (
                                <div key={index} className="p-4 bg-gray-800 border border-gray-700 rounded-lg space-y-3">
                                    <div className="flex justify-between items-center bg-gray-900 rounded px-3 py-1 -mt-2 -mx-2 mb-2">
                                        <span className="text-xs text-gray-500 font-medium">Item {index + 1}</span>
                                        <button
                                            onClick={() => setParsedItems(items => items.filter((_, i) => i !== index))}
                                            className="text-red-400 hover:text-red-300 text-sm"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-400 block mb-1">Product Name</label>
                                        <input
                                            type="text"
                                            value={item.extractedName}
                                            onChange={(e) => handleItemChange(index, "extractedName", e.target.value)}
                                            className="w-full bg-gray-900 border border-gray-700 rounded py-1.5 px-2 text-sm focus:outline-none focus:border-gold-500"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-xs text-gray-400 block mb-1">Quantity</label>
                                            <input
                                                type="number"
                                                step="any"
                                                value={item.quantity}
                                                onChange={(e) => handleItemChange(index, "quantity", parseFloat(e.target.value) || 0)}
                                                className="w-full bg-gray-900 border border-gray-700 rounded py-1.5 px-2 text-sm focus:outline-none focus:border-gold-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs text-gray-400 block mb-1">Total Price</label>
                                            <input
                                                type="number"
                                                step="any"
                                                value={item.totalPrice}
                                                onChange={(e) => handleItemChange(index, "totalPrice", parseFloat(e.target.value) || 0)}
                                                className="w-full bg-gray-900 border border-gray-700 rounded py-1.5 px-2 text-sm focus:outline-none focus:border-gold-500"
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <button
                            onClick={handleCommit}
                            disabled={isCommitting || parsedItems.length === 0}
                            className="w-full py-3 bg-gold-600 hover:bg-gold-500 disabled:bg-gray-700 disabled:text-gray-500 text-white font-bold rounded-lg transition-colors mt-4"
                        >
                            {isCommitting ? "Committing..." : "Commit Data to Database"}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
