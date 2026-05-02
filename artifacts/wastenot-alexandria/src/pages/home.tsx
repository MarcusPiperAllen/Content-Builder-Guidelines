import { useState, useMemo, useRef } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, Plus, Leaf, Loader2 } from "lucide-react";
import { Deal, Store, Neighborhood, SortOption } from "@/types/deal";
import { storage } from "@/lib/storage";
import { compressImageFile } from "@/lib/image";
import { DealCard } from "@/components/DealCard";
import { FilterBar } from "@/components/FilterBar";
import { HotSpot } from "@/components/HotSpot";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

// We pass the in-progress photo to the Add Deal page via sessionStorage to
// avoid stuffing a base64 string into the URL.
const PENDING_PHOTO_KEY = "wastenot_pending_photo";

export default function Home() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const photoInputRef = useRef<HTMLInputElement>(null);

  const [deals, setDeals] = useState<Deal[]>(() => storage.getDeals());
  const [favorites, setFavorites] = useState<string[]>(() => storage.getFavorites());
  const [activeStore, setActiveStore] = useState<Store | "All">("All");
  const [activeNeighborhood, setActiveNeighborhood] = useState<Neighborhood | "All">("All");
  const [sortBy, setSortBy] = useState<SortOption>("discount");
  const [photoBusy, setPhotoBusy] = useState(false);

  const filteredDeals = useMemo(() => {
    let result = [...deals];
    if (activeStore !== "All") result = result.filter(d => d.store === activeStore);
    if (activeNeighborhood !== "All") result = result.filter(d => d.neighborhood === activeNeighborhood);

    if (sortBy === "discount") {
      result.sort((a, b) => b.savingsPct - a.savingsPct);
    } else if (sortBy === "expiration") {
      result.sort((a, b) => new Date(a.expirationDate).getTime() - new Date(b.expirationDate).getTime());
    } else if (sortBy === "budget") {
      result.sort((a, b) => {
        const aBuster = a.savingsPct >= 50 ? 1 : 0;
        const bBuster = b.savingsPct >= 50 ? 1 : 0;
        if (aBuster !== bBuster) return bBuster - aBuster;
        return b.savingsPct - a.savingsPct;
      });
    }

    result.sort((a, b) => Number(a.soldOut ?? false) - Number(b.soldOut ?? false));
    return result;
  }, [deals, activeStore, activeNeighborhood, sortBy]);

  const activeCount = deals.filter(d => !d.soldOut).length;

  const handlePhotoSelected = async (file: File | undefined) => {
    if (!file) return;
    setPhotoBusy(true);
    try {
      const dataUrl = await compressImageFile(file);
      try {
        sessionStorage.setItem(PENDING_PHOTO_KEY, dataUrl);
      } catch {
        // sessionStorage quota issues are extremely rare with one image, but
        // we still degrade gracefully by routing without the prefilled photo.
        toast({
          title: "Photo too large to carry over",
          description: "Try uploading the photo again from the Add Deal form.",
          variant: "destructive",
        });
        setPhotoBusy(false);
        return;
      }
      setLocation("/add");
    } catch (e) {
      toast({
        title: "Could not load that photo",
        description: e instanceof Error ? e.message : "Try a different image.",
        variant: "destructive",
      });
    } finally {
      setPhotoBusy(false);
      if (photoInputRef.current) photoInputRef.current.value = "";
    }
  };

  return (
    <div className="min-h-screen bg-background pb-28">
      {/* Hidden file input for the FAB Add Photo flow */}
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => handlePhotoSelected(e.target.files?.[0])}
        data-testid="input-fab-photo"
      />

      {/* Hero strip */}
      <div className="px-4 pt-5 pb-4">
        <div className="max-w-2xl mx-auto space-y-4">
          <HotSpot deals={deals} />
          <p className="text-sm text-muted-foreground" data-testid="text-deal-count">
            <span className="font-semibold text-foreground">{activeCount}</span> active{" "}
            {activeCount === 1 ? "deal" : "deals"} across Alexandria
          </p>
          <FilterBar
            activeStore={activeStore}
            onStoreChange={setActiveStore}
            activeNeighborhood={activeNeighborhood}
            onNeighborhoodChange={setActiveNeighborhood}
            sortBy={sortBy}
            onSortChange={setSortBy}
            favorites={favorites}
          />
        </div>
      </div>

      {/* Deal feed */}
      <div className="max-w-2xl mx-auto px-4 pt-1">
        {filteredDeals.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-20 text-center"
            data-testid="empty-state"
          >
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
              <Leaf className="w-7 h-7 text-primary/60" />
            </div>
            <h3 className="font-semibold text-foreground mb-1">No deals found</h3>
            <p className="text-sm text-muted-foreground mb-4 max-w-xs">
              No deals match your current filters. Try adjusting the store or neighborhood, or be the first to post one.
            </p>
            <Link href="/add">
              <Button size="sm" data-testid="button-add-first-deal">Post a Deal</Button>
            </Link>
          </motion.div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {filteredDeals.map((deal, i) => {
                const isHighlighted =
                  i === 0 && !deal.soldOut && deal.savingsPct >= 50 &&
                  (sortBy === "discount" || sortBy === "budget");
                return (
                  <DealCard
                    key={deal.id}
                    deal={deal}
                    favorites={favorites}
                    onFavoriteChange={setFavorites}
                    onDealsChange={setDeals}
                    index={i}
                    highlighted={isHighlighted}
                  />
                );
              })}
            </AnimatePresence>
          </div>
        )}

        {/* Disclaimer */}
        <p className="text-center text-[11px] text-muted-foreground/60 mt-8 px-4" data-testid="text-disclaimer">
          Community-posted deals. Availability and pricing may change by store.
        </p>
      </div>

      {/* Floating action buttons */}
      <div className="fixed bottom-6 right-4 flex flex-col items-end gap-2 z-40">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => photoInputRef.current?.click()}
          disabled={photoBusy}
          className="flex items-center gap-2 bg-card border border-border shadow-lg rounded-2xl px-4 py-2.5 text-sm font-medium text-foreground hover:bg-accent transition-colors disabled:opacity-70"
          data-testid="button-add-photo"
        >
          {photoBusy ? (
            <Loader2 className="w-4 h-4 animate-spin text-primary" />
          ) : (
            <Camera className="w-4 h-4 text-primary" />
          )}
          {photoBusy ? "Loading..." : "Add Photo"}
        </motion.button>
        <Link href="/add">
          <motion.div
            whileTap={{ scale: 0.93 }}
            className="flex items-center gap-2 bg-primary text-primary-foreground shadow-lg rounded-2xl px-5 py-3 text-sm font-semibold cursor-pointer"
            data-testid="button-add-deal-fab"
          >
            <Plus className="w-4 h-4" />
            Add Deal
          </motion.div>
        </Link>
      </div>
    </div>
  );
}
