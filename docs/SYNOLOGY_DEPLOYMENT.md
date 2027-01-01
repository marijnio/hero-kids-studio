# Deploying Hero Kids Studio on Synology NAS (Container Manager)

This guide walks through running **Hero Kids Studio** in Synology **Container Manager** and exposing it securely to the internet.

> **Important:** Before making the app reachable from the internet, always set a strong `STUDIO_PASSWORD` in your `.env` file so all pages, API endpoints, and uploaded artwork require authentication.

---

## 1. Prerequisites

- A Synology NAS running **DSM 7.2+** with **Container Manager** installed from Package Center.
- Either:
  - A domain managed in **Cloudflare** (recommended — **Option A**, no router port forwarding required), **or**
  - A **Synology DDNS** hostname (or custom domain) with ports `80`/`443` forwarded to your NAS (**Option B**).

---

## 2. Prepare the Folder & Image on Your NAS

The Docker image is automatically built for both `linux/amd64` and `linux/arm64` by **GitHub Actions** (`.github/workflows/docker-publish.yml`) and published to GitHub Container Registry:

```text
ghcr.io/marijnio/hero-kids-studio:latest
```

1. Push this repository to GitHub and wait for the **Build and Publish Docker Image** workflow under the **Actions** tab to finish.
2. **Package visibility:**
   - **Easiest (Public image):** On GitHub, open the repository → **Packages** → `hero-kids-studio` → **Package settings** → **Change visibility** → **Public**. (No login required on your Synology NAS. Only the compiled app image is public, never your `./campaign` data or `.env` secrets.)
   - **Keep private:** Create a GitHub Personal Access Token (classic) with `read:packages` scope, then log in once on your Synology NAS (via SSH: `docker login ghcr.io -u marijnio`, or add `ghcr.io` under **Container Manager → Registry → Settings → Add**).
3. Open **File Station** on your Synology NAS and create `/volume1/docker/hero-kids-studio`.
4. Copy only **`compose.yaml`** and **`.env.docker.example`** into `/volume1/docker/hero-kids-studio` (no source code needed on the NAS!).
5. **If you already have local campaign data:** copy your existing `./campaign/` folder to:
   ```text
   /volume1/docker/hero-kids-studio/campaign
   ```
   - **Upgrading from a single-campaign `./campaign/`:** Hero Kids Studio automatically and losslessly migrates your existing flat files (`config.yaml`, `entities/`, `maps/`, `rules/`, `sessions/`, `assets/`) into `./campaign/worlds/<slug>/`, sets it as your default world, and adds the turnkey *Kelder Vol Ratten* tutorial world and *Zandbak (Sandbox)* alongside it. No changes to your Compose volume mount are required!
   - **Fresh empty folder:** Hero Kids Studio automatically seeds the turnkey *Kelder Vol Ratten* tutorial world and *Zandbak (Sandbox)* on first launch—even if Synology adds `@eaDir` or `.DS_Store` metadata files.

---

## 3. Configure `.env`

1. In `/volume1/docker/hero-kids-studio`, copy `.env.docker.example` to `.env`.
2. Edit `.env` and fill in:
   - `STUDIO_PASSWORD` — choose a strong passphrase for internet access.
   - `STUDIO_AUTH_SECRET` — optional random string (e.g. from `openssl rand -hex 32`).
   - `PUID` / `PGID` — the Synology user/group IDs that should own files in `./campaign`. To check yours, SSH into the NAS and run `id`. (Typical DSM defaults are `PUID=1026` and `PGID=100`.)
   - `STUDIO_PORT` — defaults to `3099` (change if port `3099` is already in use on your NAS).
   - Optional AI keys (`OPENAI_API_KEY` or `GEMINI_API_KEY`).

> **Note:** `AUTH_COOKIE_SECURE=auto` automatically marks login cookies `Secure` when accessed over HTTPS (via Cloudflare Tunnel or DSM Reverse Proxy) while still allowing plain HTTP testing on your local LAN (e.g. `http://nas-ip:3099`).

---

## 4. Create the Project in Container Manager

1. Open **Container Manager** in DSM.
2. Go to **Project** → **Create**.
3. Fill in:
   - **Project name:** `hero-kids-studio`
   - **Path:** `/volume1/docker/hero-kids-studio`
   - **Source:** Choose **Use existing docker-compose.yml** (Container Manager automatically detects `compose.yaml`).
4. Click **Next** through Web Station settings (no Web Station portal needed).
5. Click **Done** to pull `ghcr.io/marijnio/hero-kids-studio:latest` and start the container.
6. Verify locally by opening `http://<NAS-IP>:3099` (or your chosen `STUDIO_PORT`). You should see the login screen when `STUDIO_PASSWORD` is set.

The health endpoint is available at `http://<NAS-IP>:3099/api/health` (always unauthenticated for Docker healthchecks).

---

## 5. Expose to the Internet

### Option A: Cloudflare Tunnel (Recommended)

No router port forwarding, no exposed NAS IP, automatic HTTPS, and works even behind CGNAT.

