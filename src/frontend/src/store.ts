import { useEffect, useState } from "react";

export interface Competitor {
  id: string;
  name: string;
  url: string;
  category: string;
  addedAt: string;
}

export interface ScrapedData {
  id: string;
  competitorId: string;
  competitorName: string;
  productName: string;
  price: number;
  currency: string;
  lastScraped: string;
}

export interface PriceAlert {
  id: string;
  competitorId: string;
  competitorName: string;
  productName: string;
  oldPrice: number;
  newPrice: number;
  percentChange: number;
  timestamp: string;
}

const SEED_COMPETITORS: Competitor[] = [
  {
    id: "c1",
    name: "Amazon",
    url: "https://amazon.com",
    category: "Electronics",
    addedAt: "2026-03-01T09:00:00Z",
  },
  {
    id: "c2",
    name: "Best Buy",
    url: "https://bestbuy.com",
    category: "Electronics",
    addedAt: "2026-03-02T10:30:00Z",
  },
  {
    id: "c3",
    name: "Walmart",
    url: "https://walmart.com",
    category: "Electronics",
    addedAt: "2026-03-03T14:15:00Z",
  },
  {
    id: "c4",
    name: "Newegg",
    url: "https://newegg.com",
    category: "Electronics",
    addedAt: "2026-03-04T08:45:00Z",
  },
];

const SEED_SCRAPED: ScrapedData[] = [
  // Amazon
  {
    id: "s1",
    competitorId: "c1",
    competitorName: "Amazon",
    productName: "iPhone 15 Pro",
    price: 999,
    currency: "USD",
    lastScraped: "2026-03-14T07:30:00Z",
  },
  {
    id: "s2",
    competitorId: "c1",
    competitorName: "Amazon",
    productName: "Samsung Galaxy S24",
    price: 799,
    currency: "USD",
    lastScraped: "2026-03-14T07:30:00Z",
  },
  {
    id: "s3",
    competitorId: "c1",
    competitorName: "Amazon",
    productName: "Sony WH-1000XM5",
    price: 279,
    currency: "USD",
    lastScraped: "2026-03-14T07:30:00Z",
  },
  {
    id: "s4",
    competitorId: "c1",
    competitorName: "Amazon",
    productName: "MacBook Air M3",
    price: 1099,
    currency: "USD",
    lastScraped: "2026-03-14T07:30:00Z",
  },
  {
    id: "s5",
    competitorId: "c1",
    competitorName: "Amazon",
    productName: "Dell XPS 15",
    price: 1549,
    currency: "USD",
    lastScraped: "2026-03-14T07:30:00Z",
  },
  // Best Buy
  {
    id: "s6",
    competitorId: "c2",
    competitorName: "Best Buy",
    productName: "iPhone 15 Pro",
    price: 1009,
    currency: "USD",
    lastScraped: "2026-03-14T06:45:00Z",
  },
  {
    id: "s7",
    competitorId: "c2",
    competitorName: "Best Buy",
    productName: "Samsung Galaxy S24",
    price: 789,
    currency: "USD",
    lastScraped: "2026-03-14T06:45:00Z",
  },
  {
    id: "s8",
    competitorId: "c2",
    competitorName: "Best Buy",
    productName: "Sony WH-1000XM5",
    price: 299,
    currency: "USD",
    lastScraped: "2026-03-14T06:45:00Z",
  },
  {
    id: "s9",
    competitorId: "c2",
    competitorName: "Best Buy",
    productName: "MacBook Air M3",
    price: 1149,
    currency: "USD",
    lastScraped: "2026-03-14T06:45:00Z",
  },
  {
    id: "s10",
    competitorId: "c2",
    competitorName: "Best Buy",
    productName: "Dell XPS 15",
    price: 1499,
    currency: "USD",
    lastScraped: "2026-03-14T06:45:00Z",
  },
  // Walmart
  {
    id: "s11",
    competitorId: "c3",
    competitorName: "Walmart",
    productName: "iPhone 15 Pro",
    price: 979,
    currency: "USD",
    lastScraped: "2026-03-14T05:15:00Z",
  },
  {
    id: "s12",
    competitorId: "c3",
    competitorName: "Walmart",
    productName: "Samsung Galaxy S24",
    price: 749,
    currency: "USD",
    lastScraped: "2026-03-14T05:15:00Z",
  },
  {
    id: "s13",
    competitorId: "c3",
    competitorName: "Walmart",
    productName: "Sony WH-1000XM5",
    price: 259,
    currency: "USD",
    lastScraped: "2026-03-14T05:15:00Z",
  },
  {
    id: "s14",
    competitorId: "c3",
    competitorName: "Walmart",
    productName: "MacBook Air M3",
    price: 1079,
    currency: "USD",
    lastScraped: "2026-03-14T05:15:00Z",
  },
  {
    id: "s15",
    competitorId: "c3",
    competitorName: "Walmart",
    productName: "Dell XPS 15",
    price: 1479,
    currency: "USD",
    lastScraped: "2026-03-14T05:15:00Z",
  },
  // Newegg
  {
    id: "s16",
    competitorId: "c4",
    competitorName: "Newegg",
    productName: "iPhone 15 Pro",
    price: 1019,
    currency: "USD",
    lastScraped: "2026-03-14T04:30:00Z",
  },
  {
    id: "s17",
    competitorId: "c4",
    competitorName: "Newegg",
    productName: "Samsung Galaxy S24",
    price: 759,
    currency: "USD",
    lastScraped: "2026-03-14T04:30:00Z",
  },
  {
    id: "s18",
    competitorId: "c4",
    competitorName: "Newegg",
    productName: "Sony WH-1000XM5",
    price: 269,
    currency: "USD",
    lastScraped: "2026-03-14T04:30:00Z",
  },
  {
    id: "s19",
    competitorId: "c4",
    competitorName: "Newegg",
    productName: "MacBook Air M3",
    price: 1129,
    currency: "USD",
    lastScraped: "2026-03-14T04:30:00Z",
  },
  {
    id: "s20",
    competitorId: "c4",
    competitorName: "Newegg",
    productName: "Dell XPS 15",
    price: 1519,
    currency: "USD",
    lastScraped: "2026-03-14T04:30:00Z",
  },
];

