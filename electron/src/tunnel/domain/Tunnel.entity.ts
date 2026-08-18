export type TunnelStatus = 'starting' | 'connected' | 'disconnected' | 'error';

export interface TunnelConfig {
  id: string;
  port: number;
  subdomain?: string;
  domain?: string;
}

export class Tunnel {
  public readonly subdomain: string;

  constructor(
    public readonly id: string,
    public readonly port: number,
    subdomain: string | undefined,
    public readonly domain: string | undefined,
    public status: TunnelStatus = 'disconnected',
    public url: string | null = null
  ) {
    if (!subdomain && domain && domain.trim() !== '') {
      const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
      this.subdomain = Array.from({length: 4}, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    } else {
      this.subdomain = subdomain || '';
    }
  }

  public get isCustomDomain(): boolean {
    return !!this.domain && this.domain.trim() !== '';
  }

  public get tunnelName(): string {
    return `cloudtunnel-${this.id}`;
  }

  public get finalHostname(): string {
    if (!this.isCustomDomain) return '';
    return `${this.subdomain}.${this.domain}`;
  }
}
