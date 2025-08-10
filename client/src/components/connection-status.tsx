import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { AlertTriangle, XCircle, AlertCircle, CheckCircle } from "lucide-react";
import type { NotificationData } from "@shared/schema";

interface ConnectionStatusProps {
  notifications: NotificationData[];
}

export default function ConnectionStatus({ notifications }: ConnectionStatusProps) {
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "error": return <XCircle className="text-stream-error mt-0.5" />;
      case "warning": return <AlertTriangle className="text-stream-warning mt-0.5" />;
      case "success": return <CheckCircle className="text-stream-success mt-0.5" />;
      default: return <AlertCircle className="text-stream-accent mt-0.5" />;
    }
  };

  const getNotificationBg = (type: string) => {
    switch (type) {
      case "error": return "bg-stream-error bg-opacity-20 border-stream-error";
      case "warning": return "bg-stream-warning bg-opacity-20 border-stream-warning";
      case "success": return "bg-stream-success bg-opacity-20 border-stream-success";
      default: return "bg-stream-accent bg-opacity-20 border-stream-accent";
    }
  };

  const getNotificationTextColor = (type: string) => {
    switch (type) {
      case "error": return "text-stream-error";
      case "warning": return "text-stream-warning";
      case "success": return "text-stream-success";
      default: return "text-stream-accent";
    }
  };

  const formatTimeAgo = (timestamp: Date) => {
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return "Just now";
    if (minutes === 1) return "1 minute ago";
    return `${minutes} minutes ago`;
  };

  return (
    <Card className="bg-stream-card border-stream-border">
      <CardHeader>
        <CardTitle className="flex items-center text-xl">
          <AlertTriangle className="text-stream-warning mr-2" />
          Connection Status
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Notifications */}
        <div className="space-y-3 mb-6" data-testid="notifications-list">
          {notifications.length === 0 ? (
            <div className="text-center text-stream-text py-4">
              <p className="text-sm">No recent notifications</p>
            </div>
          ) : (
            notifications.slice(0, 5).map((notification) => (
              <div 
                key={notification.id}
                className={`rounded-lg p-4 border ${getNotificationBg(notification.type)}`}
              >
                <div className="flex items-start space-x-3">
                  {getNotificationIcon(notification.type)}
                  <div className="flex-1">
                    <p className={`text-sm font-semibold ${getNotificationTextColor(notification.type)}`}>
                      {notification.title}
                    </p>
                    <p className="text-sm text-stream-text mt-1">
                      {notification.message}
                    </p>
                    <p className="text-xs text-stream-text mt-2">
                      {formatTimeAgo(notification.timestamp)}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Auto-reconnect Settings */}
        <div className="pt-6 border-t border-stream-border">
          <h3 className="text-sm font-semibold mb-3">Auto-Reconnection Settings</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="auto-reconnect" className="text-sm">Enable Auto-Reconnect</Label>
              <Switch
                id="auto-reconnect"
                defaultChecked
                className="data-[state=checked]:bg-stream-accent"
                data-testid="switch-auto-reconnect"
              />
            </div>
            <div className="flex items-center justify-between">
              <Label className="text-sm">Retry Interval</Label>
              <Select defaultValue="5">
                <SelectTrigger className="w-32 bg-stream-bg border-stream-border text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-stream-card border-stream-border">
                  <SelectItem value="5">5 seconds</SelectItem>
                  <SelectItem value="10">10 seconds</SelectItem>
                  <SelectItem value="30">30 seconds</SelectItem>
                  <SelectItem value="60">1 minute</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-between">
              <Label className="text-sm">Max Retry Attempts</Label>
              <Input
                type="number"
                defaultValue="10"
                className="w-20 bg-stream-bg border-stream-border text-white"
                data-testid="input-max-retries"
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
