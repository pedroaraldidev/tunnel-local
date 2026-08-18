import { ElectronService } from '../services/electron.service';
import type { DomainInfo } from '../services/electron.service';
import { Modal } from './Modal';
import { i18n } from './i18n';

export class TunnelCard {
  public readonly id: string;
  private onDelete: (id: string) => void;
  private container: HTMLDivElement;
  private isConnected = false;
  private availableDomains: DomainInfo[] = [];
  public onStatusChange?: () => void;
  public currentOperation: Promise<void> | null = null;

  public get running(): boolean {
    return this.isConnected;
  }

  constructor(
    id: string,
    onDelete: (id: string) => void,
    domains: DomainInfo[]
  ) {
    this.id = id;
    this.onDelete = onDelete;
    this.container = document.createElement('div');
    this.container.className = 'glass-card';
    this.container.id = `tunnel-${this.id}`;
    this.availableDomains = domains;
  }

  public render(): HTMLElement {
    const savedDomain = localStorage.getItem(`tunnel-domain-${this.id}`) || '';
    const domainOptions = this.availableDomains
      .map(d => `<option value="${d.name}" ${d.name === savedDomain ? 'selected' : ''}>${d.name}</option>`)
      .join('');

    const defaultTitle = i18n.t('tunnel.title');
    const savedTitle = localStorage.getItem(`tunnel-title-${this.id}`) || defaultTitle;

    const savedPort = localStorage.getItem(`tunnel-port-${this.id}`) || '';
    const savedSub = localStorage.getItem(`tunnel-sub-${this.id}`) || '';
    const subGroupDisplay = savedDomain ? 'flex' : 'none';

    this.container.innerHTML = `
      <div class="card-header">
        <div class="card-title" style="flex: 1;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-muted"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>
          <input type="text" id="title-${this.id}" value="${savedTitle}" style="background: transparent; border: 1px solid transparent; color: inherit; font-family: inherit; font-size: inherit; font-weight: inherit; outline: none; width: 100%; border-radius: 4px; padding: 2px 4px; transition: border 0.2s; text-overflow: ellipsis;" onfocus="this.style.border='1px solid var(--border-subtle)'" onblur="this.style.border='1px solid transparent'">
        </div>
        <div class="flex-row">
          <span class="badge" id="status-${this.id}">${this.isConnected ? i18n.t('tunnel.connected') : i18n.t('tunnel.offline')}</span>
          <button class="btn btn-danger text-sm" id="btn-delete-${this.id}" style="padding: 0.25rem 0.5rem">
             <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
          </button>
        </div>
      </div>
      
      <div class="input-group">
        <label>${i18n.t('tunnel.localPort')}</label>
        <input type="number" id="port-${this.id}" value="${savedPort}" placeholder="${i18n.t('tunnel.portPlaceholder')}">
      </div>

      <div class="input-group mt-2">
        <label>${i18n.t('tunnel.customDomain')}</label>
        <select id="domain-${this.id}">
          <option value="">${i18n.t('tunnel.noCustomDomain')}</option>
          ${domainOptions}
        </select>
      </div>

      <div class="input-group mt-2" id="subdomain-group-${this.id}" style="display: ${subGroupDisplay}; flex-direction: column;">
        <label>${i18n.t('tunnel.subdomain')}</label>
        <input type="text" id="subdomain-${this.id}" value="${savedSub}" placeholder="${i18n.t('tunnel.subdomainPlaceholder')}">
        <span class="text-muted" style="font-size: 0.7rem; margin-top: 4px;">
          ${i18n.t('tunnel.subdomainHint')}
        </span>
      </div>

      <div class="url-container" id="url-container-${this.id}" style="display: none; flex-direction: column; gap: 0.75rem; background: var(--bg-panel); padding: 0.75rem; border-radius: 0.5rem; margin-top: 1rem; width: 100%; max-width: 100%; overflow: hidden;">
        <span class="url-text" id="url-text-${this.id}" style="word-break: break-all; overflow-wrap: break-word; text-align: center; font-weight: 500; color: var(--accent-color); width: 100%; display: block;"></span>
        <div style="display: flex; gap: 0.5rem; justify-content: center; width: 100%;">
          <button class="btn btn-secondary text-sm" id="copy-btn-${this.id}" title="Copy URL" style="flex: 1; justify-content: center; padding: 0.35rem 0.6rem;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-right: 4px;"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"></rect><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path></svg>
            ${i18n.t('tunnel.copy')}
          </button>
          <button class="btn btn-primary text-sm" id="open-btn-${this.id}" title="Open URL" style="flex: 1; justify-content: center; padding: 0.35rem 0.6rem;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-right: 4px;"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
            ${i18n.t('tunnel.open')}
          </button>
        </div>
      </div>

      <button class="btn ${this.isConnected ? 'btn-secondary' : 'btn-primary'} mt-4" id="btn-toggle-${this.id}">
        ${this.isConnected ? i18n.t('tunnel.stop') : i18n.t('tunnel.start')}
      </button>
    `;

    this.attachEvents();
    return this.container;
  }

