import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Settings, Save, FolderOpen } from "lucide-react";
import { useState } from "react";

export default function AdvancedSettings() {
  const [minBitrate, setMinBitrate] = useState([1500]);
  const [maxBitrate, setMaxBitrate] = useState([8000]);

  return (
    <Card className="bg-stream-card border-stream-border">
      <CardHeader>
        <CardTitle className="flex items-center text-xl">
          <Settings className="text-stream-accent mr-2" />
          Advanced Settings & Quality Control
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Adaptive Quality Settings */}
          <div>
            <h3 className="text-sm font-semibold text-stream-text mb-3">ADAPTIVE QUALITY</h3>
            <div className="space-y-4">
              <div>
                <Label className="block text-sm mb-2">Quality Adjustment Mode</Label>
                <Select defaultValue="automatic">
                  <SelectTrigger className="bg-stream-bg border-stream-border text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-stream-card border-stream-border">
                    <SelectItem value="automatic">Automatic</SelectItem>
                    <SelectItem value="manual">Manual</SelectItem>
                    <SelectItem value="disabled">Disabled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="block text-sm mb-2">Minimum Bitrate</Label>
                <Slider
                  value={minBitrate}
                  onValueChange={setMinBitrate}
                  min={500}
                  max={10000}
                  step={100}
                  className="w-full"
                  data-testid="slider-min-bitrate"
                />
                <div className="flex justify-between text-xs text-stream-text mt-1">
                  <span>500 kbps</span>
                  <span data-testid="text-min-bitrate">{minBitrate[0].toLocaleString()} kbps</span>
                  <span>10,000 kbps</span>
                </div>
              </div>
              <div>
                <Label className="block text-sm mb-2">Maximum Bitrate</Label>
                <Slider
                  value={maxBitrate}
                  onValueChange={setMaxBitrate}
                  min={1000}
                  max={20000}
                  step={100}
                  className="w-full"
                  data-testid="slider-max-bitrate"
                />
                <div className="flex justify-between text-xs text-stream-text mt-1">
                  <span>1,000 kbps</span>
                  <span data-testid="text-max-bitrate">{maxBitrate[0].toLocaleString()} kbps</span>
                  <span>20,000 kbps</span>
                </div>
              </div>
            </div>
          </div>

          {/* Network Monitoring */}
          <div>
            <h3 className="text-sm font-semibold text-stream-text mb-3">NETWORK MONITORING</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="monitor-bandwidth" className="text-sm">Monitor Bandwidth</Label>
                <Switch
                  id="monitor-bandwidth"
                  defaultChecked
                  className="data-[state=checked]:bg-stream-accent"
                  data-testid="switch-monitor-bandwidth"
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="monitor-latency" className="text-sm">Monitor Latency</Label>
                <Switch
                  id="monitor-latency"
                  defaultChecked
                  className="data-[state=checked]:bg-stream-accent"
                  data-testid="switch-monitor-latency"
                />
              </div>
              <div>
                <Label className="block text-sm mb-2">Check Interval</Label>
                <Select defaultValue="1">
                  <SelectTrigger className="bg-stream-bg border-stream-border text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-stream-card border-stream-border">
                    <SelectItem value="1">1 second</SelectItem>
                    <SelectItem value="5">5 seconds</SelectItem>
                    <SelectItem value="10">10 seconds</SelectItem>
                    <SelectItem value="30">30 seconds</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="block text-sm mb-2">Latency Threshold</Label>
                <Input
                  type="number"
                  defaultValue="100"
                  placeholder="milliseconds"
                  className="bg-stream-bg border-stream-border text-white placeholder-stream-text"
                  data-testid="input-latency-threshold"
                />
              </div>
            </div>
          </div>

          {/* Storage & History */}
          <div>
            <h3 className="text-sm font-semibold text-stream-text mb-3">STORAGE & HISTORY</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="save-configs" className="text-sm">Save Configurations</Label>
                <Switch
                  id="save-configs"
                  defaultChecked
                  className="data-[state=checked]:bg-stream-accent"
                  data-testid="switch-save-configs"
                />
              </div>
              <div>
                <Label className="block text-sm mb-2">Recent Configurations</Label>
                <Select defaultValue="production">
                  <SelectTrigger className="bg-stream-bg border-stream-border text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-stream-card border-stream-border">
                    <SelectItem value="production">Production → YouTube Live</SelectItem>
                    <SelectItem value="studio">Studio → Twitch</SelectItem>
                    <SelectItem value="camera">Camera → Facebook Live</SelectItem>
                    <SelectItem value="new">+ Add New Configuration</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 bg-stream-bg hover:bg-gray-600 border-stream-border text-white"
                  data-testid="button-save-config"
                >
                  <Save className="w-4 h-4 mr-1" />
                  Save
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 bg-stream-bg hover:bg-gray-600 border-stream-border text-white"
                  data-testid="button-load-config"
                >
                  <FolderOpen className="w-4 h-4 mr-1" />
                  Load
                </Button>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
