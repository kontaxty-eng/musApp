import { Injectable } from '@nestjs/common';
import { InjectConnection } from '@nestjs/typeorm';
import { Connection } from 'typeorm';

@Injectable()
export class AppService {
  constructor(
    @InjectConnection()
    private readonly connection: Connection,
  ) {}

  getHello(): string {
    return 'Hello World!';
  }

  async getHealthStatus() {
    const dbHealthy = await this.checkDatabaseConnection();
    const uptime = process.uptime();
    const memoryUsage = process.memoryUsage();

    return {
      status: dbHealthy ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      uptime: `${Math.floor(uptime)}s`,
      environment: process.env.NODE_ENV || 'development',
      database: {
        connected: dbHealthy,
        type: 'postgresql',
      },
      memory: {
        rss: `${Math.round(memoryUsage.rss / 1024 / 1024)}MB`,
        heapUsed: `${Math.round(memoryUsage.heapUsed / 1024 / 1024)}MB`,
        heapTotal: `${Math.round(memoryUsage.heapTotal / 1024 / 1024)}MB`,
      },
    };
  }

  async getReadinessStatus() {
    // Check if service is ready to accept traffic
    const dbHealthy = await this.checkDatabaseConnection();
    
    if (!dbHealthy) {
      return {
        status: 'not ready',
        timestamp: new Date().toISOString(),
        message: 'Database connection not available',
      };
    }

    return {
      status: 'ready',
      timestamp: new Date().toISOString(),
      message: 'Service is ready to accept traffic',
    };
  }

  getLivenessStatus() {
    // Simple check that the application is running
    return {
      status: 'alive',
      timestamp: new Date().toISOString(),
      uptime: `${Math.floor(process.uptime())}s`,
    };
  }

  private async checkDatabaseConnection(): Promise<boolean> {
    try {
      if (!this.connection || !this.connection.isInitialized) {
        return false;
      }
      await this.connection.query('SELECT 1');
      return true;
    } catch (error) {
      console.error('Database health check failed:', error);
      return false;
    }
  }
}
