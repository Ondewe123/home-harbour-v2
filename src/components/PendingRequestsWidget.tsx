import { supabase } from "@/lib/supabase";
import RequestActionButtons from "./RequestActionButtons";

export default async function PendingRequestsWidget() {
    const { data: requests, error } = await supabase
        .from("requests")
        .select(`
      id,
      quantity_requested,
      notes,
      products ( name, default_image_url ),
      users ( name )
    `)
        .eq("status", "Pending")
        .order("created_at", { ascending: false });

    if (error) {
        return <div className="text-red-500 mb-8 p-4 rounded-2xl bg-red-500/10 border border-red-500/20">Failed to load requests: {error.message}</div>;
    }

    if (!requests || requests.length === 0) {
        return null; // Don't render anything if no pending requests
    }

    return (
        <div className="mb-8">
            <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-4">
                Pending Requests
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {requests.map((req: any) => (
                    <div key={req.id} className="bg-card-bg border border-input-border rounded-xl p-4 flex items-center justify-between gap-4 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-4 flex-1 min-w-0">
                            {req.products?.default_image_url ? (
                                <img src={req.products.default_image_url} alt={req.products.name} className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl object-cover shrink-0" />
                            ) : (
                                <span className="w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center bg-brand-teal/10 rounded-xl text-2xl shrink-0">📦</span>
                            )}
                            <div className="truncate">
                                <h3 className="font-semibold text-foreground truncate">{req.products?.name} (x{req.quantity_requested})</h3>
                                <p className="text-sm text-muted truncate">Requested by: {req.users?.name || "Unknown"}</p>
                                {req.notes && <p className="text-sm text-muted italic mt-0.5 truncate">"{req.notes}"</p>}
                            </div>
                        </div>
                        <RequestActionButtons requestId={req.id} />
                    </div>
                ))}
            </div>
        </div>
    );
}
