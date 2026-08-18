import { Sidebar } from './Sidebar';
import { TunnelCard } from './TunnelCard';
import { i18n } from './i18n';
import { ElectronService } from '../services/electron.service';
import type { DomainInfo } from '../services/electron.service';

export class AppLayout {
  private container: HTMLDivElement;
  private sidebar: Sidebar;
  private tunnelsContainer: HTMLDivElement;
  private tunnelCards = new Map<string, TunnelCard>();
  private domains: DomainInfo[] = [];

  constructor() {
    this.container = document.createElement('div');
    this.container.id = 'app-layout';
    this.container.style.display = 'flex';
    this.container.style.width = '100vw';
    this.container.style.height = '100vh';

    this.sidebar = new Sidebar(
      () => this.addNewTunnel(),
      (isLogged) => {
        this.updateAuthStatus(isLogged);
        if (isLogged) this.loadDomains();
      }
    );
    
    const mainContent = document.createElement('div');
    mainContent.className = 'main-content';
    mainContent.style.position = 'relative';

    mainContent.innerHTML = `
      <div class="topbar">
        <h2 id="topbar-title">${i18n.t('layout.activeTunnels')}</h2>
        <div style="display: flex; gap: 0.5rem;">
          <button class="btn btn-secondary" id="btn-start-all">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
            <span id="btn-start-all-text">${i18n.t('layout.startAll')}</span>
          </button>
          <button class="btn btn-primary" id="btn-add-tunnel">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            <span id="btn-add-text">${i18n.t('layout.newTunnel')}</span>
          </button>
        </div>
      </div>
      <div id="auth-overlay" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: rgba(15,23,42,0.8); display: none; align-items: center; justify-content: center; z-index: 100; backdrop-filter: blur(4px); flex-direction: column; gap: 1rem;">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color: var(--text-muted);"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
        <h3 id="auth-overlay-text" style="color: var(--text-main); font-weight: 500;">${i18n.t('layout.authRequired')}</h3>
      </div>
    `;

    this.tunnelsContainer = document.createElement('div');
    this.tunnelsContainer.className = 'tunnels-container';
    
    mainContent.appendChild(this.tunnelsContainer);

    this.container.appendChild(mainContent);

    // Event listener for add button
    const btnAdd = mainContent.querySelector('#btn-add-tunnel');
    if (btnAdd) {
      btnAdd.addEventListener('click', () => this.addNewTunnel());
    }

    const btnStartAll = mainContent.querySelector('#btn-start-all') as HTMLButtonElement;
    if (btnStartAll) {
      btnStartAll.addEventListener('click', async () => {
        const anyRunning = Array.from(this.tunnelCards.values()).some(card => card.running);
        
        btnStartAll.disabled = true;
        const textSpan = btnStartAll.querySelector('#btn-start-all-text');
        if (textSpan) {
          textSpan.textContent = anyRunning ? i18n.t('layout.stoppingAll') : i18n.t('layout.startingAll');
        }

        const promises: Promise<void>[] = [];
        this.tunnelCards.forEach(card => {
          if (anyRunning) {
            promises.push(card.stopIfConnected());
          } else {
            promises.push(card.startIfNotConnected());
          }
        });
        await Promise.all(promises);
        
        btnStartAll.disabled = false;
        this.updateStartAllButton();
      });
    }

    i18n.onChange(() => {
      const title = mainContent.querySelector('#topbar-title');
      if (title) title.textContent = i18n.t('layout.activeTunnels');
      const btnText = mainContent.querySelector('#btn-add-text');
      if (btnText) btnText.textContent = i18n.t('layout.newTunnel');
      const btnStartText = mainContent.querySelector('#btn-start-all-text');
      if (btnStartText) {
        const anyRunning = Array.from(this.tunnelCards.values()).some(card => card.running);
        btnStartText.textContent = anyRunning ? i18n.t('layout.stopAll') : i18n.t('layout.startAll');
      }
      
      const authText = mainContent.querySelector('#auth-overlay-text');
      if (authText) authText.textContent = i18n.t('layout.authRequired');
      
      // Also trigger re-render of sidebar and cards
      this.sidebar.render();
      this.tunnelCards.forEach(card => card.renderTexts());
    });
  }

  public async render(root: HTMLElement) {
    const sidebarEl = await this.sidebar.render();
    this.container.insertBefore(sidebarEl, this.container.firstChild);

    root.innerHTML = '';
    root.appendChild(this.container);

    await this.loadDomains();
    
    const isLogged = await ElectronService.checkLogin();
    this.updateAuthStatus(isLogged);
    
    // Restore saved tunnels or auto-create first if empty
    if (this.tunnelCards.size === 0) {
      const savedIds = JSON.parse(localStorage.getItem('tunnel-ids') || '[]');
      if (savedIds && savedIds.length > 0) {
        savedIds.forEach((id: string) => this.addTunnelById(id));
      } else {
        this.addNewTunnel();
      }
    }
  }

  private async loadDomains() {
    try {
      const res = await ElectronService.getDomains();
      if (res && res.success && res.domains) {
        this.domains = res.domains;
        // Broadcast domains to all existing cards
        this.tunnelCards.forEach(card => card.setDomains(this.domains));
      }
    } catch (e) {
      console.error('Failed to load domains', e);
    }
  }

  private saveTunnels() {
    const ids = Array.from(this.tunnelCards.keys());
    localStorage.setItem('tunnel-ids', JSON.stringify(ids));
  }

  private addNewTunnel() {
    const id = Date.now().toString() + Math.floor(Math.random() * 1000);
    this.addTunnelById(id);
    this.saveTunnels();
  }

  private addTunnelById(id: string) {
    const card = new TunnelCard(id, (deletedId) => {
      this.tunnelCards.delete(deletedId);
      this.saveTunnels();
      this.updateStartAllButton();
    }, this.domains);
    
    card.onStatusChange = () => this.updateStartAllButton();
    
    this.tunnelCards.set(id, card);
    this.tunnelsContainer.appendChild(card.render());
    this.updateStartAllButton();
  }

  private updateStartAllButton() {
    const btnStartAll = this.container.querySelector('#btn-start-all') as HTMLButtonElement;
    if (!btnStartAll || btnStartAll.disabled) return;
    
    const anyRunning = Array.from(this.tunnelCards.values()).some(card => card.running);
    
    if (anyRunning) {
      btnStartAll.className = 'btn btn-danger';
      btnStartAll.innerHTML = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect></svg>
        <span id="btn-start-all-text">${i18n.t('layout.stopAll')}</span>
      `;
    } else {
      btnStartAll.className = 'btn btn-secondary';
      btnStartAll.innerHTML = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
        <span id="btn-start-all-text">${i18n.t('layout.startAll')}</span>
      `;
    }
  }

  public updateAuthStatus(isLogged: boolean) {
    const overlay = this.container.querySelector('#auth-overlay') as HTMLDivElement;
    if (overlay) {
      overlay.style.display = isLogged ? 'none' : 'flex';
    }
  }
}
