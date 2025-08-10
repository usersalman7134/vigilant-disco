import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp } from "lucide-react";
import type { StreamStats, NetworkStats, StreamStatus } from "@shared/schema";

interface StreamStatisticsProps {
  sourceStats: StreamStats | null;
  destinationStats: StreamStats | null;
  networkStats: NetworkStats | null;
  streamStatus: StreamStatus;
}

export default function StreamStatistics({
  sourceStats,
  destinationStats,
  networkStats,
  streamStatus
}: StreamStatisticsProps) {
  const getStatusText = () => {
    switch (streamStatus) {
      case "streaming": return "Streaming";
      case "connected": return "Connected";
      case "connecting": return "Connecting";
      case "error": return "Error";
      default: return "Disconnected";
    }
  };

  const getStatusColor = () => {
    switch (streamStatus) {
      case "streaming": return "text-stream-success";
      case "connected": return "text-stream-warning";
      case "connecting": return "text-stream-warning";
      case "error": return "text-stream-error";
      default: return "text-stream-error";
    }
  };

  return (
    <Card className="bg-stream-card border-stream-border">
      <CardHeader>
        <CardTitle className="flex items-center text-xl">
          <TrendingUp className="text-stream-accent mr-2" />
          Stream Statistics
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Source Stats */}
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-stream-text mb-3">SOURCE STREAM</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm">Resolution:</span>
              <span className="font-mono text-sm" data-testid="text-source-resolution">
                {sourceStats?.resolution || "Unknown"}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Bitrate:</span>
              <span className="font-mono text-sm" data-testid="text-source-bitrate">
                {sourceStats?.bitrate || "0 kbps"}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">FPS:</span>
              <span className="font-mono text-sm" data-testid="text-source-fps">
                {sourceStats?.fps || "0"}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Codec:</span>
              <span className="font-mono text-sm" data-testid="text-source-codec">
                {sourceStats?.codec || "Unknown"}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Status:</span>
              <span className={`text-sm font-semibold ${getStatusColor()}`} data-testid="text-source-status">
                {getStatusText()}
              </span>
            </div>
          </div>
        </div>

        {/* Destination Stats */}
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-stream-text mb-3">DESTINATION STREAM</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm">Resolution:</span>
              <span className="font-mono text-sm" data-testid="text-dest-resolution">
                {destinationStats?.resolution || "Unknown"}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Bitrate:</span>
              <span className="font-mono text-sm" data-testid="text-dest-bitrate">
                {destinationStats?.bitrate || "0 kbps"}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">FPS:</span>
              <span className="font-mono text-sm" data-testid="text-dest-fps">
                {destinationStats?.fps || "0"}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Dropped Frames:</span>
              <span className="font-mono text-sm text-stream-warning" data-testid="text-dropped-frames">
                {destinationStats?.droppedFrames || 0}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Status:</span>
              <span className={`text-sm font-semibold ${getStatusColor()}`} data-testid="text-dest-status">
                {getStatusText()}
              </span>
            </div>
          </div>
        </div>

        {/* Network Stats */}
        <div>
          <h3 className="text-sm font-semibold text-stream-text mb-3">NETWORK</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm">Bandwidth:</span>
              <span className="font-mono text-sm" data-testid="text-bandwidth">
                {networkStats?.bandwidth || "0 Mbps"}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Ping:</span>
              <span className="font-mono text-sm" data-testid="text-ping">
                {networkStats?.ping || "0 ms"}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm">Uptime:</span>
              <span className="font-mono text-sm" data-testid="text-uptime">
                {networkStats?.uptime || "00:00:00"}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
