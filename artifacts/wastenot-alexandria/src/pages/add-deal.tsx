import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Leaf, Sparkles } from "lucide-react";
import { format } from "date-fns";
import { storage } from "@/lib/storage";
import { STORES, NEIGHBORHOODS } from "@/types/deal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { PhotoUpload } from "@/components/PhotoUpload";

// We pass an in-progress photo between routes (e.g. when the user taps "Add
// Photo" on the home FAB and is sent to this form) using sessionStorage. This
// avoids ballooning the URL with a base64 string. Cleared on submit/unmount.
const PENDING_PHOTO_KEY = "wastenot_pending_photo";

const schema = z.object({
  itemName: z.string().min(1, "Item name is required").max(80, "Too long"),
  store: z.enum(["Giant", "Aldi", "Harris Teeter", "Safeway", "Lidl", "Wegmans", "Trader Joe's", "Other"] as const, {
    required_error: "Select a store",
  }),
  neighborhood: z.enum(["Old Town", "Del Ray", "West End", "Landmark", "Kingstowne", "Potomac Yard", "Other"] as const, {
    required_error: "Select a neighborhood",
  }),
  originalPrice: z.coerce.number().positive("Must be greater than 0"),
  salePrice: z.coerce.number().positive("Must be greater than 0"),
  expirationDate: z.string().min(1, "Expiration date is required"),
  notes: z.string().max(200, "Max 200 characters").optional(),
}).refine((d) => d.salePrice < d.originalPrice, {
  message: "Sale price must be less than original price",
  path: ["salePrice"],
});

type FormValues = z.infer<typeof schema>;

