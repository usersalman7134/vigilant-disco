import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Video, VideoOff, Camera, Expand } from "lucide-react";
import type { StreamStats } from "@shared/schema";

interface StreamPreviewProps {
  isStreaming: boolean;
  sourceStats: StreamStats | null;
}

export default function StreamPreview({ isStreaming, sourceStats }: StreamPreviewProps) {
  const handleSnapshot = () => {
    // TODO: Implement snapshot functionality
    console.log("Taking snapshot...");
  };

  const handleFullscreen = () => {
    // TODO: Implement fullscreen functionality
    console.log("Toggling fullscreen...");
  };

  return (
    <Card className="bg-stream-card border-stream-border">
      <CardHeader>
        <CardTitle className="flex items-center text-xl">
          <Video className="text-stream-accent mr-2" />
          Live Preview
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative bg-stream-bg rounded-lg overflow-hidden aspect-video">
          {/* Video Preview Area */}
          <div className="absolute inset-0 flex items-center justify-center border-2 border-dashed border-stream-border">
            <div className="text-center text-stream-text">
              <VideoOff className="text-6xl mb-4 opacity-50 mx-auto" />
              <p className="text-lg font-medium">No Stream Connected</p>
              <p className="text-sm">Connect to source URL to see preview</p>
            </div>
          </div>

          {/* Stream Overlay Info */}
          {isStreaming && sourceStats && (
            <div className="absolute top-4 left-4 bg-black bg-opacity-70 rounded-lg px-3 py-2">
              <div className="flex items-center space-x-2 text-sm">
                <div className="w-2 h-2 rounded-full bg-stream-success animate-pulse" />
                <span data-testid="text-resolution">{sourceStats.resolution}</span>
                <span className="text-stream-text">•</span>
                <span data-testid="text-fps">{sourceStats.fps} FPS</span>
              </div>
            </div>
          )}

          {/* Recording Indicator */}
          {isStreaming && (
            <div className="absolute top-4 right-4 bg-black bg-opacity-70 rounded-lg px-3 py-2">
              <div className="flex items-center space-x-2 text-sm">
                <div className="w-2 h-2 rounded-full bg-stream-error animate-pulse" />
                <span data-testid="text-streaming-status">STREAMING</span>
              </div>
            </div>
          )}
        </div>

        {/* Stream Controls */}
        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              size="sm"
              onClick={handleSnapshot}
              className="bg-stream-bg hover:bg-gray-600 border-stream-border text-white"
              data-testid="button-snapshot"
            >
              <Camera className="w-4 h-4 mr-2" />
              Snapshot
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleFullscreen}
              className="bg-stream-bg hover:bg-gray-600 border-stream-border text-white"
              data-testid="button-fullscreen"
            >
              <Expand className="w-4 h-4 mr-2" />
              Fullscreen
            </Button>
          </div>
          <div className="flex items-center space-x-2 text-sm text-stream-text">
            <span>Latency:</span>
            <span className="text-white font-mono" data-testid="text-latency">
              {isStreaming ? "2.1s" : "0.0s"}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