1. In the **Cloudflare Zero Trust** dashboard, go to **Networks → Tunnels → Create a tunnel**.
2. Choose **Cloudflared**, name it (e.g. `hero-kids-studio`), and copy the **tunnel token**.
3. Under **Public Hostname**, add:
   - **Subdomain / Domain:** e.g. `herokids.yourdomain.com`
   - **Service Type:** `HTTP`
   - **URL:** `hero-kids-studio:3000` *(uses the Docker service name on the shared Compose network)*
4. On your NAS, edit `/volume1/docker/hero-kids-studio/.env`:
   ```env
   COMPOSE_PROFILES=tunnel
   CLOUDFLARE_TUNNEL_TOKEN=<your-token-here>
   ```
5. In **Container Manager → Project → hero-kids-studio → Action → Build / Restart**.
   The `hero-kids-cloudflared` container will start alongside `hero-kids-studio` and connect securely to Cloudflare.
6. *(Optional extra lock)* Add a **Cloudflare Access** policy in front of the hostname (e.g. email OTP) for a second layer of authentication.

### Option B: Synology Reverse Proxy + DDNS + Let's Encrypt

1. **DDNS:** DSM **Control Panel → External Access → DDNS → Add** (e.g. `myname.synology.me`).
2. **Router Port Forwarding:** Forward TCP ports `80` (for Let's Encrypt renewal) and `443` (HTTPS) to your Synology NAS LAN IP. **Do not** forward port `3099`.
3. **Reverse Proxy:** DSM **Control Panel → Login Portal → Advanced → Reverse Proxy → Create**:
   - **Source:** Protocol `HTTPS`, Hostname `herokids.myname.synology.me`, Port `443`, enable **HSTS**.
   - **Destination:** Protocol `HTTP`, Hostname `localhost`, Port `3099` *(or your `STUDIO_PORT`)*.
   - **Custom Header tab:** Click **Create → WebSocket** (optional, harmless and helpful if needed in future).
4. **TLS Certificate:** DSM **Control Panel → Security → Certificate → Add → Add a new certificate → Get a certificate from Let's Encrypt** for `herokids.myname.synology.me`.
   Then click **Settings** and assign that certificate to your reverse proxy rule.

---

## 6. Optional: Building Locally from Source (Instead of GHCR)

If you prefer not to pull from GitHub Container Registry, copy the full repository (plus `compose.build.yaml`) and run:

```bash
docker compose -f compose.yaml -f compose.build.yaml up -d --build
```

To cross-build on an Apple Silicon Mac for an Intel/AMD64 Synology NAS and import manually:

```bash
docker buildx build --platform linux/amd64 -t ghcr.io/marijnio/hero-kids-studio:latest --load .
docker save ghcr.io/marijnio/hero-kids-studio:latest | gzip > hero-kids-studio.tar.gz
```

Upload `hero-kids-studio.tar.gz` to your NAS and import it in **Container Manager → Image → Action → Import → Add from file**.

---

## 7. Backups & Updates

- **Backup:** Include `/volume1/docker/hero-kids-studio/campaign` in your **Hyper Backup** task. Every Markdown doc, YAML map, config file, and uploaded image lives inside that folder.
- **Update:** Push changes to `main` (or push a version tag like `v1.0.0`) and wait for the GitHub Actions workflow to finish. Then in **Container Manager**:
  1. Go to **Registry** or **Project → hero-kids-studio → Action → Stop**.
  2. Pull the latest `ghcr.io/marijnio/hero-kids-studio:latest` image (via **Image** or SSH: `cd /volume1/docker/hero-kids-studio && sudo docker compose pull && sudo docker compose up -d`).
  3. Your `./campaign` folder and `.env` are untouched during updates.
  *(Tip: You can also pin a specific version tag such as `STUDIO_IMAGE=ghcr.io/marijnio/hero-kids-studio:v1.0.0` in `.env`.)*

---

## 8. Troubleshooting

- **Login loop over HTTP on LAN:** If `AUTH_COOKIE_SECURE=true` is forced while accessing via `http://`, browsers refuse to send the cookie. Set `AUTH_COOKIE_SECURE=auto` (recommended) or `false` for plain-HTTP LAN testing.
- **Permission denied writing to `/data/campaign`:** Verify `PUID` and `PGID` in `.env` match your NAS user (`id` over SSH), and restart the container so `docker-entrypoint.sh` updates ownership.
- **502 Bad Gateway behind Synology Reverse Proxy:** Check that `hero-kids-studio` is healthy in Container Manager and that the Reverse Proxy destination port matches `STUDIO_PORT` in `.env`.
- **Change password / log out everyone:** Update `STUDIO_PASSWORD` (and/or `STUDIO_AUTH_SECRET`) in `.env` and restart the container. Existing cookies immediately become invalid.
- **Large image uploads failing:** Synology's Nginx default body size is usually large enough for the app's 10 MB upload limit, while Cloudflare Free plan caps request bodies at 100 MB.