export default function AddDeal() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const today = format(new Date(), "yyyy-MM-dd");

  const [photoUrl, setPhotoUrl] = useState<string | undefined>(() => {
    try {
      return sessionStorage.getItem(PENDING_PHOTO_KEY) ?? undefined;
    } catch {
      return undefined;
    }
  });

  // Persist the in-progress photo while the user fills out the form so it
  // survives accidental refreshes; clear it on submit.
  useEffect(() => {
    try {
      if (photoUrl) sessionStorage.setItem(PENDING_PHOTO_KEY, photoUrl);
      else sessionStorage.removeItem(PENDING_PHOTO_KEY);
    } catch {
      // ignore quota errors here — the photo is still in component state
    }
  }, [photoUrl]);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      itemName: "",
      store: undefined,
      neighborhood: undefined,
      originalPrice: undefined,
      salePrice: undefined,
      expirationDate: "",
      notes: "",
    },
  });

  const original = form.watch("originalPrice");
  const sale = form.watch("salePrice");
  const savingsPct = original && sale && original > 0 && sale > 0 && sale < original
    ? Math.round(((original - sale) / original) * 100)
    : null;

  const onSubmit = (values: FormValues) => {
    const deal = {
      id: crypto.randomUUID(),
      itemName: values.itemName,
      store: values.store,
      neighborhood: values.neighborhood,
      originalPrice: values.originalPrice,
      salePrice: values.salePrice,
      savingsPct: Math.round(((values.originalPrice - values.salePrice) / values.originalPrice) * 100),
      expirationDate: new Date(values.expirationDate).toISOString(),
      notes: values.notes || "",
      postedAt: new Date().toISOString(),
      photoUrl,
      availableCount: 0,
      soldOut: false,
    };

    try {
      storage.saveDeal(deal);
    } catch (e) {
      // Most likely localStorage quota exceeded due to too many photos. Drop
      // the photo and try again so the deal still posts.
      if (photoUrl) {
        try {
          storage.saveDeal({ ...deal, photoUrl: undefined });
          toast({
            title: "Photo skipped",
            description: "Storage limit reached — your deal posted without the photo. Future versions will use cloud storage.",
            variant: "destructive",
          });
          sessionStorage.removeItem(PENDING_PHOTO_KEY);
          setLocation("/");
          return;
        } catch (err) {
          toast({ title: "Could not save deal", description: "Please try again.", variant: "destructive" });
          console.error(err, e);
          return;
        }
      }
      toast({ title: "Could not save deal", description: "Please try again.", variant: "destructive" });
      return;
    }

    toast({ title: "Deal posted!", description: `${deal.itemName} at ${deal.store} is now live.` });
    sessionStorage.removeItem(PENDING_PHOTO_KEY);
    setLocation("/");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Page header */}
      <div className="sticky top-0 z-40 bg-background/90 backdrop-blur-sm border-b border-border/60 px-4">
        <div className="max-w-2xl mx-auto flex items-center h-14 gap-3">
          <button
            onClick={() => setLocation("/")}
            className="flex items-center justify-center w-8 h-8 rounded-lg hover:bg-accent transition-colors"
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2">
            <Leaf className="w-4 h-4 text-primary" />
            <span className="font-semibold text-[15px]">Post a Deal</span>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6">
        <p className="text-sm text-muted-foreground mb-6">
          Spotted a manager's special or near-expiry markdown? Share it with your neighbors.
        </p>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5" data-testid="form-add-deal">

            {/* Photo upload */}
            <div>
              <label className="text-sm font-medium leading-none mb-2 inline-flex items-center gap-1.5">
                Photo <span className="text-muted-foreground font-normal">(optional)</span>
              </label>
              <PhotoUpload value={photoUrl} onChange={setPhotoUrl} />
              <p className="mt-1.5 text-[11px] text-muted-foreground/80 inline-flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5" />
                AI Vision auto-fill is on the roadmap — for now, fields below are filled by hand.
              </p>
            </div>

            {/* Item name */}
            <FormField
              control={form.control}
              name="itemName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Item Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Ribeye Steak, Baby Spinach, Rotisserie Chicken" {...field} data-testid="input-item-name" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Store + Neighborhood */}
            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="store"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Store</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-store">
                          <SelectValue placeholder="Select store" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {STORES.map(s => (
                          <SelectItem key={s} value={s}>{s}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="neighborhood"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Neighborhood</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-neighborhood">
                          <SelectValue placeholder="Select area" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {NEIGHBORHOODS.map(n => (
                          <SelectItem key={n} value={n}>{n}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Prices */}
            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={form.control}
                name="originalPrice"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Original Price ($)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" min="0.01" placeholder="0.00" {...field} data-testid="input-original-price" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="salePrice"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sale Price ($)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" min="0.01" placeholder="0.00" {...field} data-testid="input-sale-price" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Savings preview */}
            {savingsPct !== null && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-primary/10 border border-primary/20">
                <span className="text-sm font-bold text-primary">{savingsPct}% savings</span>
                <span className="text-xs text-muted-foreground">
                  — saving ${(original - sale).toFixed(2)} per unit
                </span>
              </div>
            )}

            {/* Expiration date */}
            <FormField
              control={form.control}
              name="expirationDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Expiration / Best By Date</FormLabel>
                  <FormControl>
                    <Input type="date" min={today} {...field} data-testid="input-expiration-date" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Notes */}
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes <span className="text-muted-foreground font-normal">(optional)</span></FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g. Manager's special tag on the shelf, aisle 3, plenty in stock"
                      maxLength={200}
                      rows={3}
                      {...field}
                      data-testid="input-notes"
                    />
                  </FormControl>
                  {field.value && (
                    <p className="text-xs text-muted-foreground text-right">{field.value.length}/200</p>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Submit */}
            <Button
              type="submit"
              className="w-full h-12 text-base font-semibold rounded-xl"
              disabled={form.formState.isSubmitting}
              data-testid="button-submit-deal"
            >
              Post Deal to Community
            </Button>

            <p className="text-center text-[11px] text-muted-foreground/60">
              Community-posted deals. Availability and pricing may change by store.
            </p>
          </form>
        </Form>
      </div>
    </div>
  );
}
