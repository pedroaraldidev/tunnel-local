import { ipcMain } from 'electron';
import { Tunnel, TunnelConfig } from '../domain/Tunnel.entity';
import { StartTunnelUseCase } from '../application/StartTunnel.usecase';
import { StopTunnelUseCase } from '../application/StopTunnel.usecase';

export class TunnelIpcController {
  private activeTunnels = new Map<string, Tunnel>();

  constructor(
    private startTunnelUseCase: StartTunnelUseCase,
    private stopTunnelUseCase: StopTunnelUseCase
  ) {}

  public registerHandlers() {
    ipcMain.handle('start-tunnel', async (event, config: TunnelConfig) => {
      if (this.activeTunnels.has(config.id)) {
        await this.stopTunnelUseCase.execute(this.activeTunnels.get(config.id)!);
      }

      const tunnel = new Tunnel(config.id, config.port, config.subdomain, config.domain);
      this.activeTunnels.set(tunnel.id, tunnel);

      return await this.startTunnelUseCase.execute(tunnel);
    });

    ipcMain.handle('stop-tunnel', async (event, id: string) => {
      const tunnel = this.activeTunnels.get(id);
      if (tunnel) {
        await this.stopTunnelUseCase.execute(tunnel);
        this.activeTunnels.delete(id);
      }
      return { success: true };
    });
  }
}
