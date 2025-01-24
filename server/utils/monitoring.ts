import { Request, Response, NextFunction } from 'express';

interface ImageMetrics {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  notFoundErrors: number;
  serverErrors: number;
  averageResponseTime: number;
  totalResponseTime: number;
  requestCount: number;
}

class ImageMonitoring {
  private static instance: ImageMonitoring;
  private metrics: Record<string, ImageMetrics>;

  private constructor() {
    this.metrics = {
      image: this.createInitialMetrics(),
      thumbnail: this.createInitialMetrics(),
      preview: this.createInitialMetrics()
    };
  }

  public static getInstance(): ImageMonitoring {
    if (!this.instance) {
      this.instance = new ImageMonitoring();
    }
    return this.instance;
  }

  private createInitialMetrics(): ImageMetrics {
    return {
      totalRequests: 0,
      successfulRequests: 0,
      failedRequests: 0,
      notFoundErrors: 0,
      serverErrors: 0,
      averageResponseTime: 0,
      totalResponseTime: 0,
      requestCount: 0
    };
  }

  public middleware(type: 'image' | 'thumbnail' | 'preview') {
    return (req: Request, res: Response, next: NextFunction) => {
      const startTime = process.hrtime();

      // Increment total requests
      this.metrics[type].totalRequests++;

      // Capture response metrics
      res.on('finish', () => {
        const [seconds, nanoseconds] = process.hrtime(startTime);
        const responseTime = seconds * 1000 + nanoseconds / 1000000;

        // Update timing metrics
        this.metrics[type].totalResponseTime += responseTime;
        this.metrics[type].requestCount++;
        this.metrics[type].averageResponseTime = 
          this.metrics[type].totalResponseTime / this.metrics[type].requestCount;

        // Update status metrics
        if (res.statusCode >= 500) {
          this.metrics[type].serverErrors++;
          this.metrics[type].failedRequests++;
        } else if (res.statusCode === 404) {
          this.metrics[type].notFoundErrors++;
          this.metrics[type].failedRequests++;
        } else if (res.statusCode >= 400) {
          this.metrics[type].failedRequests++;
        } else {
          this.metrics[type].successfulRequests++;
        }
      });

      next();
    };
  }

  public getMetrics() {
    return this.metrics;
  }

  public resetMetrics() {
    Object.keys(this.metrics).forEach(key => {
      this.metrics[key as keyof typeof this.metrics] = this.createInitialMetrics();
    });
  }
}

export const imageMonitoring = ImageMonitoring.getInstance();

// Health check endpoint middleware
export function healthCheck(_req: Request, res: Response) {
  const metrics = imageMonitoring.getMetrics();
  const totalErrors = Object.values(metrics).reduce(
    (sum, m) => sum + m.serverErrors,
    0
  );
  
  const health = {
    status: totalErrors > 100 ? 'degraded' : 'healthy',
    metrics,
    timestamp: new Date().toISOString()
  };

  res.json(health);
}
