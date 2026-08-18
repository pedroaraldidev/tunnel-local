import { ipcMain } from 'electron';
import { LoginUseCase } from '../application/Login.usecase';
import { LogoutUseCase } from '../application/Logout.usecase';
import { IAuthService } from '../domain/IAuthService';

export class AuthIpcController {
  constructor(
    private loginUseCase: LoginUseCase,
    private logoutUseCase: LogoutUseCase,
    private authService: IAuthService
  ) {}

  public registerHandlers() {
    ipcMain.handle('login-cloudflare', async () => {
      await this.loginUseCase.execute();
      return { success: true };
    });

    ipcMain.handle('logout-cloudflare', async () => {
      await this.logoutUseCase.execute();
      return { success: true };
    });

    ipcMain.handle('check-login', async () => {
      return await this.authService.checkLogin();
    });

    ipcMain.handle('get-domains', async () => {
      try {
        const domains = await this.authService.getDomains();
        return { success: true, domains };
      } catch (e: any) {
        return { success: false, error: e.message };
      }
    });

    ipcMain.handle('delete-dns-route', async (event, hostname: string) => {
      try {
        await this.authService.deleteDnsRoute(hostname);
        return { success: true };
      } catch (e: any) {
        return { success: false, error: e.message };
      }
    });
  }
}
