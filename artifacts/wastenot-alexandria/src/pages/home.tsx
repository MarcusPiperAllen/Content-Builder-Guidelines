import { useState, useMemo } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, Plus, Leaf } from "lucide-react";
import { Deal, Store, Neighborhood } from "@/types/deal";
import { storage } from "@/lib/storage";
import { DealCard } from "@/components/DealCard";
import { FilterBar } from "@/components/FilterBar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

export default function Home() {
  const [deals, setDeals] = useState<Deal[]>(() => storage.getDeals());
  const [favorites, setFavorites] = useState<string[]>(() => storage.getFavorites());
  const [activeStore, setActiveStore] = useState<Store | "All">("All");
  const [activeNeighborhood, setActiveNeighborhood] = useState<Neighborhood | "All">("All");
  const [sortBy, setSortBy] = useState<"discount" | "expiration">("discount");
  const [scanDialogOpen, setScanDialogOpen] = useState(false);

  const filteredDeals = useMemo(() => {
    let result = [...deals];
    if (activeStore !== "All") result = result.filter(d => d.store === activeStore);
    if (activeNeighborhood !== "All") result = result.filter(d => d.neighborhood === activeNeighborhood);
    if (sortBy === "discount") {
      result.sort((a, b) => b.savingsPct - a.savingsPct);
    } else {
      result.sort((a, b) => new Date(a.expirationDate).getTime() - new Date(b.expirationDate).getTime());
    }
    return result;
  }, [deals, activeStore, activeNeighborhood, sortBy]);

  const handleFavoriteChange = (updated: string[]) => {
    setFavorites(updated);
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Hero strip */}
      <div className="bg-gradient-to-b from-primary/8 to-transparent pt-5 pb-4 px-4">
        <div className="max-w-2xl mx-auto">
          <p className="text-sm text-muted-foreground mb-4">
            <span className="font-semibold text-foreground">{deals.length} deals</span> spotted across Alexandria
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
      <div className="max-w-2xl mx-auto px-4 pt-3">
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
              {filteredDeals.map((deal, i) => (
                <DealCard
                  key={deal.id}
                  deal={deal}
                  favorites={favorites}
                  onFavoriteChange={handleFavoriteChange}
                  index={i}
                />
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* Disclaimer */}
        <p className="text-center text-[11px] text-muted-foreground/60 mt-8 px-4" data-testid="text-disclaimer">
          Community-posted deals. Availability and pricing may change by store.
        </p>
      </div>

      {/* Floating action buttons */}
      <div className="fixed bottom-6 right-4 flex flex-col items-end gap-2">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => setScanDialogOpen(true)}
          className="flex items-center gap-2 bg-card border border-border shadow-lg rounded-2xl px-4 py-2.5 text-sm font-medium text-foreground hover:bg-accent transition-colors"
          data-testid="button-scan-deal"
        >
          <Camera className="w-4 h-4 text-primary" />
          Scan Deal Sticker
        </motion.button>
        <Link href="/add">
          <motion.div
            whileTap={{ scale: 0.93 }}
            className="flex items-center gap-2 bg-primary text-primary-foreground shadow-lg rounded-2xl px-5 py-3 text-sm font-semibold"
            data-testid="button-add-deal-fab"
          >
            <Plus className="w-4 h-4" />
            Add Deal
          </motion.div>
        </Link>
      </div>

      {/* Scan dialog */}
      <Dialog open={scanDialogOpen} onOpenChange={setScanDialogOpen}>
        <DialogContent className="max-w-sm mx-auto" data-testid="dialog-scan">
          <DialogHeader>
            <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-primary/10 mx-auto mb-2">
              <Camera className="w-6 h-6 text-primary" />
            </div>
            <DialogTitle className="text-center">Scan Deal Sticker</DialogTitle>
            <DialogDescription className="text-center text-sm">
              Photo scanning will be added in a future version. For now, enter the deal manually.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2 pt-2">
            <Link href="/add">
              <Button className="w-full" onClick={() => setScanDialogOpen(false)} data-testid="button-scan-to-manual">
                Enter Deal Manually
              </Button>
            </Link>
            <Button variant="ghost" className="w-full" onClick={() => setScanDialogOpen(false)} data-testid="button-scan-cancel">
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
