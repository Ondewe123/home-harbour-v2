"use client";

import { signOut } from "next-auth/react";

export default function SignOutButton() {
    return (
        <button
            onClick={() => signOut()}
            className="px-4 py-1.5 text-sm font-medium border border-input-border text-foreground hover:bg-input-bg rounded-xl transition-colors"
        >
            Switch Account
        </button>
    );
}