const SEED_ALERTS: PriceAlert[] = [
  {
    id: "a1",
    competitorId: "c1",
    competitorName: "Amazon",
    productName: "iPhone 15 Pro",
    oldPrice: 1099,
    newPrice: 999,
    percentChange: -9.1,
    timestamp: "2026-03-14T07:31:00Z",
  },
  {
    id: "a2",
    competitorId: "c2",
    competitorName: "Best Buy",
    productName: "Sony WH-1000XM5",
    oldPrice: 349,
    newPrice: 299,
    percentChange: -14.3,
    timestamp: "2026-03-14T06:50:00Z",
  },
  {
    id: "a3",
    competitorId: "c3",
    competitorName: "Walmart",
    productName: "Samsung Galaxy S24",
    oldPrice: 799,
    newPrice: 749,
    percentChange: -6.3,
    timestamp: "2026-03-14T05:20:00Z",
  },
  {
    id: "a4",
    competitorId: "c4",
    competitorName: "Newegg",
    productName: "Dell XPS 15",
    oldPrice: 1449,
    newPrice: 1519,
    percentChange: 4.8,
    timestamp: "2026-03-14T04:35:00Z",
  },
  {
    id: "a5",
    competitorId: "c1",
    competitorName: "Amazon",
    productName: "MacBook Air M3",
    oldPrice: 1199,
    newPrice: 1099,
    percentChange: -8.3,
    timestamp: "2026-03-13T18:00:00Z",
  },
  {
    id: "a6",
    competitorId: "c2",
    competitorName: "Best Buy",
    productName: "Dell XPS 15",
    oldPrice: 1599,
    newPrice: 1499,
    percentChange: -6.3,
    timestamp: "2026-03-13T15:30:00Z",
  },
  {
    id: "a7",
    competitorId: "c3",
    competitorName: "Walmart",
    productName: "iPhone 15 Pro",
    oldPrice: 1049,
    newPrice: 979,
    percentChange: -6.7,
    timestamp: "2026-03-13T12:15:00Z",
  },
  {
    id: "a8",
    competitorId: "c4",
    competitorName: "Newegg",
    productName: "Samsung Galaxy S24",
    oldPrice: 729,
    newPrice: 759,
    percentChange: 4.1,
    timestamp: "2026-03-13T09:00:00Z",
  },
  {
    id: "a9",
    competitorId: "c1",
    competitorName: "Amazon",
    productName: "Sony WH-1000XM5",
    oldPrice: 329,
    newPrice: 279,
    percentChange: -15.2,
    timestamp: "2026-03-13T07:45:00Z",
  },
  {
    id: "a10",
    competitorId: "c2",
    competitorName: "Best Buy",
    productName: "MacBook Air M3",
    oldPrice: 1099,
    newPrice: 1149,
    percentChange: 4.5,
    timestamp: "2026-03-12T20:00:00Z",
  },
  {
    id: "a11",
    competitorId: "c3",
    competitorName: "Walmart",
    productName: "Sony WH-1000XM5",
    oldPrice: 289,
    newPrice: 259,
    percentChange: -10.4,
    timestamp: "2026-03-12T16:30:00Z",
  },
  {
    id: "a12",
    competitorId: "c4",
    competitorName: "Newegg",
    productName: "MacBook Air M3",
    oldPrice: 1249,
    newPrice: 1129,
    percentChange: -9.6,
    timestamp: "2026-03-12T14:00:00Z",
  },
  {
    id: "a13",
    competitorId: "c1",
    competitorName: "Amazon",
    productName: "Dell XPS 15",
    oldPrice: 1499,
    newPrice: 1549,
    percentChange: 3.3,
    timestamp: "2026-03-12T10:00:00Z",
  },
  {
    id: "a14",
    competitorId: "c2",
    competitorName: "Best Buy",
    productName: "iPhone 15 Pro",
    oldPrice: 1049,
    newPrice: 1009,
    percentChange: -3.8,
    timestamp: "2026-03-11T18:00:00Z",
  },
  {
    id: "a15",
    competitorId: "c3",
    competitorName: "Walmart",
    productName: "MacBook Air M3",
    oldPrice: 1199,
    newPrice: 1079,
    percentChange: -10.0,
    timestamp: "2026-03-11T14:30:00Z",
  },
];

