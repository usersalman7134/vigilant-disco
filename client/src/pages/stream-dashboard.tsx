import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { StreamService } from "@/lib/stream-service";
import { useWebSocket } from "@/hooks/use-websocket";
import { useToast } from "@/hooks/use-toast";
import StreamConfiguration from "@/components/stream-configuration";
import StreamPreview from "@/components/stream-preview";
import StreamStatistics from "@/components/stream-statistics";
import ConnectionStatus from "@/components/connection-status";
import ConsoleLogs from "@/components/console-logs";
import AdvancedSettings from "@/components/advanced-settings";
import { Button } from "@/components/ui/button";
import { Play, Square, Radio } from "lucide-react";
import type { StreamStatus, StreamStats, NetworkStats, NotificationData, StreamLog } from "@shared/schema";

export default function StreamDashboard() {
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamStatus, setStreamStatus] = useState<StreamStatus>("disconnected");
  const [sourceUrl, setSourceUrl] = useState("");
  const [destinationUrl, setDestinationUrl] = useState("");
  const [sourceStats, setSourceStats] = useState<StreamStats | null>(null);
  const [destinationStats, setDestinationStats] = useState<StreamStats | null>(null);
  const [networkStats, setNetworkStats] = useState<NetworkStats | null>(null);
  const [notifications, setNotifications] = useState<NotificationData[]>([]);
  const [logs, setLogs] = useState<StreamLog[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  
  const { toast } = useToast();
  const { isConnected, subscribe } = useWebSocket();

  // Fetch initial stream status
  const { data: statusData } = useQuery({
    queryKey: ['/api/stream/status'],
    refetchInterval: 5000,
  });

  // Fetch logs
  const { data: logsData } = useQuery({
    queryKey: ['/api/logs'],
    refetchInterval: 2000,
  });

  useEffect(() => {
    if (statusData) {
      setStreamStatus(statusData.status || "disconnected");
      setIsStreaming(statusData.status === "streaming");
      setCurrentSessionId(statusData.id || null);
      
      if (statusData.sourceStats) setSourceStats(statusData.sourceStats);
      if (statusData.destinationStats) setDestinationStats(statusData.destinationStats);
      if (statusData.networkStats) setNetworkStats(statusData.networkStats);
    }
  }, [statusData]);

  useEffect(() => {
    if (logsData) {
      setLogs(logsData);
    }
  }, [logsData]);

  // WebSocket subscriptions
  useEffect(() => {
    const unsubscribeStatus = subscribe('statusUpdate', (data) => {
      setStreamStatus(data.status);
      setIsStreaming(data.status === "streaming");
      
      if (data.error) {
        toast({
          title: "Stream Error",
          description: data.error,
          variant: "destructive",
        });
      }
    });

    const unsubscribeStats = subscribe('streamStats', (data) => {
      if (data.sourceStats) setSourceStats(data.sourceStats);
      if (data.destinationStats) setDestinationStats(data.destinationStats);
      if (data.networkStats) setNetworkStats(data.networkStats);
    });

    const unsubscribeLog = subscribe('log', (data) => {
      setLogs(prev => [data, ...prev.slice(0, 99)]); // Keep last 100 logs
    });

    const unsubscribeNotification = subscribe('notification', (data: NotificationData) => {
      setNotifications(prev => [data, ...prev.slice(0, 9)]); // Keep last 10 notifications
      
      toast({
        title: data.title,
        description: data.message,
        variant: data.type === "error" ? "destructive" : "default",
      });
    });

    return () => {
      unsubscribeStatus();
      unsubscribeStats();
      unsubscribeLog();
      unsubscribeNotification();
    };
  }, [subscribe, toast]);

  const handleToggleStreaming = async () => {
    try {
      if (isStreaming) {
        await StreamService.stopStream();
        toast({
          title: "Stream Stopped",
          description: "Stream has been successfully stopped",
        });
      } else {
        if (!sourceUrl || !destinationUrl) {
          toast({
            title: "Missing URLs",
            description: "Please provide both source and destination URLs",
            variant: "destructive",
          });
          return;
        }
        
        const result = await StreamService.startStream(sourceUrl, destinationUrl);
        setCurrentSessionId(result.sessionId);
        
        toast({
          title: "Stream Starting",
          description: "Attempting to connect to source stream...",
        });
      }
    } catch (error) {
      toast({
        title: "Stream Error",
        description: error instanceof Error ? error.message : "Failed to toggle stream",
        variant: "destructive",
      });
    }
  };

  const getStatusColor = () => {
    switch (streamStatus) {
      case "streaming": return "bg-stream-success";
      case "connected": return "bg-stream-warning";
      case "connecting": return "bg-stream-warning animate-pulse";
      case "error": return "bg-stream-error";
      default: return "bg-stream-error";
    }
  };

  const getStatusText = () => {
    switch (streamStatus) {
      case "streaming": return "Streaming";
      case "connected": return "Connected";
      case "connecting": return "Connecting";
      case "error": return "Error";
      default: return "Disconnected";
    }
  };

  return (
    <div className="bg-stream-bg text-white font-inter min-h-screen">
      {/* Header */}
      <header className="bg-stream-card border-b border-stream-border p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Radio className="text-stream-accent text-2xl" />
            <h1 className="text-2xl font-bold">RTMP Stream Relay</h1>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2" data-testid="stream-status">
              <div className={`w-3 h-3 rounded-full ${getStatusColor()}`} />
              <span className="text-sm font-medium">{getStatusText()}</span>
            </div>
            <Button 
              onClick={handleToggleStreaming}
              className="bg-stream-accent hover:bg-blue-400 text-black font-semibold"
              data-testid="button-toggle-stream"
            >
              {isStreaming ? <Square className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
              {isStreaming ? "Stop Stream" : "Start Stream"}
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 space-y-6">
        {/* Stream Configuration */}
        <StreamConfiguration 
          sourceUrl={sourceUrl}
          destinationUrl={destinationUrl}
          onSourceUrlChange={setSourceUrl}
          onDestinationUrlChange={setDestinationUrl}
        />

        {/* Stream Preview and Statistics */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2">
            <StreamPreview 
              isStreaming={isStreaming}
              sourceStats={sourceStats}
            />
          </div>
          <StreamStatistics 
            sourceStats={sourceStats}
            destinationStats={destinationStats}
            networkStats={networkStats}
            streamStatus={streamStatus}
          />
        </div>

        {/* Error Handling and Logs */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ConnectionStatus notifications={notifications} />
          <ConsoleLogs 
            logs={logs} 
            onClearLogs={() => StreamService.clearLogs(currentSessionId || undefined)}
          />
        </div>

        {/* Advanced Settings */}
        <AdvancedSettings />
      </main>
    </div>
  );
}
