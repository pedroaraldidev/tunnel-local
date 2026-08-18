import { i18n } from './i18n';

export class Modal {
  static show(title: string, message: string) {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    
    const modal = document.createElement('div');
    modal.className = 'modal-content glass-card';
    
    modal.innerHTML = `
      <div class="modal-header">
        <h3 class="modal-title">${title}</h3>
      </div>
      <div class="modal-body">
        <p>${message}</p>
      </div>
      <div class="modal-footer">
        <button class="btn btn-primary" id="modal-ok-btn" style="min-width: 80px;">${i18n.t('modal.ok')}</button>
      </div>
    `;

    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    // Trigger reflow for animation
    void overlay.offsetWidth;
    overlay.classList.add('visible');

    const close = () => {
      overlay.classList.remove('visible');
      setTimeout(() => overlay.remove(), 300);
    };

    const btn = modal.querySelector('#modal-ok-btn') as HTMLButtonElement;
    btn.addEventListener('click', close);
  }
}
