"use client";

import { useTransition } from "react";
import { updateRequestStatus } from "@/app/actions";
import { Check, X } from "lucide-react";

export default function RequestActionButtons({ requestId }: { requestId: string }) {
    const [isPending, startTransition] = useTransition();

    const handleAction = (status: 'Approved' | 'Rejected') => {
        startTransition(async () => {
            await updateRequestStatus(requestId, status);
        });
    };

    return (
        <div className="flex items-center gap-2 shrink-0">
            <button
                onClick={() => handleAction('Approved')}
                disabled={isPending}
                className="w-10 h-10 rounded-full bg-green-500/10 border border-green-500/20 text-green-500 flex items-center justify-center hover:bg-green-500/20 hover:border-green-500/30 transition-all disabled:opacity-50"
                aria-label="Approve"
            >
                <Check className="w-5 h-5" />
            </button>
            <button
                onClick={() => handleAction('Rejected')}
                disabled={isPending}
                className="w-10 h-10 rounded-full bg-red-500/10 border border-red-500/20 text-red-500 flex items-center justify-center hover:bg-red-500/20 hover:border-red-500/30 transition-all disabled:opacity-50"
                aria-label="Reject"
            >
                <X className="w-5 h-5" />
            </button>
        </div>
    );
}
