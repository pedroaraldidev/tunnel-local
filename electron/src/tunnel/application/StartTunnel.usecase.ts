import { Tunnel } from '../domain/Tunnel.entity';
import { ITunnelService, TunnelResult } from '../domain/ITunnelService';
import * as dns from 'dns';

const DEFAULT_PROTECTED_DOMAINS: string[] = [];

export function getProtectedDomains(): string[] {
  const envDomains = process.env.PROTECTED_DOMAINS || process.env.VITE_PROTECTED_DOMAINS;
  if (envDomains) {
    return envDomains
      .split(',')
      .map(d => d.trim().toLowerCase())
      .filter(Boolean);
  }
  return DEFAULT_PROTECTED_DOMAINS;
}

export class StartTunnelUseCase {
  constructor(private tunnelService: ITunnelService) {}

  public async execute(tunnel: Tunnel): Promise<TunnelResult> {
    try {
      if (tunnel.isCustomDomain) {
        const protectedDomains = getProtectedDomains();
        
        if (protectedDomains.includes(tunnel.finalHostname.toLowerCase())) {
           return { success: false, error: `Segurança: O domínio ${tunnel.finalHostname} é protegido e não pode ser usado no túnel.` };
        }

        await this.tunnelService.createTunnel(tunnel);
        await this.tunnelService.routeDns(tunnel);
      }

      return new Promise<TunnelResult>((resolve) => {
        let isConnected = false;
        let url = tunnel.finalHostname;

        const onLog = (log: string) => {
          if (!tunnel.isCustomDomain && log.includes('https://') && log.includes('trycloudflare.com')) {
            const match = log.match(/https:\/\/[a-zA-Z0-9-.]+\.trycloudflare\.com/);
            if (match) {
              url = match[0].replace('https://', '');
              isConnected = true;
              tunnel.status = 'connected';
              tunnel.url = url;
              resolve({ success: true, url: `https://${url}` });
            }
          } else if (tunnel.isCustomDomain && (log.includes('Registered tunnel connection') || log.includes('Connection'))) {
            if (!isConnected) {
              isConnected = true;
              tunnel.status = 'connected';
              tunnel.url = url;
              resolve({ success: true, url: `https://${url}` });
            }
          }
        };

        const onClose = (code: number | null) => {
          tunnel.status = 'disconnected';
        };

        this.tunnelService.runTunnel(tunnel, onLog, onClose).catch(err => {
          resolve({ success: false, error: err.message });
        });

        setTimeout(() => {
          if (!isConnected) {
            if (tunnel.isCustomDomain) {
              tunnel.status = 'starting';
              tunnel.url = url;
              resolve({ success: true, url: `https://${url} (Pending Connection)` });
            } else {
              tunnel.status = 'error';
              resolve({ success: false, error: 'Tunnel started but URL parsing timed out.' });
            }
          }
        }, 7000);
      });
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  }
}
