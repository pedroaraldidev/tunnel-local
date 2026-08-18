export interface CloudflareDomain {
  id: string;
  name: string;
}

export interface IAuthService {
  checkLogin(): Promise<boolean>;
  login(): Promise<void>;
  logout(): Promise<void>;
  getDomains(): Promise<CloudflareDomain[]>;
  deleteDnsRoute(hostname: string): Promise<boolean>;
}
