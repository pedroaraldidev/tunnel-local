import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  getDomains: () => ipcRenderer.invoke('get-domains'),
  loginCloudflare: () => ipcRenderer.invoke('login-cloudflare'),
  logoutCloudflare: () => ipcRenderer.invoke('logout-cloudflare'),
  checkLogin: () => ipcRenderer.invoke('check-login'),
  startTunnel: (options: any) => ipcRenderer.invoke('start-tunnel', options),
  stopTunnel: (id: string) => ipcRenderer.invoke('stop-tunnel', id),
  deleteDnsRoute: (hostname: string) => ipcRenderer.invoke('delete-dns-route', hostname),
  onTunnelStatus: (callback: (value: any) => void) => ipcRenderer.on('tunnel-status', (_event, value) => callback(value)),
  openExternal: (url: string) => ipcRenderer.invoke('open-external', url),
  getAutoStart: () => ipcRenderer.invoke('get-autostart'),
  setAutoStart: (enable: boolean) => ipcRenderer.invoke('set-autostart', enable)
});
