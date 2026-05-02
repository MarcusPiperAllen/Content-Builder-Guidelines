import { Star, Flame } from "lucide-react";
import { STORES, Store, NEIGHBORHOODS, Neighborhood, SortOption } from "@/types/deal";
import { cn } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface FilterBarProps {
  activeStore: Store | "All";
  onStoreChange: (store: Store | "All") => void;
  activeNeighborhood: Neighborhood | "All";
  onNeighborhoodChange: (n: Neighborhood | "All") => void;
  sortBy: SortOption;
  onSortChange: (s: SortOption) => void;
  favorites: string[];
}

export function FilterBar({
  activeStore,
  onStoreChange,
  activeNeighborhood,
  onNeighborhoodChange,
  sortBy,
  onSortChange,
  favorites,
}: FilterBarProps) {
  const sortedStores = [...STORES].sort((a, b) => {
    const aFav = favorites.includes(a);
    const bFav = favorites.includes(b);
    if (aFav && !bFav) return -1;
    if (!aFav && bFav) return 1;
    return 0;
  });

  return (
    <div className="space-y-3">
      {/* Store chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
        <button
          onClick={() => onStoreChange("All")}
          className={cn(
            "flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-full border transition-all duration-150",
            activeStore === "All"
              ? "bg-foreground text-background border-foreground shadow-sm"
              : "bg-card text-muted-foreground border-border hover:border-primary/40 hover:text-foreground"
          )}
          data-testid="filter-store-all"
        >
          All Stores
        </button>
        {sortedStores.map(store => (
          <button
            key={store}
            onClick={() => onStoreChange(store === activeStore ? "All" : store)}
            className={cn(
              "flex-shrink-0 flex items-center gap-1 text-xs font-medium px-3 py-1.5 rounded-full border transition-all duration-150",
              activeStore === store
                ? "bg-foreground text-background border-foreground shadow-sm"
                : "bg-card text-muted-foreground border-border hover:border-primary/40 hover:text-foreground"
            )}
            data-testid={`filter-store-${store.replace(/\s+/g, "-").toLowerCase()}`}
          >
            {favorites.includes(store) && (
              <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
            )}
            {store}
          </button>
        ))}
      </div>

      {/* Neighborhood + Sort row */}
      <div className="flex items-center gap-2 flex-wrap">
        <Select value={activeNeighborhood} onValueChange={(v) => onNeighborhoodChange(v as Neighborhood | "All")}>
          <SelectTrigger className="h-9 text-xs flex-1 min-w-[140px] bg-card rounded-xl" data-testid="filter-neighborhood">
            <SelectValue placeholder="Neighborhood" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Neighborhoods</SelectItem>
            {NEIGHBORHOODS.map(n => (
              <SelectItem key={n} value={n}>{n}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="flex rounded-xl border border-border overflow-hidden bg-card flex-shrink-0">
          <button
            onClick={() => onSortChange("discount")}
            className={cn(
              "text-xs px-3 py-2 font-medium transition-colors",
              sortBy === "discount" ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
            )}
            data-testid="sort-discount"
          >
            Best Deal
          </button>
          <button
            onClick={() => onSortChange("expiration")}
            className={cn(
              "text-xs px-3 py-2 font-medium transition-colors border-l border-border",
              sortBy === "expiration" ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
            )}
            data-testid="sort-expiration"
          >
            Ending Soon
          </button>
          <button
            onClick={() => onSortChange("budget")}
            className={cn(
              "flex items-center gap-1 text-xs px-3 py-2 font-medium transition-colors border-l border-border",
              sortBy === "budget"
                ? "bg-gradient-to-r from-orange-500 to-red-500 text-white"
                : "text-muted-foreground hover:text-foreground"
            )}
            data-testid="sort-budget"
          >
            <Flame className="w-3 h-3" />
            Budget Busters
          </button>
        </div>
      </div>
    </div>
  );
}
