# 🚀 CloudTunnel (tunnel-local)

> An open-source, modern cross-platform Electron application for exposing local web servers to the internet securely via **Cloudflare Tunnels** (`cloudflared`).

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0%2B-blue)
![Electron](https://img.shields.io/badge/Electron-42.5-brightgreen)
![Vite](https://img.shields.io/badge/Vite-8.0-violet)

---

## ✨ Features

- ⚡ **Instant Public URLs**: Instantly expose `localhost` ports to public HTTPS URLs powered by Cloudflare Quick Tunnels.
- 🔐 **Cloudflare Account Integration**: Connect your Cloudflare account for named tunnels and custom domains.
- 📌 **System Tray Integration**: Runs quietly in the background with convenient system tray controls.
- 🚀 **Auto-Start on Boot**: Option to automatically start CloudTunnel when your system boots up.
- 🎨 **Modern Dark UI**: Sleek, responsive desktop user interface built with Vite and TailwindCSS.

---

> [!WARNING]
> **⚠️ Caution with Custom Domains & Existing DNS Records**
> When configuring custom domains or subdomains through Cloudflare authentication, **be careful not to use subdomains or hostnames that are already in use by active websites or production services**. 
> 
> Directing a Cloudflare Tunnel to an existing hostname will overwrite or route DNS records for that domain in your Cloudflare account. 
> 
> *Tip: You can protect critical domains by listing them in your `.env` file (`PROTECTED_DOMAINS=sub1.domain.com,sub2.domain.com`).*

---

## 🛠️ Tech Stack

- **Desktop Framework**: [Electron](https://electronjs.org/)
- **Frontend UI**: HTML5, TypeScript, [Vite](https://vitejs.dev/), [Tailwind CSS](https://tailwindcss.com/)
- **Tunnel Core**: [`cloudflared`](https://github.com/cloudflare/cloudflared)
- **Bundler**: `esbuild` & `electron-builder`

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [npm](https://www.npmjs.com/) or [pnpm](https://pnpm.io/)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/pedroaraldidev/tunnel-local.git
   cd tunnel-local
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

### Running in Development Mode

To start the Vite dev server along with Electron:

```bash
npm run start
```

Or run dev scripts separately:

```bash
npm run dev              # Starts Vite dev server on http://localhost:4000
npm run electron:start   # Starts Electron desktop app
```

---

## 📦 Building Executables

To build the production installer/executable (NSIS installer for Windows):

```bash
npm run build:exe
```

Output binaries will be placed in the `release/` directory.

---

## 🧪 Testing

To run unit tests with Vitest:

```bash
npm run test
```

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!  
Feel free to check [issues page](https://github.com/pedroaraldidev/tunnel-local/issues) or submit a Pull Request.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git checkout -b feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.
