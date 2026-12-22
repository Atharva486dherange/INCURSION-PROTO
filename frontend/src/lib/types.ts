export interface HealthResponse {
  status: "ok" | "degraded";
  service: string;
  version: string;
  database: "connected" | "disconnected";
  ai_enabled: boolean;
  timestamp_utc: string;
  notice: string;
}
