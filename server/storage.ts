import { 
  type StreamConfiguration, 
  type InsertStreamConfiguration,
  type StreamSession,
  type InsertStreamSession,
  type StreamLog,
  type InsertStreamLog,
  type StreamStats,
  type NetworkStats,
  type StreamStatus
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Stream Configurations
  getStreamConfigurations(): Promise<StreamConfiguration[]>;
  getStreamConfiguration(id: string): Promise<StreamConfiguration | undefined>;
  createStreamConfiguration(config: InsertStreamConfiguration): Promise<StreamConfiguration>;
  updateStreamConfiguration(id: string, config: Partial<InsertStreamConfiguration>): Promise<StreamConfiguration | undefined>;
  deleteStreamConfiguration(id: string): Promise<boolean>;

  // Stream Sessions
  createStreamSession(session: InsertStreamSession): Promise<StreamSession>;
  updateStreamSession(id: string, session: Partial<InsertStreamSession>): Promise<StreamSession | undefined>;
  getActiveSession(): Promise<StreamSession | undefined>;
  getStreamSessions(): Promise<StreamSession[]>;

  // Stream Logs
  addStreamLog(log: InsertStreamLog): Promise<StreamLog>;
  getStreamLogs(sessionId?: string, limit?: number): Promise<StreamLog[]>;
  clearStreamLogs(sessionId?: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private configurations: Map<string, StreamConfiguration> = new Map();
  private sessions: Map<string, StreamSession> = new Map();
  private logs: Map<string, StreamLog> = new Map();

  constructor() {
    // Add some default configurations for demo
    const defaultConfig: StreamConfiguration = {
      id: randomUUID(),
      name: "Production → YouTube Live",
      sourceUrl: "rtmp://source.example.com/live/stream_key",
      destinationUrl: "rtmp://a.rtmp.youtube.com/live2/your_stream_key",
      expectedQuality: "1080p @ 30fps",
      outputQuality: "Auto (Match Source)",
      bufferSize: "5 seconds",
      bitrateLimit: "5000 kbps",
      autoReconnect: true,
      retryInterval: 5,
      maxRetryAttempts: 10,
      createdAt: new Date(),
    };
    this.configurations.set(defaultConfig.id, defaultConfig);
  }

  async getStreamConfigurations(): Promise<StreamConfiguration[]> {
    return Array.from(this.configurations.values());
  }

  async getStreamConfiguration(id: string): Promise<StreamConfiguration | undefined> {
    return this.configurations.get(id);
  }

  async createStreamConfiguration(config: InsertStreamConfiguration): Promise<StreamConfiguration> {
    const id = randomUUID();
    const newConfig: StreamConfiguration = {
      ...config,
      id,
      createdAt: new Date(),
    };
    this.configurations.set(id, newConfig);
    return newConfig;
  }

  async updateStreamConfiguration(id: string, config: Partial<InsertStreamConfiguration>): Promise<StreamConfiguration | undefined> {
    const existing = this.configurations.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...config };
    this.configurations.set(id, updated);
    return updated;
  }

  async deleteStreamConfiguration(id: string): Promise<boolean> {
    return this.configurations.delete(id);
  }

  async createStreamSession(session: InsertStreamSession): Promise<StreamSession> {
    const id = randomUUID();
    const newSession: StreamSession = {
      ...session,
      id,
      startedAt: new Date(),
      endedAt: null,
    };
    this.sessions.set(id, newSession);
    return newSession;
  }

  async updateStreamSession(id: string, session: Partial<InsertStreamSession>): Promise<StreamSession | undefined> {
    const existing = this.sessions.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...session };
    if (session.status === "disconnected" && !updated.endedAt) {
      updated.endedAt = new Date();
    }
    this.sessions.set(id, updated);
    return updated;
  }

  async getActiveSession(): Promise<StreamSession | undefined> {
    return Array.from(this.sessions.values()).find(
      session => session.status === "streaming" || session.status === "connected"
    );
  }

  async getStreamSessions(): Promise<StreamSession[]> {
    return Array.from(this.sessions.values()).sort((a, b) => 
      (b.startedAt?.getTime() || 0) - (a.startedAt?.getTime() || 0)
    );
  }

  async addStreamLog(log: InsertStreamLog): Promise<StreamLog> {
    const id = randomUUID();
    const newLog: StreamLog = {
      ...log,
      id,
      timestamp: new Date(),
    };
    this.logs.set(id, newLog);
    return newLog;
  }

  async getStreamLogs(sessionId?: string, limit: number = 100): Promise<StreamLog[]> {
    let logs = Array.from(this.logs.values());
    
    if (sessionId) {
      logs = logs.filter(log => log.sessionId === sessionId);
    }
    
    return logs
      .sort((a, b) => (b.timestamp?.getTime() || 0) - (a.timestamp?.getTime() || 0))
      .slice(0, limit);
  }

  async clearStreamLogs(sessionId?: string): Promise<void> {
    if (sessionId) {
      for (const [id, log] of this.logs.entries()) {
        if (log.sessionId === sessionId) {
          this.logs.delete(id);
        }
      }
    } else {
      this.logs.clear();
    }
  }
}

export const storage = new MemStorage();
