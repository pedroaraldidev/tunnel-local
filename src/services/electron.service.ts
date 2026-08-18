export interface TunnelOptions {
  id: string;
  port: number;
  subdomain?: string;
  domain?: string;
}

export interface DomainInfo {
  id: string;
  name: string;
}

export const electronAPI = (window as any).electronAPI;

export class ElectronService {
  static async checkLogin(): Promise<boolean> {
    return await electronAPI.checkLogin();
  }

  static async loginCloudflare(): Promise<any> {
    return await electronAPI.loginCloudflare();
  }

  static async logoutCloudflare(): Promise<any> {
    return await electronAPI.logoutCloudflare();
  }

  static async getDomains(): Promise<{ success: boolean; domains?: DomainInfo[]; error?: string }> {
    return await electronAPI.getDomains();
  }

  static async startTunnel(options: TunnelOptions): Promise<{ success: boolean; url?: string; error?: string }> {
    return await electronAPI.startTunnel(options);
  }

  static async stopTunnel(id: string): Promise<any> {
    return await electronAPI.stopTunnel(id);
  }

  static onTunnelStatus(callback: (status: any) => void) {
    electronAPI.onTunnelStatus(callback);
  }

  static async openExternal(url: string): Promise<void> {
    return await electronAPI.openExternal(url);
  }

  static async getAutoStart(): Promise<boolean> {
    return await electronAPI.getAutoStart();
  }

  static async setAutoStart(enable: boolean): Promise<void> {
    return await electronAPI.setAutoStart(enable);
  }
}
