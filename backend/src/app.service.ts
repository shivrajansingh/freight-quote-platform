import { Injectable } from '@nestjs/common';

export interface ServiceInfo {
  name: string;
  version: string;
  status: string;
}

export interface HealthStatus {
  status: string;
  timestamp: string;
}

@Injectable()
export class AppService {
  getInfo(): ServiceInfo {
    return {
      name: 'Freight Quote Platform API',
      version: '1.0.0',
      status: 'ok',
    };
  }

  getHealth(): HealthStatus {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }
}
