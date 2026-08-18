import { IAuthService, CloudflareDomain } from '../domain/IAuthService';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import * as https from 'https';

export class CloudflareApiAdapter implements IAuthService {
  private get certPath(): string {
    return path.join(os.homedir(), '.cloudflared', 'cert.pem');
  }

  public async checkLogin(): Promise<boolean> {
    return fs.existsSync(this.certPath);
  }

  public async login(): Promise<void> {
    if (fs.existsSync(this.certPath)) {
      try {
        fs.unlinkSync(this.certPath);
      } catch (e) {
        console.error('Failed to delete existing cert:', e);
      }
    }
  }

  public async logout(): Promise<void> {
    if (fs.existsSync(this.certPath)) {
      fs.unlinkSync(this.certPath);
    }
  }

  private requestApi(apiPath: string, method: string, token: string): Promise<any> {
    return new Promise((resolve) => {
      const options = {
        hostname: 'api.cloudflare.com',
        path: apiPath,
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      };
      const req = https.request(options, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          try { resolve(JSON.parse(data)); } catch(e) { resolve(null); }
        });
      });
      req.on('error', () => resolve(null));
      req.end();
    });
  }

  private *getTokens(): Generator<{ zoneID: string; apiToken: string }> {
    if (!fs.existsSync(this.certPath)) return;
    const pem = fs.readFileSync(this.certPath, 'utf8');
    const regex = /-----BEGIN ARGO TUNNEL TOKEN-----\n([\s\S]+?)\n-----END ARGO TUNNEL TOKEN-----/g;
    let match;
    while ((match = regex.exec(pem)) !== null) {
      const b64 = match[1].replace(/\n/g, '');
      const decoded = JSON.parse(Buffer.from(b64, 'base64').toString('utf8'));
      yield decoded;
    }
  }

  public async getDomains(): Promise<CloudflareDomain[]> {
    let allDomains: CloudflareDomain[] = [];
    for (const decoded of this.getTokens()) {
      const domains = await this.requestApi(`/client/v4/zones`, 'GET', decoded.apiToken);
      if (domains && domains.success) {
        allDomains = allDomains.concat(domains.result.map((z: any) => ({ id: z.id, name: z.name })));
      }
    }
    return allDomains;
  }

  public async deleteDnsRoute(hostname: string): Promise<boolean> {
    for (const decoded of this.getTokens()) {
      const records = await this.requestApi(`/client/v4/zones/${decoded.zoneID}/dns_records?name=${hostname}`, 'GET', decoded.apiToken);
      if (records && records.success && records.result.length > 0) {
        for (const record of records.result) {
          await this.requestApi(`/client/v4/zones/${decoded.zoneID}/dns_records/${record.id}`, 'DELETE', decoded.apiToken);
        }
        return true;
      }
    }
    return false;
  }
}
