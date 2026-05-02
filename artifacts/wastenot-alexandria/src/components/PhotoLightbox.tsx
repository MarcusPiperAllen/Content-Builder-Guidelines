import { X } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";

interface PhotoLightboxProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  src?: string;
  caption?: string;
}

export function PhotoLightbox({ open, onOpenChange, src, caption }: PhotoLightboxProps) {
  if (!src) return null;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg p-0 overflow-hidden rounded-2xl border-0 bg-black" data-testid="dialog-photo-lightbox">
        <button
          onClick={() => onOpenChange(false)}
          className="absolute top-3 right-3 z-10 flex items-center justify-center w-9 h-9 rounded-full bg-white/15 text-white backdrop-blur-md hover:bg-white/25 transition-colors"
          aria-label="Close"
          data-testid="button-close-lightbox"
        >
          <X className="w-4 h-4" />
        </button>
        <img src={src} alt={caption ?? "Deal photo"} className="w-full max-h-[80vh] object-contain" />
        {caption && (
          <div className="px-4 py-3 bg-black/80 text-white text-sm">
            {caption}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
