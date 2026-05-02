import { Deal } from "../types/deal";
import { sampleDeals } from "../data/sampleDeals";

const DEALS_KEY = "wastenot_deals";
const FAVORITES_KEY = "wastenot_favorites";

export const storage = {
  getDeals: (): Deal[] => {
    try {
      const data = localStorage.getItem(DEALS_KEY);
      if (!data) {
        localStorage.setItem(DEALS_KEY, JSON.stringify(sampleDeals));
        return sampleDeals;
      }
      const parsed: Deal[] = JSON.parse(data);
      // Backfill new fields for existing data
      return parsed.map((d) => ({
        availableCount: d.availableCount ?? 0,
        soldOut: d.soldOut ?? false,
        ...d,
      }));
    } catch (e) {
      console.error("Error reading deals", e);
      return [];
    }
  },
  saveDeal: (deal: Deal) => {
    const deals = storage.getDeals();
    deals.unshift(deal);
    localStorage.setItem(DEALS_KEY, JSON.stringify(deals));
  },
  updateDeal: (id: string, patch: Partial<Deal>): Deal[] => {
    const deals = storage.getDeals().map((d) => (d.id === id ? { ...d, ...patch } : d));
    localStorage.setItem(DEALS_KEY, JSON.stringify(deals));
    return deals;
  },
  incrementAvailable: (id: string): Deal[] => {
    const deals = storage.getDeals().map((d) =>
      d.id === id ? { ...d, availableCount: (d.availableCount ?? 0) + 1, soldOut: false } : d
    );
    localStorage.setItem(DEALS_KEY, JSON.stringify(deals));
    return deals;
  },
  markSoldOut: (id: string): Deal[] => {
    const deals = storage.getDeals().map((d) => (d.id === id ? { ...d, soldOut: true } : d));
    localStorage.setItem(DEALS_KEY, JSON.stringify(deals));
    return deals;
  },
  getFavorites: (): string[] => {
    try {
      const data = localStorage.getItem(FAVORITES_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },
  toggleFavorite: (store: string) => {
    const favs = storage.getFavorites();
    const isFav = favs.includes(store);
    const updated = isFav ? favs.filter(f => f !== store) : [...favs, store];
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
    return updated;
  }
};