  private attachEvents() {
    const domainSelect = this.container.querySelector(`#domain-${this.id}`) as HTMLSelectElement;
    const subGroup = this.container.querySelector(`#subdomain-group-${this.id}`) as HTMLDivElement;
    const btnToggle = this.container.querySelector(`#btn-toggle-${this.id}`) as HTMLButtonElement;
    const btnDelete = this.container.querySelector(`#btn-delete-${this.id}`) as HTMLButtonElement;
    const statusBadge = this.container.querySelector(`#status-${this.id}`) as HTMLSpanElement;
    const urlContainer = this.container.querySelector(`#url-container-${this.id}`) as HTMLDivElement;
    const urlText = this.container.querySelector(`#url-text-${this.id}`) as HTMLSpanElement;
    const copyBtn = this.container.querySelector(`#copy-btn-${this.id}`) as HTMLButtonElement;
    const openBtn = this.container.querySelector(`#open-btn-${this.id}`) as HTMLButtonElement;

    const portInput = this.container.querySelector(`#port-${this.id}`) as HTMLInputElement;
    const subInput = this.container.querySelector(`#subdomain-${this.id}`) as HTMLInputElement;

    domainSelect.addEventListener('change', () => {
      localStorage.setItem(`tunnel-domain-${this.id}`, domainSelect.value);
      if (domainSelect.value !== '') {
        subGroup.style.display = 'flex';
      } else {
        subGroup.style.display = 'none';
      }
    });

    portInput.addEventListener('input', () => {
      localStorage.setItem(`tunnel-port-${this.id}`, portInput.value);
    });

    subInput.addEventListener('input', () => {
      localStorage.setItem(`tunnel-sub-${this.id}`, subInput.value);
    });

    btnDelete.addEventListener('click', () => {
      if (this.isConnected) ElectronService.stopTunnel(this.id);
      this.container.remove();
      this.onDelete(this.id);
    });

    const titleInput = this.container.querySelector(`#title-${this.id}`) as HTMLInputElement;
    if (titleInput) {
      titleInput.addEventListener('input', () => {
        localStorage.setItem(`tunnel-title-${this.id}`, titleInput.value);
      });
    }

    copyBtn.addEventListener('click', () => {
      navigator.clipboard.writeText(urlText.textContent || '');
      const originalHtml = copyBtn.innerHTML;
      copyBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#34d399" stroke-width="2" style="margin-right: 4px;"><polyline points="20 6 9 17 4 12"></polyline></svg> ${i18n.t('tunnel.copied')}`;
      setTimeout(() => copyBtn.innerHTML = originalHtml, 2000);
    });

    openBtn.addEventListener('click', () => {
      if (urlText.textContent) {
        ElectronService.openExternal(urlText.textContent);
      }
    });

    btnToggle.addEventListener('click', async () => {
      const doToggle = async () => {
        if (this.isConnected) {
          btnToggle.disabled = true;
          btnToggle.textContent = i18n.t('tunnel.stopping');
          await ElectronService.stopTunnel(this.id);
          
          this.isConnected = false;
          if (this.onStatusChange) this.onStatusChange();

          btnToggle.disabled = false;
          btnToggle.textContent = i18n.t('tunnel.start');
          btnToggle.className = 'btn btn-primary mt-4 w-full';
          
          statusBadge.textContent = i18n.t('tunnel.offline');
          statusBadge.className = 'badge';
          
          urlContainer.style.display = 'none';
          
          portInput.disabled = false;
          domainSelect.disabled = false;
          subInput.disabled = false;
        } else {
          const port = parseInt(portInput.value);
          if (!port) {
            Modal.show(i18n.t('tunnel.invalidPortTitle'), i18n.t('tunnel.invalidPortDesc'));
            return;
          }

          btnToggle.disabled = true;
          btnToggle.textContent = i18n.t('tunnel.starting');
          statusBadge.textContent = i18n.t('tunnel.starting');
          statusBadge.className = 'badge starting';

          const result = await ElectronService.startTunnel({
            id: this.id,
            port,
            domain: domainSelect.value || undefined,
            subdomain: subInput.value || undefined
          });

          btnToggle.disabled = false;

          if (result.success) {
            this.isConnected = true;
            if (this.onStatusChange) this.onStatusChange();
            
            btnToggle.textContent = i18n.t('tunnel.stop');
            btnToggle.className = 'btn btn-secondary mt-4 w-full';
            
            statusBadge.textContent = i18n.t('tunnel.connected');
            statusBadge.className = 'badge connected';
            
            urlText.textContent = result.url || '';
            urlContainer.style.display = 'flex';

            portInput.disabled = true;
            domainSelect.disabled = true;
            subInput.disabled = true;
          } else {
            statusBadge.textContent = i18n.t('tunnel.error');
            statusBadge.className = 'badge error';
            btnToggle.textContent = i18n.t('tunnel.retry');
            Modal.show(i18n.t('tunnel.startErrorTitle'), i18n.t('tunnel.startErrorDesc') + result.error);
          }
        }
      };
      this.currentOperation = doToggle();
      await this.currentOperation;
      this.currentOperation = null;
    });
  }

