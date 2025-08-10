import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download, Upload } from "lucide-react";

interface StreamConfigurationProps {
  sourceUrl: string;
  destinationUrl: string;
  onSourceUrlChange: (url: string) => void;
  onDestinationUrlChange: (url: string) => void;
}

export default function StreamConfiguration({
  sourceUrl,
  destinationUrl,
  onSourceUrlChange,
  onDestinationUrlChange
}: StreamConfigurationProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Source Configuration */}
      <Card className="bg-stream-card border-stream-border">
        <CardHeader>
          <CardTitle className="flex items-center text-xl">
            <Download className="text-stream-accent mr-2" />
            Source Stream
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-sm font-medium mb-2 block">RTMP Source URL</Label>
            <Input
              type="text"
              placeholder="rtmp://source.example.com/live/stream_key"
              value={sourceUrl}
              onChange={(e) => onSourceUrlChange(e.target.value)}
              className="bg-stream-bg border-stream-border text-white placeholder-stream-text"
              data-testid="input-source-url"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium mb-2 block">Expected Quality</Label>
              <Select defaultValue="1080p30">
                <SelectTrigger className="bg-stream-bg border-stream-border text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-stream-card border-stream-border">
                  <SelectItem value="1080p30">1080p @ 30fps</SelectItem>
                  <SelectItem value="720p60">720p @ 60fps</SelectItem>
                  <SelectItem value="720p30">720p @ 30fps</SelectItem>
                  <SelectItem value="480p30">480p @ 30fps</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-sm font-medium mb-2 block">Buffer Size</Label>
              <Input
                type="text"
                placeholder="5 seconds"
                className="bg-stream-bg border-stream-border text-white placeholder-stream-text"
                data-testid="input-buffer-size"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Destination Configuration */}
      <Card className="bg-stream-card border-stream-border">
        <CardHeader>
          <CardTitle className="flex items-center text-xl">
            <Upload className="text-stream-accent mr-2" />
            Destination Stream
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-sm font-medium mb-2 block">RTMP Destination URL</Label>
            <Input
              type="text"
              placeholder="rtmp://destination.example.com/live/stream_key"
              value={destinationUrl}
              onChange={(e) => onDestinationUrlChange(e.target.value)}
              className="bg-stream-bg border-stream-border text-white placeholder-stream-text"
              data-testid="input-destination-url"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium mb-2 block">Output Quality</Label>
              <Select defaultValue="auto">
                <SelectTrigger className="bg-stream-bg border-stream-border text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-stream-card border-stream-border">
                  <SelectItem value="auto">Auto (Match Source)</SelectItem>
                  <SelectItem value="1080p30">1080p @ 30fps</SelectItem>
                  <SelectItem value="720p30">720p @ 30fps</SelectItem>
                  <SelectItem value="480p30">480p @ 30fps</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-sm font-medium mb-2 block">Bitrate Limit</Label>
              <Input
                type="text"
                placeholder="5000 kbps"
                className="bg-stream-bg border-stream-border text-white placeholder-stream-text"
                data-testid="input-bitrate-limit"
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
