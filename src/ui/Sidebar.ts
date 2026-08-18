import { ElectronService } from '../services/electron.service';
import { i18n } from './i18n';

export class Sidebar {
  private container: HTMLDivElement;
  private isLogged: boolean = false;
  private isAutoStart: boolean = false;
  private onAuthChange?: (isLogged: boolean) => void;

  constructor(
    _onAddTunnel: () => void,
    onAuthChange?: (isLogged: boolean) => void
  ) {
    this.onAuthChange = onAuthChange;
    this.container = document.createElement('div');
    this.container.className = 'sidebar';
  }

  public async render(): Promise<HTMLElement> {
    this.isLogged = await ElectronService.checkLogin();
    this.isAutoStart = await ElectronService.getAutoStart();

    this.container.innerHTML = `
      <div class="sidebar-header">
        <h1 class="sidebar-title">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"></path>
            <path d="M12 12v9"></path>
            <path d="m8 17 4 4 4-4"></path>
          </svg>
          ${i18n.t('sidebar.title')}
        </h1>
      </div>

      <div class="auth-status">
        <div class="auth-header">
          <div class="status-dot ${this.isLogged ? 'connected' : ''}"></div>
          Cloudflare: ${this.isLogged ? i18n.t('sidebar.connected') : i18n.t('sidebar.disconnected')}
        </div>
        ${this.isLogged 
          ? `<button class="btn btn-secondary w-full text-sm" id="btn-logout">${i18n.t('sidebar.signout')}</button>`
          : `<button class="btn btn-primary w-full text-sm" id="btn-login">${i18n.t('sidebar.login')}</button>`
        }
      </div>

      <div style="flex:1"></div>

      <div class="settings-section" style="padding: 1rem 0; border-top: 1px solid rgba(255,255,255,0.05); margin-top: auto; margin-bottom: 1rem;">
        <label style="display: flex; align-items: center; justify-content: space-between; cursor: pointer; font-size: 0.875rem; color: var(--text-main);">
          <span>${i18n.t('sidebar.autostart')}</span>
          <input type="checkbox" id="toggle-autostart" ${this.isAutoStart ? 'checked' : ''} style="accent-color: var(--accent-color); cursor: pointer; width: 16px; height: 16px;">
        </label>
      </div>

      <div class="language-selector" style="display: flex; gap: 0.75rem; justify-content: center;">
        <button class="lang-btn ${i18n.language === 'en' ? 'active' : ''}" data-lang="en" title="English" style="background: none; border: none; cursor: pointer; padding: 0; opacity: ${i18n.language === 'en' ? '1' : '0.4'}; transition: opacity 0.2s;">
          <img src="https://flagcdn.com/w40/us.png" width="24" alt="English" style="border-radius: 4px; border: 1px solid rgba(255,255,255,0.1);">
        </button>
        <button class="lang-btn ${i18n.language === 'pt' ? 'active' : ''}" data-lang="pt" title="Português" style="background: none; border: none; cursor: pointer; padding: 0; opacity: ${i18n.language === 'pt' ? '1' : '0.4'}; transition: opacity 0.2s;">
          <img src="https://flagcdn.com/w40/br.png" width="24" alt="Português" style="border-radius: 4px; border: 1px solid rgba(255,255,255,0.1);">
        </button>
        <button class="lang-btn ${i18n.language === 'es' ? 'active' : ''}" data-lang="es" title="Español" style="background: none; border: none; cursor: pointer; padding: 0; opacity: ${i18n.language === 'es' ? '1' : '0.4'}; transition: opacity 0.2s;">
          <img src="https://flagcdn.com/w40/es.png" width="24" alt="Español" style="border-radius: 4px; border: 1px solid rgba(255,255,255,0.1);">
        </button>
      </div>
      
      <div style="text-align: center; margin-top: 1rem; font-size: 0.75rem; color: var(--text-muted);">
        ${i18n.t('sidebar.developedBy')} <span id="dev-link" style="color: var(--accent-color); font-weight: 500; cursor: pointer; text-decoration: underline;">pedroaraldidev</span> <span style="opacity: 0.75; margin-left: 0.25rem; font-weight: 500;">v${typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.5'}</span>
      </div>
    `;

    this.attachEvents();
    return this.container;
  }

  private attachEvents() {
    const btnLogin = this.container.querySelector('#btn-login');
    if (btnLogin) {
      btnLogin.addEventListener('click', async () => {
        btnLogin.textContent = i18n.t('sidebar.opening');
        await ElectronService.loginCloudflare();
        await this.render();
        if (this.onAuthChange) this.onAuthChange(true);
      });
    }

    const btnLogout = this.container.querySelector('#btn-logout');
    if (btnLogout) {
      btnLogout.addEventListener('click', async () => {
        btnLogout.textContent = i18n.t('sidebar.signingout');
        await ElectronService.logoutCloudflare();
        await this.render();
        if (this.onAuthChange) this.onAuthChange(false);
      });
    }

    const langBtns = this.container.querySelectorAll('.lang-btn');
    langBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const lang = btn.getAttribute('data-lang') as 'en' | 'pt' | 'es';
        i18n.setLanguage(lang);
        // The render will be triggered globally by Layout listening to i18n
      });
    });

    const devLink = this.container.querySelector('#dev-link');
    if (devLink) {
      devLink.addEventListener('click', () => {
        ElectronService.openExternal('https://www.linkedin.com/in/pedroaraldidev/');
      });
    }

    const toggleAutostart = this.container.querySelector('#toggle-autostart') as HTMLInputElement;
    if (toggleAutostart) {
      toggleAutostart.addEventListener('change', async (e) => {
        const target = e.target as HTMLInputElement;
        await ElectronService.setAutoStart(target.checked);
        this.isAutoStart = target.checked;
      });
    }
  }
}
