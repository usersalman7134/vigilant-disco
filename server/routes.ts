import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertStreamConfigurationSchema, insertStreamSessionSchema, type WebSocketMessage, type StreamStatus } from "@shared/schema";
import { z } from "zod";

// Mock RTMP stream processing (in a real implementation, this would use FFmpeg)
class StreamProcessor {
  private activeSession: string | null = null;
  private wsServer: WebSocketServer | null = null;
  private intervalId: NodeJS.Timeout | null = null;

  setWebSocketServer(wss: WebSocketServer) {
    this.wsServer = wss;
  }

  async startStreaming(sourceUrl: string, destinationUrl: string, sessionId: string) {
    this.activeSession = sessionId;
    
    // Simulate connection process
    this.broadcast({
      type: "statusUpdate",
      data: { status: "connecting", sessionId }
    });

    await this.addLog(sessionId, "INFO", "Attempting to connect to source stream...");
    
    // Simulate connection delay
    setTimeout(async () => {
      try {
        // Validate URLs (basic check)
        if (!sourceUrl.startsWith('rtmp://') || !destinationUrl.startsWith('rtmp://')) {
          throw new Error("Invalid RTMP URL format");
        }

        await storage.updateStreamSession(sessionId, { 
          status: "connected",
          sourceStats: {
            resolution: "1920x1080",
            bitrate: "4500 kbps",
            fps: "29.97",
            codec: "H.264"
          },
          destinationStats: {
            resolution: "1920x1080", 
            bitrate: "4200 kbps",
            fps: "30.00",
            droppedFrames: 0
          },
          networkStats: {
            bandwidth: "45.2 Mbps",
            ping: "23 ms",
            uptime: "00:00:00"
          }
        });

        this.broadcast({
          type: "statusUpdate",
          data: { status: "connected", sessionId }
        });

        await this.addLog(sessionId, "INFO", "Successfully connected to source stream");
        await this.addLog(sessionId, "INFO", "Starting stream relay...");

        // Start streaming
        setTimeout(async () => {
          await storage.updateStreamSession(sessionId, { status: "streaming" });
          this.broadcast({
            type: "statusUpdate", 
            data: { status: "streaming", sessionId }
          });
          
          await this.addLog(sessionId, "INFO", "Stream relay active");
          this.startStatsUpdates(sessionId);
        }, 1000);

      } catch (error) {
        await storage.updateStreamSession(sessionId, { 
          status: "error",
          errorMessage: error instanceof Error ? error.message : "Unknown error"
        });
        
        this.broadcast({
          type: "statusUpdate",
          data: { status: "error", sessionId, error: error instanceof Error ? error.message : "Unknown error" }
        });

        await this.addLog(sessionId, "ERROR", `Connection failed: ${error instanceof Error ? error.message : "Unknown error"}`);
      }
    }, 2000);
  }

  async stopStreaming() {
    if (!this.activeSession) return;

    const sessionId = this.activeSession;
    this.activeSession = null;

    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }

    await storage.updateStreamSession(sessionId, { status: "disconnected" });
    
    this.broadcast({
      type: "statusUpdate",
      data: { status: "disconnected", sessionId }
    });

    await this.addLog(sessionId, "INFO", "Stream stopped by user");
  }

  private startStatsUpdates(sessionId: string) {
    this.intervalId = setInterval(async () => {
      if (!this.activeSession) return;

      // Generate realistic-looking stats
      const sourceStats = {
        resolution: "1920x1080",
        bitrate: `${Math.floor(Math.random() * 1000 + 4000)} kbps`,
        fps: (29.5 + Math.random() * 1).toFixed(2),
        codec: "H.264"
      };

      const destinationStats = {
        resolution: "1920x1080",
        bitrate: `${Math.floor(Math.random() * 800 + 3500)} kbps`, 
        fps: (29.8 + Math.random() * 0.4).toFixed(2),
        droppedFrames: Math.floor(Math.random() * 3)
      };

      const networkStats = {
        bandwidth: `${(40 + Math.random() * 20).toFixed(1)} Mbps`,
        ping: `${Math.floor(Math.random() * 30 + 15)} ms`,
        uptime: this.formatUptime(Date.now() - (new Date().getTime() - Math.random() * 3600000))
      };

      await storage.updateStreamSession(sessionId, {
        sourceStats,
        destinationStats, 
        networkStats
      });

      this.broadcast({
        type: "streamStats",
        data: { sourceStats, destinationStats, networkStats, sessionId }
      });

    }, 2000);
  }

  private formatUptime(ms: number): string {
    const seconds = Math.floor(ms / 1000);
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  private broadcast(message: WebSocketMessage) {
    if (!this.wsServer) return;
    
    this.wsServer.clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(message));
      }
    });
  }

  private async addLog(sessionId: string, level: "INFO" | "WARN" | "ERROR", message: string) {
    const log = await storage.addStreamLog({ sessionId, level, message });
    this.broadcast({
      type: "log",
      data: log
    });
  }
}

