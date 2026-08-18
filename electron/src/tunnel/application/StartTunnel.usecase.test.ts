import { describe, it, expect, vi } from 'vitest';
import { StartTunnelUseCase } from './StartTunnel.usecase';
import { ITunnelService } from '../domain/ITunnelService';
import { Tunnel } from '../domain/Tunnel.entity';

describe('StartTunnelUseCase', () => {
  it('should start a quick tunnel correctly', async () => {
    const mockTunnelService: ITunnelService = {
      createTunnel: vi.fn(),
      routeDns: vi.fn(),
      runTunnel: vi.fn().mockImplementation(async (tunnel, onLog, onClose) => {
        setTimeout(() => onLog('https://random123.trycloudflare.com'), 10);
      }),
      stopTunnel: vi.fn()
    };

    const useCase = new StartTunnelUseCase(mockTunnelService);
    const tunnel = new Tunnel('1', 3000, undefined, undefined);
    
    const result = await useCase.execute(tunnel);
    
    expect(mockTunnelService.createTunnel).not.toHaveBeenCalled();
    expect(mockTunnelService.routeDns).not.toHaveBeenCalled();
    expect(mockTunnelService.runTunnel).toHaveBeenCalled();
    expect(result.success).toBe(true);
    expect(result.url).toBe('https://random123.trycloudflare.com');
    expect(tunnel.status).toBe('connected');
    expect(tunnel.url).toBe('random123.trycloudflare.com');
  });

  it('should start a custom tunnel correctly', async () => {
    const mockTunnelService: ITunnelService = {
      createTunnel: vi.fn().mockResolvedValue(undefined),
      routeDns: vi.fn().mockResolvedValue(undefined),
      runTunnel: vi.fn().mockImplementation(async (tunnel, onLog, onClose) => {
        setTimeout(() => onLog('Registered tunnel connection'), 10);
      }),
      stopTunnel: vi.fn()
    };

    const useCase = new StartTunnelUseCase(mockTunnelService);
    const tunnel = new Tunnel('2', 3000, 'api', 'example.com');
    
    const result = await useCase.execute(tunnel);
    
    expect(mockTunnelService.createTunnel).toHaveBeenCalledWith(tunnel);
    expect(mockTunnelService.routeDns).toHaveBeenCalledWith(tunnel);
    expect(mockTunnelService.runTunnel).toHaveBeenCalled();
    expect(result.success).toBe(true);
    expect(result.url).toBe('https://api.example.com');
  });

  it('should block execution if domain is in protected list', async () => {
    const originalEnv = process.env.PROTECTED_DOMAINS;
    process.env.PROTECTED_DOMAINS = 'app.protecteddomain.com';

    const mockTunnelService: ITunnelService = {
      createTunnel: vi.fn(),
      routeDns: vi.fn(),
      runTunnel: vi.fn(),
      stopTunnel: vi.fn()
    };

    const useCase = new StartTunnelUseCase(mockTunnelService);
    const tunnel = new Tunnel('3', 3000, 'app', 'protecteddomain.com');
    
    const result = await useCase.execute(tunnel);
    
    expect(result.success).toBe(false);
    expect(result.error).toContain('protegido');
    expect(mockTunnelService.createTunnel).not.toHaveBeenCalled();

    process.env.PROTECTED_DOMAINS = originalEnv;
  });

  it('should allow overriding protected domains via process.env.PROTECTED_DOMAINS', async () => {
    const originalEnv = process.env.PROTECTED_DOMAINS;
    process.env.PROTECTED_DOMAINS = 'custom.protected.com, secret.example.com';

    const mockTunnelService: ITunnelService = {
      createTunnel: vi.fn().mockResolvedValue(undefined),
      routeDns: vi.fn().mockResolvedValue(undefined),
      runTunnel: vi.fn().mockImplementation(async (tunnel, onLog) => {
        setTimeout(() => onLog('Registered tunnel connection'), 10);
      }),
      stopTunnel: vi.fn()
    };

    const useCase = new StartTunnelUseCase(mockTunnelService);
    
    const protectedTunnel = new Tunnel('4', 3000, 'custom', 'protected.com');
    const allowedTunnel = new Tunnel('5', 3000, 'app', 'alloweddomain.com');

    const resultProtected = await useCase.execute(protectedTunnel);
    expect(resultProtected.success).toBe(false);

    const resultAllowed = await useCase.execute(allowedTunnel);
    expect(resultAllowed.success).toBe(true);

    process.env.PROTECTED_DOMAINS = originalEnv;
  });
});
