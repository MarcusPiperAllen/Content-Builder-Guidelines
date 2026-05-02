import { useRef, useState } from "react";
import { Camera, ImageUp, Loader2, X } from "lucide-react";
import { compressImageFile } from "@/lib/image";
import { cn } from "@/lib/utils";

interface PhotoUploadProps {
  value?: string;
  onChange: (dataUrl: string | undefined) => void;
  disabled?: boolean;
}

export function PhotoUpload({ value, onChange, disabled }: PhotoUploadProps) {
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      const dataUrl = await compressImageFile(file);
      onChange(dataUrl);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load that photo.");
    } finally {
      setBusy(false);
    }
  };

  const handleClear = () => {
    onChange(undefined);
    setError(null);
    if (cameraInputRef.current) cameraInputRef.current.value = "";
    if (galleryInputRef.current) galleryInputRef.current.value = "";
  };

  return (
    <div className="space-y-2">
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
        data-testid="input-photo-camera"
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
        data-testid="input-photo-gallery"
      />

      {value ? (
        <div className="relative rounded-2xl overflow-hidden border border-border bg-card group">
          <img
            src={value}
            alt="Deal preview"
            className="w-full max-h-64 object-cover"
            data-testid="img-photo-preview"
          />
          <button
            type="button"
            onClick={handleClear}
            disabled={disabled}
            className="absolute top-2 right-2 flex items-center justify-center w-8 h-8 rounded-full bg-black/55 text-white backdrop-blur-sm hover:bg-black/75 transition-colors"
            aria-label="Remove photo"
            data-testid="button-remove-photo"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="absolute bottom-0 left-0 right-0 px-3 py-1.5 bg-gradient-to-t from-black/60 to-transparent">
            <p className="text-[11px] text-white/90 font-medium">Photo attached</p>
          </div>
        </div>
      ) : (
        <div
          className={cn(
            "rounded-2xl border-2 border-dashed border-border bg-muted/40 p-5 text-center",
            disabled && "opacity-60"
          )}
        >
          {busy ? (
            <div className="flex flex-col items-center gap-2 py-2 text-muted-foreground">
              <Loader2 className="w-5 h-5 animate-spin text-primary" />
              <span className="text-xs">Processing photo...</span>
            </div>
          ) : (
            <>
              <p className="text-xs text-muted-foreground mb-3">
                Snap the sale sticker or item — helps neighbors trust the deal.
              </p>
              <div className="flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  disabled={disabled || busy}
                  className="flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-xl border border-border bg-card hover:border-primary/40 hover:text-primary transition-all"
                  data-testid="button-take-photo"
                >
                  <Camera className="w-3.5 h-3.5" />
                  Take Photo
                </button>
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  disabled={disabled || busy}
                  className="flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-xl border border-border bg-card hover:border-primary/40 hover:text-primary transition-all"
                  data-testid="button-upload-photo"
                >
                  <ImageUp className="w-3.5 h-3.5" />
                  Upload
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {error && (
        <p className="text-xs text-destructive" data-testid="text-photo-error">
          {error}
        </p>
      )}
    </div>
  );
}
