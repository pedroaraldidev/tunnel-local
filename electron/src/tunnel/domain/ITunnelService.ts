import { Tunnel } from './Tunnel.entity';

export interface TunnelResult {
  success: boolean;
  url?: string;
  error?: string;
}

export interface ITunnelService {
  createTunnel(tunnel: Tunnel): Promise<void>;
  routeDns(tunnel: Tunnel): Promise<void>;
  runTunnel(tunnel: Tunnel, onLog: (log: string) => void, onClose: (code: number | null) => void): Promise<void>;
  stopTunnel(tunnelId: string): Promise<void>;
}
