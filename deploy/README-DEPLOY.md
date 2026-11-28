# Ghid complet de Deployment — `bucovina-1910.geo-spatial.org` (`85.120.206.113`)

Acest ghid descrie pas cu pas punerea în producție a aplicației pe serverul `85.120.206.113`, în directorul `/storage/apps/bucovina-1910`, expusă local doar pe loopback la portul **`127.0.0.1:21910`** și servită public prin reverse-proxy Nginx la **https://bucovina-1910.geo-spatial.org**.

---

## Pasul 1 — DNS

În panoul DNS al domeniului `geo-spatial.org`, adaugă înregistrarea:

- **Tip**: `A`
- **Nume / Host**: `bucovina-1910`
- **Valoare / IP**: `85.120.206.113`
- **TTL**: `300` (sau Auto)

Verificare rapidă:
```bash
dig +short bucovina-1910.geo-spatial.org
# Trebuie să răspundă: 85.120.206.113
```

---

## Pasul 2 — Fă public pachetul Docker în GitHub (`ghcr.io`)

Fiind un proiect open-source, cel mai curat este ca imaginea construită de GitHub Actions să fie **Publică** (astfel serverul `85.120.206.113` poate rula `docker compose pull` fără niciun token care să expire vreodată):

1. Deschide pagina organizației sau a repo-ului: https://github.com/orgs/geospatialorg/packages (sau din dreapta paginii repo-ului, secțiunea **Packages** → `harta-bucovina-nistor-1910`).
2. Intră în **Package settings** (dreapta-jos).
3. La **Danger Zone → Change package visibility**, alege **Public** și confirmă.

*(De asemenea, verifică în `Repo → Settings → Actions → General → Workflow permissions` să fie selectat **Read and write permissions**).*

---

## Pasul 3 — Pregătirea serverului `85.120.206.113` (`/storage/apps/bucovina-1910` și cheia SSH)

Conectează-te prin SSH pe `85.120.206.113`:

### 3.1. Creează directorul aplicației (și fișierele inițiale)
Aplicația este 100% statică / cloud-native (nu are bază de date sau API keys secrete), deci în `.env` stă doar portul local (`21910`). De altfel, workflow-ul GitHub Actions scrie automat `.env` și `docker-compose.yml` la fiecare deploy, dar le poți crea de la început ca să testezi imediat:

```bash
sudo mkdir -p /storage/apps/bucovina-1910
sudo chown -R $USER:$USER /storage/apps/bucovina-1910
cd /storage/apps/bucovina-1910

cat > .env << 'EOF'
APP_PORT=21910
EOF

cat > docker-compose.yml << 'EOF'
services:
  bukovina-1910:
    image: ghcr.io/geospatialorg/harta-bucovina-nistor-1910:latest
    container_name: harta-bucovina-nistor-1910
    restart: unless-stopped
    env_file:
      - .env
    ports:
      - "127.0.0.1:${APP_PORT:-21910}:80"
EOF

# Test opțional imediat pe server:
docker compose pull && docker compose up -d
curl -I http://127.0.0.1:21910/
```

*(Notă: asigură-te că utilizatorul SSH pe care îl vei folosi din GitHub Actions poate rula `docker` fără `sudo`, adică este în grupul `docker`: `sudo usermod -aG docker $USER`).*

### 3.2. Generează o cheie SSH dedicată pentru GitHub Actions
Tot pe server (conectat cu utilizatorul de deploy, ex. `vasile` / `deploy`), generează o pereche de chei fără parolă:

```bash
ssh-keygen -t ed25519 -C "github-actions-bucovina-1910" -f ~/.ssh/gha_bucovina_1910 -N ""
cat ~/.ssh/gha_bucovina_1910.pub >> ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys

# Afișează cheia PRIVATĂ (copiaz-o integral, inclusiv liniile BEGIN și END, pentru GitHub Secrets!):
cat ~/.ssh/gha_bucovina_1910
```

---

## Pasul 4 — Configurare Nginx Reverse-Proxy + HTTPS (Let's Encrypt) pe `85.120.206.113`

Pe serverul `85.120.206.113`, creează fișierul `/etc/nginx/sites-available/bucovina-1910.geo-spatial.org` (identic cu `deploy/nginx-bucovina-1910.geo-spatial.org.conf` din repo — **atenție la blocul special pentru `.pmtiles` și `.parquet`**, care transmite anteturile `Range` și oprește `gzip`/`proxy_buffering` ca să nu strice cererile `HTTP 206 Partial Content`!):

```bash
sudo tee /etc/nginx/sites-available/bucovina-1910.geo-spatial.org > /dev/null << 'EOF'
server {
    listen 80;
    listen [::]:80;
    server_name bucovina-1910.geo-spatial.org;

    access_log /var/log/nginx/bucovina-1910.access.log;
    error_log  /var/log/nginx/bucovina-1910.error.log;

    # Esențial pentru PMTiles (.pmtiles) și GeoParquet (.parquet): păstrează cererile HTTP 206 Range!
    location ~* \.(pmtiles|parquet)$ {
        proxy_pass http://127.0.0.1:21910;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Range $http_range;
        proxy_set_header If-Range $http_if_range;
        proxy_buffering off;
        gzip off;
    }

    location / {
        proxy_pass http://127.0.0.1:21910;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 60s;
    }
}
EOF

sudo ln -sf /etc/nginx/sites-available/bucovina-1910.geo-spatial.org /etc/nginx/sites-enabled/bucovina-1910.geo-spatial.org
sudo nginx -t && sudo systemctl reload nginx

# Emitere automată certificat SSL Let's Encrypt + redirect HTTP -> HTTPS:
sudo certbot --nginx -d bucovina-1910.geo-spatial.org --redirect
```

---

## Pasul 5 — Variabilele și Secretele în GitHub Actions

Intră în **https://github.com/geospatialorg/harta-bucovina-nistor-1910/settings/secrets/actions** și setează:

### A. Tab-ul **Secrets** (`New repository secret`)

| Name | Valoare exactă |
| :--- | :--- |
| `DEPLOY_SSH_HOST` | `85.120.206.113` |
| `DEPLOY_SSH_PORT` | Portul SSH al serverului (ex. `22`, sau portul custom dacă ai schimbat portul SSH pe `85.120.206.113`) |
| `DEPLOY_SSH_USER` | Numele utilizatorului de pe `85.120.206.113` (cel în al cărui `authorized_keys` ai pus cheia și care are drept de `docker`) |
| `DEPLOY_SSH_KEY` | Conținutul complet al fișierului `~/.ssh/gha_bucovina_1910` (de la `-----BEGIN OPENSSH PRIVATE KEY-----` până la `-----END OPENSSH PRIVATE KEY-----` inclusiv) |

### B. Tab-ul **Variables** (`New repository variable`)

| Name | Valoare exactă | Observații |
| :--- | :--- | :--- |
| `ENABLE_SERVER_DEPLOY` | `true` | Activează jobul automat `deploy-production` la fiecare push pe `main` |
| `DEPLOY_SERVER_PATH` | `/storage/apps/bucovina-1910` | *(Deja setat și ca valoare implicită în workflow)* |
| `DEPLOY_CONTAINER_PORT` | `21910` | *(Deja setat și ca valoare implicită în workflow)* |

După ce ai salvat secretele și variabila `ENABLE_SERVER_DEPLOY=true`, poți intra în tab-ul **Actions** pe GitHub → **CI/CD — Build, GHCR Container & Deploy** → **Run workflow** (pe `main`) și în ~30 de secunde containerul va fi actualizat automat pe `85.120.206.113` și live la **https://bucovina-1910.geo-spatial.org**!
