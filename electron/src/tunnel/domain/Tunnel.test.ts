import { describe, it, expect } from 'vitest';
import { Tunnel } from './Tunnel.entity';

describe('Tunnel Domain Entity', () => {
  it('should create a quick tunnel correctly', () => {
    const tunnel = new Tunnel('123', 3000, undefined, undefined);
    expect(tunnel.isCustomDomain).toBe(false);
    expect(tunnel.finalHostname).toBe('');
    expect(tunnel.tunnelName).toBe('cloudtunnel-123');
  });

  it('should create a custom domain tunnel correctly', () => {
    const tunnel = new Tunnel('456', 4000, 'api', 'example.com');
    expect(tunnel.isCustomDomain).toBe(true);
    expect(tunnel.finalHostname).toBe('api.example.com');
  });

  it('should fallback to random letters if subdomain is empty but domain is custom', () => {
    const tunnel = new Tunnel('789', 5000, '', 'example.com');
    expect(tunnel.isCustomDomain).toBe(true);
    expect(tunnel.finalHostname).toMatch(/^[a-z0-9]{4}\.example\.com$/);
  });
});