function loadOrSeed<T>(key: string, seed: T[]): T[] {
  try {
    const stored = localStorage.getItem(key);
    if (stored) return JSON.parse(stored) as T[];
  } catch {
    // ignore
  }
  localStorage.setItem(key, JSON.stringify(seed));
  return seed;
}

export function useCompetitors() {
  const [competitors, setCompetitors] = useState<Competitor[]>(() =>
    loadOrSeed("cps_competitors", SEED_COMPETITORS),
  );

  const save = (data: Competitor[]) => {
    setCompetitors(data);
    localStorage.setItem("cps_competitors", JSON.stringify(data));
  };

  const addCompetitor = (c: Omit<Competitor, "id" | "addedAt">) => {
    const newC: Competitor = {
      ...c,
      id: `c${Date.now()}`,
      addedAt: new Date().toISOString(),
    };
    save([...competitors, newC]);
    return newC;
  };

  const deleteCompetitor = (id: string) => {
    save(competitors.filter((c) => c.id !== id));
  };

  return { competitors, addCompetitor, deleteCompetitor };
}

export function useScrapedData() {
  const [scrapedData, setScrapedData] = useState<ScrapedData[]>(() =>
    loadOrSeed("cps_scraped", SEED_SCRAPED),
  );

  const save = (data: ScrapedData[]) => {
    setScrapedData(data);
    localStorage.setItem("cps_scraped", JSON.stringify(data));
  };

  const simulateScrape = (competitors: Competitor[]) => {
    const products = [
      "iPhone 15 Pro",
      "Samsung Galaxy S24",
      "Sony WH-1000XM5",
      "MacBook Air M3",
      "Dell XPS 15",
    ];
    const basePrices: Record<string, number> = {
      "iPhone 15 Pro": 999,
      "Samsung Galaxy S24": 799,
      "Sony WH-1000XM5": 279,
      "MacBook Air M3": 1099,
      "Dell XPS 15": 1549,
    };
    const now = new Date().toISOString();
    const newRows: ScrapedData[] = [];
    const selected = competitors.slice(0, 2);
    const selectedProducts = products.slice(0, 3);
    for (const comp of selected) {
      for (const prod of selectedProducts) {
        const base = basePrices[prod];
        const variation = (Math.random() - 0.5) * base * 0.1;
        newRows.push({
          id: `s${Date.now()}_${Math.random()}`,
          competitorId: comp.id,
          competitorName: comp.name,
          productName: prod,
          price: Math.round((base + variation) * 100) / 100,
          currency: "USD",
          lastScraped: now,
        });
      }
    }
    save([...newRows, ...scrapedData]);
  };

  return { scrapedData, simulateScrape };
}

export function useAlerts() {
  const [alerts] = useState<PriceAlert[]>(() =>
    loadOrSeed("cps_alerts", SEED_ALERTS),
  );
  return { alerts };
}

export function formatRelativeTime(isoStr: string): string {
  const diff = Date.now() - new Date(isoStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min${mins > 1 ? "s" : ""} ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hr${hours > 1 ? "s" : ""} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days > 1 ? "s" : ""} ago`;
}
