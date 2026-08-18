import { IAuthService } from '../domain/IAuthService';

export class LogoutUseCase {
  constructor(private authService: IAuthService) {}

  public async execute(): Promise<void> {
    await this.authService.logout();
  }
}
