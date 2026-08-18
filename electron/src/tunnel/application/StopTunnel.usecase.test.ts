import { describe, it, expect, vi } from 'vitest';
import { StopTunnelUseCase } from './StopTunnel.usecase';
import { ITunnelService } from '../domain/ITunnelService';
import { IAuthService } from '../../auth/domain/IAuthService';
import { Tunnel } from '../domain/Tunnel.entity';

describe('StopTunnelUseCase', () => {
  it('should stop tunnel and delete DNS if custom domain', async () => {
    const mockTunnelService: ITunnelService = {
      createTunnel: vi.fn(),
      routeDns: vi.fn(),
      runTunnel: vi.fn(),
      stopTunnel: vi.fn().mockResolvedValue(undefined)
    };

    const mockAuthService: IAuthService = {
      checkLogin: vi.fn(),
      login: vi.fn(),
      logout: vi.fn(),
      getDomains: vi.fn(),
      deleteDnsRoute: vi.fn().mockResolvedValue(true)
    };

    const useCase = new StopTunnelUseCase(mockTunnelService, mockAuthService);
    const tunnel = new Tunnel('2', 3000, 'api', 'example.com', 'connected', 'api.example.com');
    
    await useCase.execute(tunnel);
    
    expect(mockTunnelService.stopTunnel).toHaveBeenCalledWith('2');
    expect(mockAuthService.deleteDnsRoute).toHaveBeenCalledWith('api.example.com');
    expect(tunnel.status).toBe('disconnected');
  });

  it('should only stop tunnel if quick tunnel', async () => {
    const mockTunnelService: ITunnelService = {
      createTunnel: vi.fn(),
      routeDns: vi.fn(),
      runTunnel: vi.fn(),
      stopTunnel: vi.fn().mockResolvedValue(undefined)
    };

    const mockAuthService: IAuthService = {
      checkLogin: vi.fn(),
      login: vi.fn(),
      logout: vi.fn(),
      getDomains: vi.fn(),
      deleteDnsRoute: vi.fn()
    };

    const useCase = new StopTunnelUseCase(mockTunnelService, mockAuthService);
    const tunnel = new Tunnel('1', 3000, undefined, undefined, 'connected', 'random123.trycloudflare.com');
    
    await useCase.execute(tunnel);
    
    expect(mockTunnelService.stopTunnel).toHaveBeenCalledWith('1');
    expect(mockAuthService.deleteDnsRoute).not.toHaveBeenCalled();
    expect(tunnel.status).toBe('disconnected');
  });
});
