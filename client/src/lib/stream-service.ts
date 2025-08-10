import { apiRequest } from './queryClient';
import type { StreamConfiguration, InsertStreamConfiguration } from '@shared/schema';

export class StreamService {
  static async getConfigurations(): Promise<StreamConfiguration[]> {
    const response = await apiRequest('GET', '/api/configurations');
    return response.json();
  }

  static async createConfiguration(config: InsertStreamConfiguration): Promise<StreamConfiguration> {
    const response = await apiRequest('POST', '/api/configurations', config);
    return response.json();
  }

  static async updateConfiguration(id: string, config: Partial<InsertStreamConfiguration>): Promise<StreamConfiguration> {
    const response = await apiRequest('PUT', `/api/configurations/${id}`, config);
    return response.json();
  }

  static async deleteConfiguration(id: string): Promise<void> {
    await apiRequest('DELETE', `/api/configurations/${id}`);
  }

  static async startStream(sourceUrl: string, destinationUrl: string, configurationId?: string) {
    const response = await apiRequest('POST', '/api/stream/start', {
      sourceUrl,
      destinationUrl,
      configurationId
    });
    return response.json();
  }

  static async stopStream() {
    const response = await apiRequest('POST', '/api/stream/stop');
    return response.json();
  }

  static async getStreamStatus() {
    const response = await apiRequest('GET', '/api/stream/status');
    return response.json();
  }

  static async getLogs(sessionId?: string, limit?: number) {
    const params = new URLSearchParams();
    if (sessionId) params.append('sessionId', sessionId);
    if (limit) params.append('limit', limit.toString());
    
    const response = await apiRequest('GET', `/api/logs?${params.toString()}`);
    return response.json();
  }

  static async clearLogs(sessionId?: string) {
    const params = new URLSearchParams();
    if (sessionId) params.append('sessionId', sessionId);
    
    const response = await apiRequest('DELETE', `/api/logs?${params.toString()}`);
    return response.json();
  }
}