  public renderTexts() {
    // Save inputs
    const titleInput = this.container.querySelector(`#title-${this.id}`) as HTMLInputElement;
    const portInput = this.container.querySelector(`#port-${this.id}`) as HTMLInputElement;
    const subInput = this.container.querySelector(`#subdomain-${this.id}`) as HTMLInputElement;
    const domainSelect = this.container.querySelector(`#domain-${this.id}`) as HTMLSelectElement;
    
    const titleVal = titleInput ? titleInput.value : '';
    const portVal = portInput ? portInput.value : '';
    const subVal = subInput ? subInput.value : '';
    const domainVal = domainSelect ? domainSelect.value : '';
    
    // Re-render
    this.render();
    
    // Restore inputs and visibility state
    const newTitleInput = this.container.querySelector(`#title-${this.id}`) as HTMLInputElement;
    const newPortInput = this.container.querySelector(`#port-${this.id}`) as HTMLInputElement;
    const newSubInput = this.container.querySelector(`#subdomain-${this.id}`) as HTMLInputElement;
    const newDomainSelect = this.container.querySelector(`#domain-${this.id}`) as HTMLSelectElement;
    const subGroup = this.container.querySelector(`#subdomain-group-${this.id}`) as HTMLDivElement;
    
    if (newTitleInput && titleVal) {
      newTitleInput.value = titleVal;
    }
    if (newPortInput) {
      newPortInput.value = portVal;
      newPortInput.disabled = this.isConnected;
    }
    if (newSubInput) {
      newSubInput.value = subVal;
      newSubInput.disabled = this.isConnected;
    }
    if (newDomainSelect) {
      newDomainSelect.value = domainVal;
      newDomainSelect.disabled = this.isConnected;
      if (domainVal) subGroup.style.display = 'flex';
    }
    
    // Restore UI connection state
    if (this.isConnected) {
      const urlContainer = this.container.querySelector(`#url-container-${this.id}`) as HTMLDivElement;
      if (urlContainer) urlContainer.style.display = 'flex';
    }
  }

  public async startIfNotConnected() {
    if (!this.isConnected) {
      const btnToggle = this.container.querySelector(`#btn-toggle-${this.id}`) as HTMLButtonElement;
      if (btnToggle && !btnToggle.disabled) {
        btnToggle.click();
        if (this.currentOperation) await this.currentOperation;
      }
    }
  }

  public async stopIfConnected() {
    if (this.isConnected) {
      const btnToggle = this.container.querySelector(`#btn-toggle-${this.id}`) as HTMLButtonElement;
      if (btnToggle && !btnToggle.disabled) {
        btnToggle.click();
        if (this.currentOperation) await this.currentOperation;
      }
    }
  }

  public setDomains(domains: DomainInfo[]) {
    this.availableDomains = domains;
    const domainSelect = this.container.querySelector(`#domain-${this.id}`) as HTMLSelectElement;
    if (domainSelect && !this.isConnected) {
      const savedDomain = localStorage.getItem(`tunnel-domain-${this.id}`) || '';
      const targetVal = savedDomain || domainSelect.value;
      
      domainSelect.innerHTML = `<option value="">${i18n.t('tunnel.noCustomDomain')}</option>` + 
        domains.map(d => `<option value="${d.name}">${d.name}</option>`).join('');
      
      domainSelect.value = targetVal;
      
      const subGroup = this.container.querySelector(`#subdomain-group-${this.id}`) as HTMLDivElement;
      if (subGroup) {
        subGroup.style.display = targetVal !== '' ? 'flex' : 'none';
      }
    }
  }

  public updateStatus(_status: any) {
    // Implement if needed for live background updates
  }
}
