export interface IRedisAdapterConfig {
  host: string;
  port: number;
  password?: string;
  keyPrefix?: string;
  clusterMode?: boolean;
}

export interface IRedisAdapter {
  isAvailable(): boolean;
  createAdapterInstance(): any;
  publishInterNodeEvent(channel: string, payload: any): Promise<void>;
  subscribeInterNodeEvents(channel: string, callback: (payload: any) => void): Promise<void>;
}
