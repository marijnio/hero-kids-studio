# Hero Kids Campagnestudio

A local-first Markdown, map, and print studio for **Hero Kids** campaigns (Dutch ruleset), built with Next.js 16.

- **Multi-World Studio**: Supports multiple independent worlds (campaigns, resettable sandboxes, and a turnkey Dutch *Kelder Vol Ratten* tutorial world) stored under `./campaign/worlds/<slug>/` with a studio registry at `./campaign/studio.yaml`. Existing flat `./campaign/` folders are automatically and losslessly migrated on first startup.
- Includes full world cloning, cross-world entity/map copying (with artwork & child battlemaps), optional AI writing & illustration support via OpenAI or Google Gemini (works completely offline without API keys), Dutch rules reference, interactive map pinboard, recap parser, and print-ready cards & standees.
- Docker-ready with optional passphrase authentication (`STUDIO_PASSWORD`) for self-hosting behind a reverse proxy or Cloudflare Tunnel.

## Local Development

```bash
cp .env.local.example .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Tests & Build

```bash
npm test
npm run lint
npm run build
```

## Hosting on a Synology NAS (Internet Access)

GitHub Actions automatically tests and publishes multi-arch Docker images (`linux/amd64`, `linux/arm64`) to `ghcr.io/marijnio/hero-kids-studio:latest` on every push to `main` and version tag (`v*.*.*`).

See the step-by-step guide in [docs/SYNOLOGY_DEPLOYMENT.md](docs/SYNOLOGY_DEPLOYMENT.md) to deploy with **Synology Container Manager**, configure persistent storage and `STUDIO_PASSWORD`, and expose the studio via **Cloudflare Tunnel** or **Synology Reverse Proxy + Let's Encrypt**.
