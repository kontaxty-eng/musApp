import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('health')
  healthCheck() {
    return this.appService.getHealthStatus();
  }

  @Get('health/ready')
  readinessCheck() {
    return this.appService.getReadinessStatus();
  }

  @Get('health/live')
  livenessCheck() {
    return this.appService.getLivenessStatus();
  }
}
