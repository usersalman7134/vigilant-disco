import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const streamConfigurations = pgTable("stream_configurations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  sourceUrl: text("source_url").notNull(),
  destinationUrl: text("destination_url").notNull(),
  expectedQuality: text("expected_quality").default("1080p @ 30fps"),
  outputQuality: text("output_quality").default("Auto (Match Source)"),
  bufferSize: text("buffer_size").default("5 seconds"),
  bitrateLimit: text("bitrate_limit").default("5000 kbps"),
  autoReconnect: boolean("auto_reconnect").default(true),
  retryInterval: integer("retry_interval").default(5),
  maxRetryAttempts: integer("max_retry_attempts").default(10),
  createdAt: timestamp("created_at").defaultNow(),
});

export const streamSessions = pgTable("stream_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  configurationId: varchar("configuration_id").references(() => streamConfigurations.id),
  status: text("status").notNull().default("disconnected"), // disconnected, connecting, connected, streaming, error
  startedAt: timestamp("started_at"),
  endedAt: timestamp("ended_at"),
  sourceStats: jsonb("source_stats"),
  destinationStats: jsonb("destination_stats"),
  networkStats: jsonb("network_stats"),
  errorMessage: text("error_message"),
});

export const streamLogs = pgTable("stream_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").references(() => streamSessions.id),
  level: text("level").notNull(), // INFO, WARN, ERROR
  message: text("message").notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const insertStreamConfigurationSchema = createInsertSchema(streamConfigurations).omit({
  id: true,
  createdAt: true,
});

export const insertStreamSessionSchema = createInsertSchema(streamSessions).omit({
  id: true,
  startedAt: true,
  endedAt: true,
});

export const insertStreamLogSchema = createInsertSchema(streamLogs).omit({
  id: true,
  timestamp: true,
});

export type InsertStreamConfiguration = z.infer<typeof insertStreamConfigurationSchema>;
export type StreamConfiguration = typeof streamConfigurations.$inferSelect;
export type InsertStreamSession = z.infer<typeof insertStreamSessionSchema>;
export type StreamSession = typeof streamSessions.$inferSelect;
export type InsertStreamLog = z.infer<typeof insertStreamLogSchema>;
export type StreamLog = typeof streamLogs.$inferSelect;

// Additional types for real-time data
export type StreamStats = {
  resolution: string;
  bitrate: string;
  fps: string;
  codec?: string;
  droppedFrames?: number;
};

export type NetworkStats = {
  bandwidth: string;
  ping: string;
  uptime: string;
};

export type StreamStatus = "disconnected" | "connecting" | "connected" | "streaming" | "error";

export type NotificationData = {
  id: string;
  type: "error" | "warning" | "success" | "info";
  title: string;
  message: string;
  timestamp: Date;
};

export type WebSocketMessage = {
  type: "streamStats" | "networkStats" | "statusUpdate" | "log" | "notification";
  data: any;
};
