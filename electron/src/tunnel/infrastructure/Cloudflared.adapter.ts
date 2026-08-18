import { ITunnelService } from '../domain/ITunnelService';
import { Tunnel } from '../domain/Tunnel.entity';
import { spawn, ChildProcess } from 'child_process';
import { app } from 'electron';
import * as path from 'path';

export class CloudflaredCliAdapter implements ITunnelService {
  private activeProcesses = new Map<string, ChildProcess>();

  private get isDev(): boolean {
    return !app.isPackaged;
  }

  private get cloudflaredPath(): string {
    return this.isDev 
      ? (process.platform === 'win32' ? 'npx.cmd' : 'npx')
      : path.join(process.resourcesPath, 'app.asar.unpacked', 'node_modules', 'cloudflared', 'bin', process.platform === 'win32' ? 'cloudflared.exe' : 'cloudflared');
  }

  private get spawnOpts(): any {
    return this.isDev ? { shell: true } : {};
  }

  private getCfArgs(args: string[]): string[] {
    return this.isDev ? ['cloudflared', ...args] : args;
  }

  private runCommand(args: string[]): Promise<string> {
    return new Promise((resolve, reject) => {
      const proc = spawn(this.cloudflaredPath, this.getCfArgs(args), this.spawnOpts);
      let output = '';
      proc.stdout?.on('data', data => output += data.toString());
      proc.stderr?.on('data', data => output += data.toString());
      proc.on('close', code => {
        if (code === 0) resolve(output);
        else reject(new Error(`Command failed: ${output}`));
      });
      proc.on('error', err => reject(err));
    });
  }

  public async createTunnel(tunnel: Tunnel): Promise<void> {
    try {
      await this.runCommand(['tunnel', 'create', tunnel.tunnelName]);
    } catch (e) {
      // Ignora caso o túnel já exista
    }
  }

  public async routeDns(tunnel: Tunnel): Promise<void> {
    await this.runCommand(['tunnel', 'route', 'dns', '-f', tunnel.tunnelName, tunnel.finalHostname]);
  }

  public async runTunnel(tunnel: Tunnel, onLog: (log: string) => void, onClose: (code: number | null) => void): Promise<void> {
    let args: string[];
    
    if (tunnel.isCustomDomain) {
      args = ['tunnel', 'run', '--url', `http://localhost:${tunnel.port}`, '--http-host-header', 'localhost', tunnel.tunnelName];
    } else {
      args = ['tunnel', '--url', `http://localhost:${tunnel.port}`, '--http-host-header', 'localhost'];
    }

    const proc = spawn(this.cloudflaredPath, this.getCfArgs(args), this.spawnOpts);
    this.activeProcesses.set(tunnel.id, proc);

    proc.stdout?.on('data', data => onLog(data.toString()));
    proc.stderr?.on('data', data => onLog(data.toString()));

    proc.on('close', code => {
      this.activeProcesses.delete(tunnel.id);
      onClose(code);
    });
  }

  public async stopTunnel(tunnelId: string): Promise<void> {
    const proc = this.activeProcesses.get(tunnelId);
    if (proc) {
      if (process.platform === 'win32' && proc.pid) {
        spawn('taskkill', ['/pid', proc.pid.toString(), '/f', '/t']);
      } else {
        proc.kill();
      }
      this.activeProcesses.delete(tunnelId);
    }
  }

  public spawnLoginProcess(onClose: () => void): void {
    const proc = spawn(this.cloudflaredPath, this.getCfArgs(['tunnel', 'login']), this.spawnOpts);
    proc.on('close', onClose);
  }
}
