"use client";

import { Minus, X } from "lucide-react";
import { useTransition, useState } from "react";
import { deductInventoryItem, createRequest } from "@/app/actions";

interface InventoryCardProps {
    id: string;
    productId: string;
    name: string;
    quantity: number;
    imageUrl: string | null;
}

export default function InventoryCard({
    id,
    productId,
    name,
    quantity,
    imageUrl,
}: InventoryCardProps) {
    const [isPending, startTransition] = useTransition();
    const [isRequesting, startRequestTransition] = useTransition();
    const [showForm, setShowForm] = useState(false);
    const [reqQty, setReqQty] = useState(1);

    const handleDeduct = () => {
        startTransition(async () => {
            await deductInventoryItem(id);
        });
    };

    const handleRequest = (e: React.FormEvent) => {
        e.preventDefault();
        startRequestTransition(async () => {
            await createRequest(productId, reqQty);
            setShowForm(false);
            setReqQty(1);
        });
    };

    return (
        <div
            className="group relative bg-card-bg rounded-2xl overflow-hidden
                 shadow-[var(--card-shadow)]
                 hover:shadow-lg hover:-translate-y-1
                 transition-all duration-300 ease-out flex flex-col"
        >
            {/* Image / Emoji area */}
            <div className="relative h-28 sm:h-32 bg-gradient-to-br from-brand-teal/10 to-brand-orange/10 flex items-center justify-center shrink-0">
                {imageUrl ? (
                    <img
                        src={imageUrl}
                        alt={name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                ) : (
                    <span className="text-5xl sm:text-6xl select-none drop-shadow-sm group-hover:scale-110 transition-transform duration-300">
                        📦
                    </span>
                )}
            </div>

            {/* Content */}
            <div className="p-3 sm:p-4 flex-1 flex flex-col">
                <div className="flex-1">
                    <h3 className="font-semibold text-sm sm:text-base text-foreground truncate">
                        {name}
                    </h3>
                    <p className="text-xs sm:text-sm text-muted mt-0.5 mb-2">
                        Qty: {quantity}
                    </p>
                </div>

                {/* Actions */}
                {showForm ? (
                    <form onSubmit={handleRequest} className="flex gap-2 items-center mt-2">
                        <input
                            title="quantity"
                            type="number"
                            min="1"
                            value={reqQty}
                            onChange={e => setReqQty(parseInt(e.target.value) || 1)}
                            className="w-14 sm:w-16 bg-input-bg border border-input-border rounded-lg px-2 py-1 text-sm focus:outline-none focus:border-brand-teal"
                        />
                        <button
                            type="submit"
                            disabled={isRequesting}
                            className="flex-1 bg-brand-teal text-white text-xs sm:text-sm font-medium py-1.5 rounded-lg hover:bg-brand-teal/90 disabled:opacity-50 transition-colors"
                        >
                            {isRequesting ? "..." : "Submit"}
                        </button>
                        <button
                            type="button"
                            onClick={() => setShowForm(false)}
                            className="p-1 sm:p-1.5 text-muted hover:text-foreground transition-colors"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </form>
                ) : (
                    <button
                        onClick={() => setShowForm(true)}
                        className="w-full mt-2 py-1.5 border border-input-border rounded-lg text-xs font-medium text-foreground hover:bg-input-bg transition-colors"
                    >
                        Request Restock
                    </button>
                )}
            </div>

            {/* 1-click deduction button */}
            <button
                id={`deduct-${name.toLowerCase().replace(/\s+/g, "-")}`}
                onClick={handleDeduct}
                disabled={isPending || quantity <= 0}
                className={`absolute top-2 right-2 w-9 h-9 sm:w-10 sm:h-10
                   bg-brand-orange rounded-full
                   flex items-center justify-center
                   shadow-lg shadow-brand-orange/30
                   hover:bg-brand-orange-light hover:shadow-xl hover:shadow-brand-orange/40
                   active:scale-90
                   transition-all duration-200 cursor-pointer
                   ${isPending ? "opacity-50 cursor-wait animate-pulse" : ""}
                   ${quantity <= 0 ? "opacity-30 cursor-not-allowed" : ""}`}
                aria-label={`Deduct one ${name}`}
            >
                <Minus className="w-4 h-4 sm:w-5 sm:h-5 text-white" strokeWidth={3} />
            </button>
        </div>
    );
}
