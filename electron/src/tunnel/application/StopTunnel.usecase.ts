import { ITunnelService } from '../domain/ITunnelService';
import { IAuthService } from '../../auth/domain/IAuthService';
import { Tunnel } from '../domain/Tunnel.entity';

export class StopTunnelUseCase {
  constructor(
    private tunnelService: ITunnelService,
    private authService: IAuthService
  ) {}

  public async execute(tunnel: Tunnel): Promise<void> {
    if (tunnel.status !== 'disconnected') {
      await this.tunnelService.stopTunnel(tunnel.id);
      
      if (tunnel.isCustomDomain && tunnel.url) {
        await this.authService.deleteDnsRoute(tunnel.url);
      }
      
      tunnel.status = 'disconnected';
    }
  }
}
