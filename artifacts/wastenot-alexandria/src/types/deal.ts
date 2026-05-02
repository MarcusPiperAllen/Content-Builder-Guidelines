export type Store = "Giant" | "Aldi" | "Harris Teeter" | "Safeway" | "Lidl" | "Wegmans" | "Trader Joe's" | "Other";
export type Neighborhood = "Old Town" | "Del Ray" | "West End" | "Landmark" | "Kingstowne" | "Potomac Yard" | "Other";

export const STORES: Store[] = ["Giant", "Aldi", "Harris Teeter", "Safeway", "Lidl", "Wegmans", "Trader Joe's", "Other"];
export const NEIGHBORHOODS: Neighborhood[] = ["Old Town", "Del Ray", "West End", "Landmark", "Kingstowne", "Potomac Yard", "Other"];

export type SortOption = "discount" | "expiration" | "budget";

export interface Deal {
  id: string;
  itemName: string;
  store: Store;
  neighborhood: Neighborhood;
  originalPrice: number;
  salePrice: number;
  savingsPct: number;
  expirationDate: string;
  notes: string;
  postedAt: string;
  photoUrl?: string;
  availableCount?: number;
  soldOut?: boolean;
}
