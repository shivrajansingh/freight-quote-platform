import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import type { HealthStatus, ServiceInfo } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getInfo(): ServiceInfo {
    return this.appService.getInfo();
  }

  @Get('health')
  getHealth(): HealthStatus {
    return this.appService.getHealth();
  }
}