const streamProcessor = new StreamProcessor();

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.status(200).json({ 
      status: 'healthy', 
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development'
    });
  });

  // WebSocket server for real-time communication
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  streamProcessor.setWebSocketServer(wss);

  wss.on('connection', (ws) => {
    console.log('WebSocket client connected');
    
    ws.on('message', async (data) => {
      try {
        const message = JSON.parse(data.toString());
        console.log('Received WebSocket message:', message);
      } catch (error) {
        console.error('Invalid WebSocket message:', error);
      }
    });

    ws.on('close', () => {
      console.log('WebSocket client disconnected');
    });
  });

  // Stream Configuration routes
  app.get("/api/configurations", async (req, res) => {
    try {
      const configurations = await storage.getStreamConfigurations();
      res.json(configurations);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch configurations" });
    }
  });

  app.post("/api/configurations", async (req, res) => {
    try {
      const validatedData = insertStreamConfigurationSchema.parse(req.body);
      const configuration = await storage.createStreamConfiguration(validatedData);
      res.json(configuration);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid configuration data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create configuration" });
      }
    }
  });

  app.put("/api/configurations/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const validatedData = insertStreamConfigurationSchema.partial().parse(req.body);
      const configuration = await storage.updateStreamConfiguration(id, validatedData);
      
      if (!configuration) {
        return res.status(404).json({ message: "Configuration not found" });
      }
      
      res.json(configuration);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid configuration data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to update configuration" });
      }
    }
  });

  app.delete("/api/configurations/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteStreamConfiguration(id);
      
      if (!deleted) {
        return res.status(404).json({ message: "Configuration not found" });
      }
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete configuration" });
    }
  });

  // Stream Control routes
  app.post("/api/stream/start", async (req, res) => {
    try {
      const { sourceUrl, destinationUrl, configurationId } = req.body;
      
      if (!sourceUrl || !destinationUrl) {
        return res.status(400).json({ message: "Source and destination URLs are required" });
      }

      // Check if there's already an active session
      const activeSession = await storage.getActiveSession();
      if (activeSession) {
        return res.status(409).json({ message: "A stream session is already active" });
      }

      const session = await storage.createStreamSession({
        configurationId,
        status: "connecting",
        sourceStats: null,
        destinationStats: null,
        networkStats: null,
        errorMessage: null
      });

      // Start streaming process
      streamProcessor.startStreaming(sourceUrl, destinationUrl, session.id);
      
      res.json({ sessionId: session.id, status: "connecting" });
    } catch (error) {
      res.status(500).json({ message: "Failed to start stream" });
    }
  });

  app.post("/api/stream/stop", async (req, res) => {
    try {
      await streamProcessor.stopStreaming();
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to stop stream" });
    }
  });

  // Stream Status routes
  app.get("/api/stream/status", async (req, res) => {
    try {
      const activeSession = await storage.getActiveSession();
      res.json(activeSession || { status: "disconnected" });
    } catch (error) {
      res.status(500).json({ message: "Failed to get stream status" });
    }
  });

  app.get("/api/sessions", async (req, res) => {
    try {
      const sessions = await storage.getStreamSessions();
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch sessions" });
    }
  });

  // Logs routes
  app.get("/api/logs", async (req, res) => {
    try {
      const { sessionId, limit } = req.query;
      const logs = await storage.getStreamLogs(
        sessionId as string, 
        limit ? parseInt(limit as string) : undefined
      );
      res.json(logs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch logs" });
    }
  });

  app.delete("/api/logs", async (req, res) => {
    try {
      const { sessionId } = req.query;
      await storage.clearStreamLogs(sessionId as string);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to clear logs" });
    }
  });

  return httpServer;
}
