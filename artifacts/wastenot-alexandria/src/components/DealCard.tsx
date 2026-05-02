import { useState } from "react";
import { formatDistanceToNow, differenceInDays, isToday, isTomorrow } from "date-fns";
import { Star, MapPin, Clock, Store, ChevronDown, ChevronUp } from "lucide-react";
import { motion } from "framer-motion";
import { Deal } from "@/types/deal";
import { storage } from "@/lib/storage";
import { cn } from "@/lib/utils";

interface DealCardProps {
  deal: Deal;
  favorites: string[];
  onFavoriteChange: (favorites: string[]) => void;
  index: number;
}

function getExpirationLabel(isoDate: string): { label: string; color: string } {
  const date = new Date(isoDate);
  const daysLeft = differenceInDays(date, new Date());
  if (isToday(date)) return { label: "Expires today", color: "text-red-500" };
  if (isTomorrow(date)) return { label: "Expires tomorrow", color: "text-orange-500" };
  if (daysLeft <= 2) return { label: `Expires in ${daysLeft} days`, color: "text-red-500" };
  if (daysLeft <= 5) return { label: `Expires in ${daysLeft} days`, color: "text-orange-500" };
  return { label: `Expires in ${daysLeft} days`, color: "text-green-600" };
}

const STORE_COLORS: Record<string, string> = {
  Giant: "bg-red-50 text-red-700 border-red-100",
  Aldi: "bg-blue-50 text-blue-700 border-blue-100",
  "Harris Teeter": "bg-purple-50 text-purple-700 border-purple-100",
  Safeway: "bg-orange-50 text-orange-700 border-orange-100",
  Lidl: "bg-yellow-50 text-yellow-700 border-yellow-100",
  Wegmans: "bg-green-50 text-green-700 border-green-100",
  "Trader Joe's": "bg-rose-50 text-rose-700 border-rose-100",
  Other: "bg-gray-50 text-gray-600 border-gray-200",
};

export function DealCard({ deal, favorites, onFavoriteChange, index }: DealCardProps) {
  const [expanded, setExpanded] = useState(false);
  const isFav = favorites.includes(deal.store);
  const { label: expLabel, color: expColor } = getExpirationLabel(deal.expirationDate);
  const storeColor = STORE_COLORS[deal.store] || STORE_COLORS.Other;

  const handleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = storage.toggleFavorite(deal.store);
    onFavoriteChange(updated);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: index * 0.04, ease: "easeOut" }}
      data-testid={`card-deal-${deal.id}`}
    >
      <div className="bg-card border border-card-border rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow duration-200">
        {/* Header row */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-[15px] text-foreground leading-tight mb-1 truncate" data-testid={`text-item-${deal.id}`}>
              {deal.itemName}
            </h3>
            <div className="flex items-center flex-wrap gap-1.5">
              <span className={cn("inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full border", storeColor)} data-testid={`badge-store-${deal.id}`}>
                <Store className="w-2.5 h-2.5" />
                {deal.store}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground" data-testid={`text-neighborhood-${deal.id}`}>
                <MapPin className="w-2.5 h-2.5" />
                {deal.neighborhood}
              </span>
            </div>
          </div>
          <button
            onClick={handleFavorite}
            className="flex-shrink-0 p-1 rounded-lg transition-colors hover:bg-accent"
            data-testid={`button-favorite-${deal.id}`}
            aria-label={isFav ? "Remove from favorites" : "Add to favorites"}
          >
            <Star
              className={cn("w-4 h-4 transition-colors", isFav ? "fill-amber-400 text-amber-400" : "text-muted-foreground/50")}
            />
          </button>
        </div>

        {/* Price row */}
        <div className="flex items-center gap-3 mb-2">
          <span className="text-2xl font-bold text-primary" data-testid={`text-sale-price-${deal.id}`}>
            ${deal.salePrice.toFixed(2)}
          </span>
          <span className="text-sm text-muted-foreground line-through" data-testid={`text-original-price-${deal.id}`}>
            ${deal.originalPrice.toFixed(2)}
          </span>
          <span
            className="ml-auto inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-primary/10 text-primary border border-primary/20"
            data-testid={`badge-savings-${deal.id}`}
          >
            {Math.round(deal.savingsPct)}% off
          </span>
        </div>

        {/* Expiration & posted */}
        <div className="flex items-center justify-between text-xs">
          <span className={cn("flex items-center gap-1 font-medium", expColor)} data-testid={`text-expiration-${deal.id}`}>
            <Clock className="w-3 h-3" />
            {expLabel}
          </span>
          <span className="text-muted-foreground" data-testid={`text-posted-${deal.id}`}>
            {formatDistanceToNow(new Date(deal.postedAt), { addSuffix: true })}
          </span>
        </div>

        {/* Notes (expandable) */}
        {deal.notes && (
          <div className="mt-2 border-t border-border/50 pt-2">
            <button
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
              onClick={() => setExpanded(e => !e)}
              data-testid={`button-expand-notes-${deal.id}`}
            >
              {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              {expanded ? "Hide note" : "Note"}
            </button>
            {expanded && (
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed" data-testid={`text-notes-${deal.id}`}>
                {deal.notes}
              </p>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
