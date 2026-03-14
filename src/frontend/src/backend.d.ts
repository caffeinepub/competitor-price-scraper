import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface PriceRecord {
    scrapedTimestamp: bigint;
    productName: string;
    currency: string;
    price: number;
    competitorId: bigint;
}
export interface Competitor {
    id: bigint;
    websiteUrl: string;
    name: string;
    isActive: boolean;
    category: string;
    lastScraped: bigint;
}
export interface DashboardStats {
    totalPriceRecords: bigint;
    totalCompetitors: bigint;
    alertsTriggeredCount: bigint;
}
export interface Alert {
    id: bigint;
    alertTriggered: boolean;
    thresholdPrice: number;
    competitorId: bigint;
    product: string;
}
export interface backendInterface {
    addCompetitor(name: string, url: string, category: string): Promise<Competitor>;
    addPriceAlert(competitorId: bigint, product: string, threshold: number): Promise<Alert>;
    checkAlerts(): Promise<Array<Alert>>;
    deleteAlert(id: bigint): Promise<void>;
    deleteCompetitor(id: bigint): Promise<void>;
    getAllAlerts(): Promise<Array<Alert>>;
    getAllCompetitors(): Promise<Array<Competitor>>;
    getAllRecentPrices(): Promise<Array<PriceRecord>>;
    getCompetitor(id: bigint): Promise<Competitor | null>;
    getCompetitorPrices(competitorId: bigint): Promise<Array<PriceRecord>>;
    getDashboardStats(): Promise<DashboardStats>;
    triggerScrape(competitorId: bigint): Promise<Array<PriceRecord>>;
    updateCompetitor(id: bigint, name: string, url: string, category: string, isActive: boolean): Promise<Competitor>;
}
