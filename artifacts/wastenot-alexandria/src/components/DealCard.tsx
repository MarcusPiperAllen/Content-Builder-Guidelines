import { useState } from "react";
import { formatDistanceToNow, differenceInDays, isToday, isTomorrow } from "date-fns";
import { Star, MapPin, Clock, Store, ChevronDown, ChevronUp, ThumbsUp, XCircle, Flame, ImageIcon } from "lucide-react";
import { motion } from "framer-motion";
import { Deal } from "@/types/deal";
import { storage } from "@/lib/storage";
import { cn } from "@/lib/utils";
import { PhotoLightbox } from "@/components/PhotoLightbox";

interface DealCardProps {
  deal: Deal;
  favorites: string[];
  onFavoriteChange: (favorites: string[]) => void;
  onDealsChange: (deals: Deal[]) => void;
  index: number;
  highlighted?: boolean;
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

export function DealCard({ deal, favorites, onFavoriteChange, onDealsChange, index, highlighted }: DealCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const isFav = favorites.includes(deal.store);
  const { label: expLabel, color: expColor } = getExpirationLabel(deal.expirationDate);
  const storeColor = STORE_COLORS[deal.store] || STORE_COLORS.Other;
  const availableCount = deal.availableCount ?? 0;
  const soldOut = deal.soldOut ?? false;

  const handleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = storage.toggleFavorite(deal.store);
    onFavoriteChange(updated);
  };

  const handleStillAvailable = () => {
    onDealsChange(storage.incrementAvailable(deal.id));
  };

  const handleSoldOut = () => {
    onDealsChange(storage.markSoldOut(deal.id));
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: soldOut ? 0.5 : 1, y: 0 }}
      transition={{ duration: 0.25, delay: Math.min(index, 8) * 0.03, ease: "easeOut" }}
      data-testid={`card-deal-${deal.id}`}
    >
      <div
        className={cn(
          "relative bg-card border rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden",
          highlighted ? "border-primary/40 shadow-md ring-1 ring-primary/10" : "border-card-border",
          soldOut && "grayscale-[40%]"
        )}
      >
        {highlighted && !soldOut && (
          <div className="absolute -top-0.5 left-4 z-10 flex items-center gap-1 px-2 py-0.5 rounded-b-md bg-gradient-to-r from-orange-500 to-red-500 text-white text-[10px] font-bold uppercase tracking-wide shadow-md">
            <Flame className="w-2.5 h-2.5" />
            Top Deal
          </div>
        )}

        {/* Photo */}
        {deal.photoUrl && (
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            className="relative block w-full overflow-hidden bg-muted group"
            data-testid={`button-photo-${deal.id}`}
            aria-label="View deal photo"
          >
            <img
              src={deal.photoUrl}
              alt={deal.itemName}
              className={cn(
                "w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]",
                highlighted ? "h-52" : "h-44"
              )}
              loading="lazy"
              data-testid={`img-deal-photo-${deal.id}`}
            />
            <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-black/55 text-white text-[10px] font-medium backdrop-blur-sm">
              <ImageIcon className="w-2.5 h-2.5" />
              Tap to expand
            </span>
            {soldOut && (
              <div className="absolute inset-0 bg-background/40 flex items-center justify-center">
                <span className="px-3 py-1 rounded-full bg-foreground/85 text-background text-xs font-bold uppercase tracking-wide">
                  Sold Out
                </span>
              </div>
            )}
          </button>
        )}

        <div className={cn(highlighted ? "p-5" : "p-4")}>
          {soldOut && !deal.photoUrl && (
            <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-muted text-muted-foreground text-[10px] font-bold uppercase tracking-wide">
              Sold Out
            </div>
          )}

          {/* Header row */}
          <div className="flex items-start justify-between gap-2 mb-3">
            <div className="flex-1 min-w-0">
              <h3 className={cn(
                "font-semibold text-foreground leading-tight mb-1.5 truncate",
                highlighted ? "text-base" : "text-[15px]"
              )} data-testid={`text-item-${deal.id}`}>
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
            {!soldOut && (
              <button
                onClick={handleFavorite}
                className="flex-shrink-0 p-1.5 rounded-lg transition-colors hover:bg-accent"
                data-testid={`button-favorite-${deal.id}`}
                aria-label={isFav ? "Remove from favorites" : "Add to favorites"}
              >
                <Star className={cn("w-4 h-4 transition-colors", isFav ? "fill-amber-400 text-amber-400" : "text-muted-foreground/50")} />
              </button>
            )}
          </div>

          {/* Price row */}
          <div className="flex items-center gap-3 mb-2.5">
            <span className={cn(
              "font-bold text-primary",
              highlighted ? "text-[28px]" : "text-2xl"
            )} data-testid={`text-sale-price-${deal.id}`}>
              ${deal.salePrice.toFixed(2)}
            </span>
            <span className="text-sm text-muted-foreground line-through" data-testid={`text-original-price-${deal.id}`}>
              ${deal.originalPrice.toFixed(2)}
            </span>
            <span
              className={cn(
                "ml-auto inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border",
                deal.savingsPct >= 50
                  ? "bg-gradient-to-r from-orange-500 to-red-500 text-white border-transparent shadow-sm"
                  : "bg-primary/10 text-primary border-primary/20"
              )}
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
            <div className="mt-2.5 border-t border-border/50 pt-2">
              <button
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                onClick={() => setExpanded(e => !e)}
                data-testid={`button-expand-notes-${deal.id}`}
              >
                {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                {expanded ? "Hide note" : "Note"}
              </button>
              {expanded && (
                <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed" data-testid={`text-notes-${deal.id}`}>
                  {deal.notes}
                </p>
              )}
            </div>
          )}

          {/* Community trust footer */}
          {!soldOut ? (
            <div className="mt-3 pt-3 border-t border-border/60 flex items-center gap-2">
              <button
                onClick={handleStillAvailable}
                className="flex-1 flex items-center justify-center gap-1.5 text-xs font-medium px-3 py-2 rounded-xl border border-border bg-background hover:bg-primary/5 hover:border-primary/30 hover:text-primary transition-all"
                data-testid={`button-still-available-${deal.id}`}
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                Still Available
                {availableCount > 0 && (
                  <span className="ml-0.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-primary/15 text-primary text-[10px] font-bold">
                    {availableCount}
                  </span>
                )}
              </button>
              <button
                onClick={handleSoldOut}
                className="flex items-center justify-center gap-1.5 text-xs font-medium px-3 py-2 rounded-xl border border-border bg-background hover:bg-destructive/5 hover:border-destructive/30 hover:text-destructive transition-all"
                data-testid={`button-sold-out-${deal.id}`}
              >
                <XCircle className="w-3.5 h-3.5" />
                Sold Out
              </button>
            </div>
          ) : (
            <div className="mt-3 pt-3 border-t border-border/60 text-center">
              <span className="text-xs text-muted-foreground">Marked sold out by the community</span>
            </div>
          )}

          {availableCount > 0 && !soldOut && (
            <p className="mt-2 text-[11px] text-muted-foreground text-center" data-testid={`text-confirmations-${deal.id}`}>
              {availableCount} {availableCount === 1 ? "person" : "people"} confirmed this deal
            </p>
          )}
        </div>
      </div>

      <PhotoLightbox
        open={lightboxOpen}
        onOpenChange={setLightboxOpen}
        src={deal.photoUrl}
        caption={`${deal.itemName} · ${deal.store}, ${deal.neighborhood}`}
      />
    </motion.div>
  );
}
