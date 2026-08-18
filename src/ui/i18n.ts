type Language = 'en' | 'pt' | 'es';

const dictionaries: Record<Language, Record<string, string>> = {
  en: {
    'sidebar.title': 'CloudTunnel',
    'sidebar.connected': 'Connected',
    'sidebar.disconnected': 'Disconnected',
    'sidebar.signout': 'Sign Out',
    'sidebar.login': 'Login with Cloudflare',
    'sidebar.opening': 'Opening browser...',
    'sidebar.signingout': 'Signing out...',
    'sidebar.developedBy': 'Developed by',
    'sidebar.autostart': 'Start with Windows',
    'layout.activeTunnels': 'Active Tunnels',
    'layout.newTunnel': 'New Tunnel',
    'layout.startAll': 'Start All',
    'layout.startingAll': 'Starting all...',
    'layout.stopAll': 'Stop All',
    'layout.stoppingAll': 'Stopping all...',
    'layout.authRequired': 'Please login with Cloudflare to continue',
    'tunnel.title': 'Tunnel',
    'tunnel.offline': 'Offline',
    'tunnel.localPort': 'Local Port',
    'tunnel.portPlaceholder': 'e.g. 3000 (Required)',
    'tunnel.customDomain': 'Custom Domain (Optional)',
    'tunnel.noCustomDomain': '-- Quick Tunnel (No custom domain) --',
    'tunnel.subdomain': 'Subdomain',
    'tunnel.subdomainPlaceholder': 'Leave empty for random prefix',
    'tunnel.subdomainHint': '* If left empty or if the chosen name is already taken, a random prefix will be generated automatically.',
    'tunnel.copy': 'Copy',
    'tunnel.copied': 'Copied!',
    'tunnel.open': 'Open',
    'tunnel.start': 'Start Tunnel',
    'tunnel.starting': 'Starting...',
    'tunnel.stop': 'Stop Tunnel',
    'tunnel.stopping': 'Stopping...',
    'tunnel.connected': 'Connected',
    'tunnel.error': 'Error',
    'tunnel.retry': 'Retry Start',
    'tunnel.invalidPortTitle': 'Invalid Port',
    'tunnel.invalidPortDesc': 'Please enter a valid port number.',
    'tunnel.startErrorTitle': 'Error',
    'tunnel.startErrorDesc': 'Failed to start tunnel: ',
    'modal.ok': 'OK'
  },
  pt: {
    'sidebar.title': 'CloudTunnel',
    'sidebar.connected': 'Conectado',
    'sidebar.disconnected': 'Desconectado',
    'sidebar.signout': 'Sair',
    'sidebar.login': 'Entrar com Cloudflare',
    'sidebar.opening': 'Abrindo navegador...',
    'sidebar.signingout': 'Saindo...',
    'sidebar.developedBy': 'Desenvolvido por',
    'sidebar.autostart': 'Iniciar com o Windows',
    'layout.activeTunnels': 'Túneis Ativos',
    'layout.newTunnel': 'Novo Túnel',
    'layout.startAll': 'Iniciar Todos',
    'layout.startingAll': 'Iniciando todos...',
    'layout.stopAll': 'Parar Todos',
    'layout.stoppingAll': 'Parando todos...',
    'layout.authRequired': 'Por favor, faça login na Cloudflare para continuar',
    'tunnel.title': 'Túnel',
    'tunnel.offline': 'Desconectado',
    'tunnel.localPort': 'Porta Local',
    'tunnel.portPlaceholder': 'ex. 3000 (Obrigatório)',
    'tunnel.customDomain': 'Domínio Personalizado (Opcional)',
    'tunnel.noCustomDomain': '-- Túnel Rápido (Sem domínio) --',
    'tunnel.subdomain': 'Subdomínio',
    'tunnel.subdomainPlaceholder': 'Deixe em branco para aleatório',
    'tunnel.subdomainHint': '* Se deixar em branco ou o nome já existir, um prefixo aleatório será gerado.',
    'tunnel.copy': 'Copiar',
    'tunnel.copied': 'Copiado!',
    'tunnel.open': 'Abrir',
    'tunnel.start': 'Iniciar Túnel',
    'tunnel.starting': 'Iniciando...',
    'tunnel.stop': 'Parar Túnel',
    'tunnel.stopping': 'Parando...',
    'tunnel.connected': 'Conectado',
    'tunnel.error': 'Erro',
    'tunnel.retry': 'Tentar Novamente',
    'tunnel.invalidPortTitle': 'Porta Inválida',
    'tunnel.invalidPortDesc': 'Por favor, insira um número de porta válido.',
    'tunnel.startErrorTitle': 'Erro',
    'tunnel.startErrorDesc': 'Falha ao iniciar o túnel: ',
    'modal.ok': 'OK'
  },
  es: {
    'sidebar.title': 'CloudTunnel',
    'sidebar.connected': 'Conectado',
    'sidebar.disconnected': 'Desconectado',
    'sidebar.signout': 'Salir',
    'sidebar.login': 'Entrar con Cloudflare',
    'sidebar.opening': 'Abriendo navegador...',
    'sidebar.signingout': 'Saliendo...',
    'sidebar.developedBy': 'Desarrollado por',
    'sidebar.autostart': 'Iniciar con Windows',
    'layout.activeTunnels': 'Túneles Activos',
    'layout.newTunnel': 'Nuevo Túnel',
    'layout.startAll': 'Iniciar Todos',
    'layout.startingAll': 'Iniciando todos...',
    'layout.stopAll': 'Detener Todos',
    'layout.stoppingAll': 'Deteniendo todos...',
    'layout.authRequired': 'Por favor, inicie sesión en Cloudflare para continuar',
    'tunnel.title': 'Túnel',
    'tunnel.offline': 'Desconectado',
    'tunnel.localPort': 'Puerto Local',
    'tunnel.portPlaceholder': 'ej. 3000 (Obligatorio)',
    'tunnel.customDomain': 'Dominio Personalizado (Opcional)',
    'tunnel.noCustomDomain': '-- Túnel Rápido (Sin dominio) --',
    'tunnel.subdomain': 'Subdominio',
    'tunnel.subdomainPlaceholder': 'Dejar en blanco para aleatorio',
    'tunnel.subdomainHint': '* Si se deja en blanco o el nombre ya existe, se generará un prefijo aleatorio.',
    'tunnel.copy': 'Copiar',
    'tunnel.copied': '¡Copiado!',
    'tunnel.open': 'Abrir',
    'tunnel.start': 'Iniciar Túnel',
    'tunnel.starting': 'Iniciando...',
    'tunnel.stop': 'Detener Túnel',
    'tunnel.stopping': 'Deteniendo...',
    'tunnel.connected': 'Conectado',
    'tunnel.error': 'Error',
    'tunnel.retry': 'Reintentar',
    'tunnel.invalidPortTitle': 'Puerto Inválido',
    'tunnel.invalidPortDesc': 'Por favor, introduzca un número de puerto válido.',
    'tunnel.startErrorTitle': 'Error',
    'tunnel.startErrorDesc': 'Error al iniciar el túnel: ',
    'modal.ok': 'OK'
  }
};

type Listener = () => void;

class I18nService {
  private currentLang: Language = 'en';
  private listeners: Listener[] = [];

  constructor() {
    const saved = localStorage.getItem('i18n-lang') as Language;
    if (saved && dictionaries[saved]) {
      this.currentLang = saved;
    }
  }

  get language(): Language {
    return this.currentLang;
  }

  setLanguage(lang: Language) {
    if (dictionaries[lang]) {
      this.currentLang = lang;
      localStorage.setItem('i18n-lang', lang);
      this.notifyListeners();
    }
  }

  t(key: string): string {
    const dict = dictionaries[this.currentLang];
    return dict[key] || key;
  }

  onChange(listener: Listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach(l => l());
  }
}

export const i18n = new I18nService();
