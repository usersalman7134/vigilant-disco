import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Terminal, Trash2, Download } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import type { StreamLog } from "@shared/schema";

interface ConsoleLogsProps {
  logs: StreamLog[];
  onClearLogs: () => void;
}

export default function ConsoleLogs({ logs, onClearLogs }: ConsoleLogsProps) {
  const [filters, setFilters] = useState({
    INFO: true,
    WARN: true,
    ERROR: true
  });
  const logsEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [logs]);

  const filteredLogs = logs.filter(log => filters[log.level as keyof typeof filters]);

  const formatTimestamp = (timestamp: Date | null | undefined) => {
    if (!timestamp) return "Unknown";
    return new Date(timestamp).toLocaleTimeString("en-US", { 
      hour12: false,
      hour: "2-digit",
      minute: "2-digit", 
      second: "2-digit"
    });
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case "ERROR": return "text-stream-error";
      case "WARN": return "text-stream-warning";
      case "INFO": return "text-stream-accent";
      default: return "text-stream-text";
    }
  };

  const handleExportLogs = () => {
    const logText = filteredLogs.map(log => 
      `${formatTimestamp(log.timestamp)} [${log.level}] ${log.message}`
    ).join('\n');
    
    const blob = new Blob([logText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stream-logs-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <Card className="bg-stream-card border-stream-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center text-xl">
            <Terminal className="text-stream-accent mr-2" />
            Console Output
          </CardTitle>
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearLogs}
              className="text-stream-text hover:text-white hover:bg-stream-bg"
              data-testid="button-clear-logs"
            >
              <Trash2 className="w-4 h-4 mr-1" />
              Clear
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleExportLogs}
              className="text-stream-text hover:text-white hover:bg-stream-bg"
              data-testid="button-export-logs"
            >
              <Download className="w-4 h-4 mr-1" />
              Export
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Logs Display */}
        <div 
          className="bg-stream-bg rounded-lg p-4 h-80 overflow-y-auto font-mono text-xs"
          data-testid="logs-display"
        >
          {filteredLogs.length === 0 ? (
            <div className="text-center text-stream-text py-8">
              <p>No logs to display</p>
            </div>
          ) : (
            <div className="space-y-1">
              {filteredLogs.map((log) => (
                <div key={log.id} className="flex items-start space-x-2">
                  <span className="text-stream-text">
                    {formatTimestamp(log.timestamp)}
                  </span>
                  <span className={getLevelColor(log.level)}>
                    [{log.level}]
                  </span>
                  <span className="text-white break-all">{log.message}</span>
                </div>
              ))}
              <div ref={logsEndRef} />
            </div>
          )}
        </div>

        {/* Log Level Filter */}
        <div className="mt-4 flex items-center justify-between text-sm">
          <div className="flex items-center space-x-4">
            <span className="text-stream-text">Filter:</span>
            {Object.entries(filters).map(([level, checked]) => (
              <div key={level} className="flex items-center space-x-1">
                <Checkbox
                  id={`filter-${level}`}
                  checked={checked}
                  onCheckedChange={(checked) => 
                    setFilters(prev => ({ ...prev, [level]: !!checked }))
                  }
                  className="border-stream-border data-[state=checked]:bg-stream-accent"
                  data-testid={`checkbox-filter-${level.toLowerCase()}`}
                />
                <Label 
                  htmlFor={`filter-${level}`}
                  className={`cursor-pointer ${getLevelColor(level)}`}
                >
                  {level}
                </Label>
              </div>
            ))}
          </div>
          <div className="text-stream-text">
            <span data-testid="text-log-count">{filteredLogs.length}</span> entries
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
