import { IAuthService } from '../domain/IAuthService';
import { CloudflaredCliAdapter } from '../../tunnel/infrastructure/Cloudflared.adapter';

export class LoginUseCase {
  constructor(
    private authService: IAuthService,
    private cliAdapter: CloudflaredCliAdapter
  ) {}

  public async execute(): Promise<boolean> {
    await this.authService.login();
    
    return new Promise((resolve) => {
      this.cliAdapter.spawnLoginProcess(() => {
        resolve(true);
      });
    });
  }
}
