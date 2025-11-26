// src/types/index.ts
export type Provider = "AWS" | "GCP" | "Azure";

export interface ServerInfo {
  id: string;
  exchange: string;
  name: string;
  provider: Provider;
  lat: number;
  lng: number;
  region: string; // region code e.g. us-east-1
}

export interface LatencySample {
  from: string; // server id
  to: string; // server id
  latencyMs: number;
  ts: number;
}

export interface HistoricalSeriesPoint {
  ts: number;
  latencyMs: number;
}
