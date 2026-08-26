import os from 'os';

export interface SystemResourceMetrics {
  cpuLoad: number[];
  freeMemoryBytes: number;
  totalMemoryBytes: number;
  memoryUsagePercentage: number;
  processMemoryUsage: NodeJS.MemoryUsage;
  uptimeSeconds: number;
}

export class MetricsUtil {
  public static getResourceMetrics(): SystemResourceMetrics {
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const usedMem = totalMem - freeMem;
    const memoryUsagePercentage = (usedMem / totalMem) * 100;

    return {
      cpuLoad: os.loadavg(),
      freeMemoryBytes: freeMem,
      totalMemoryBytes: totalMem,
      memoryUsagePercentage: Math.round(memoryUsagePercentage * 100) / 100,
      processMemoryUsage: process.memoryUsage(),
      uptimeSeconds: Math.floor(process.uptime()),
    };
  }
}
