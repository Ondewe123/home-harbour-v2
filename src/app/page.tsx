import { Search } from "lucide-react";
import ThemeSwitcher from "@/components/ThemeSwitcher";
import InventoryCard from "@/components/InventoryCard";
import PendingRequestsWidget from "@/components/PendingRequestsWidget";
import SignInButton from "@/components/SignInButton";
import SignOutButton from "@/components/SignOutButton";
import { supabase } from "@/lib/supabase";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

interface InventoryProduct {
  name: string;
  default_image_url: string | null;
}

interface InventoryItem {
  id: string;
  product_id: string;
  current_quantity: number;
  products: InventoryProduct;
}

export default async function Home() {
  const session = await getServerSession(authOptions);

  let currentUserRole = 'Guest';
  if (session?.user?.email === 'chris.odeny@gmail.com') {
    currentUserRole = 'Admin';
  } else if (session?.user?.email === 'ondewe.ai@gmail.com') {
    currentUserRole = 'Contributor'; // Nanny account
  }

  const { data: items, error } = await supabase
    .from("inventory")
    .select(`
      id,
      product_id,
      current_quantity,
      products ( name, default_image_url )
    `)
    .order("current_quantity", { ascending: true });

  const inventoryItems = (items as unknown as InventoryItem[]) ?? [];

  return (
    <div className="min-h-screen bg-background">
      {/* ─── STICKY NAV BAR ─── */}
      <nav
        id="nav-bar"
        className="sticky top-0 z-50 bg-nav-bg backdrop-blur-xl border-b border-input-border"
      >
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
          {/* Logo / Brand */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-2xl">🏠</span>
            <h1 className="text-lg sm:text-xl font-bold text-foreground hidden sm:block">
              Home <span className="text-brand-teal">Harbour</span>
            </h1>
          </div>

          {/* Search Input */}
          <div className="relative flex-1 max-w-xl hidden sm:block">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
            <input
              id="fuzzy-search"
              type="text"
              placeholder="Search pantry..."
              className="w-full pl-10 pr-4 py-2 text-sm
                         bg-input-bg border border-input-border
                         rounded-xl text-foreground placeholder:text-muted
                         focus:outline-none focus:ring-2 focus:ring-brand-teal/40 focus:border-brand-teal"
            />
          </div>

          <div className="flex-1 sm:hidden"></div>

          {/* Account & Theme */}
          <div className="flex items-center gap-3">
            {session && <SignOutButton />}
            <ThemeSwitcher />
          </div>
        </div>
      </nav>

      {/* ─── MAIN CONTENT ─── */}
      <main className="max-w-6xl mx-auto px-4 py-6 sm:py-8">

        {/* Role-Based Dashboard */}
        {!session ? (
          <div className="mb-8 p-6 bg-card-bg border border-input-border rounded-2xl flex flex-col items-center justify-center text-center gap-4">
            <h2 className="text-xl font-bold text-foreground">Sign In Required</h2>
            <p className="text-sm text-muted max-w-md">
              Please sign in with your Google account to access your role-based features.
            </p>
            <SignInButton />
          </div>
        ) : currentUserRole === 'Admin' ? (
          <PendingRequestsWidget />
        ) : currentUserRole === 'Contributor' ? (
          <div className="mb-8 p-6 bg-brand-teal/10 border border-brand-teal/20 rounded-2xl flex flex-col sm:flex-row items-center justify-between text-brand-teal gap-4">
            <div>
              <h2 className="text-lg font-bold">Nanny Account</h2>
              <p className="text-sm opacity-80">You can request items to be restocked using the inventory cards below.</p>
            </div>
          </div>
        ) : (
          <div className="mb-8 p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-2xl">
            Unrecognized testing account. You have read-only access.
          </div>
        )}

        {/* Section Header */}
        <div className="flex items-center justify-between mb-5 sm:mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-foreground">
              Your Pantry
            </h2>
            <p className="text-sm text-muted mt-0.5">
              {inventoryItems.length} items tracked
            </p>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-teal/10 text-brand-teal text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-brand-teal animate-pulse" />
            Live
          </div>
        </div>

        {/* ─── Error State ─── */}
        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            Failed to load inventory: {error.message}
          </div>
        )}

        {/* ─── Empty State ─── */}
        {!error && inventoryItems.length === 0 && (
          <div className="text-center py-20">
            <span className="text-6xl mb-4 block">📦</span>
            <h3 className="text-lg font-semibold text-foreground mb-1">
              No items yet
            </h3>
            <p className="text-sm text-muted">
              Add products to your inventory to get started.
            </p>
          </div>
        )}

        {/* ─── INVENTORY GRID ─── */}
        <div
          id="inventory-grid"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4"
        >
          {inventoryItems.map((item) => (
            <InventoryCard
              key={item.id}
              id={item.id}
              productId={item.product_id}
              name={item.products.name}
              quantity={item.current_quantity}
              imageUrl={item.products.default_image_url}
            />
          ))}
        </div>
      </main>

      {/* ─── FOOTER ─── */}
      <footer className="text-center py-6 text-xs text-muted">
        Home Harbour V2 &middot; Inventory made simple
      </footer>
    </div>
  );
}
