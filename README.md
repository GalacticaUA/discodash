# HookStudio

HookStudio is a lightweight desktop application for creating, editing, saving, and sending Discord webhook messages.

## Foundation status

This repository currently contains the **project foundation only** (Tauri 2 + React + TypeScript + Vite + Tailwind CSS v4). Core product features (webhook management, editor, preview, sending) are not implemented yet.

## Tech stack

- Tauri 2 (desktop shell)
- Rust (backend commands/storage/security foundation)
- React 19 + TypeScript (frontend)
- Vite 8 (frontend tooling)
- Tailwind CSS v4
- Lucide React (icons)

## Local data storage (planned/initialized foundation)

The Rust backend initializes JSON files in the OS app-data directory (via Tauri Path API):

- `settings.json`
- `messages.json`
- `webhooks.json`
- `templates.json`

Notes:

- Webhook URLs are secrets and must **not** be stored as plaintext in JSON (OS credential storage will be used).
- User data is stored outside the installation directory.

## Development

### Prerequisites

- Node.js + npm
- Rust toolchain (stable) with Cargo
- Tauri system prerequisites for Windows: https://tauri.app/start/prerequisites/

### Install

```bash
npm install
```

### Frontend checks

```bash
npm run typecheck
npm run lint
npm run format:check
npm run test
npm run build
```

### Rust checks (from `src-tauri/`)

```bash
cargo fmt --check
cargo clippy --all-targets -- -D warnings
cargo test
```

### Run desktop app (requires Rust + Tauri prerequisites)

```bash
npm run tauri dev
```
