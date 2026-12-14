# Node.js deployment

For VPS, cloud servers and similar environments, with full control and customization.

<!-- zh-source: docs/deployment/nodejs.md -->

## System requirements

-   **Node.js**: ^22.22.3 / ^24.15.0 / >=26.0.0
-   **Database**: PostgreSQL / MySQL / SQLite
-   **Memory**: at least 512 MB RAM
-   **Storage**: at least 1 GB free space

## Deployment steps

### 1. Prepare the environment

```bash
# Clone the repository
git clone https://github.com/CaoMeiYouRen/caomei-auth.git
cd caomei-auth

# Install dependencies
pnpm install
```

### 2. Configure environment variables

Copy the environment template:

```bash
cp .env.example .env
```

Edit `.env` and set the required variables:

```env
# Base configuration
NUXT_PUBLIC_AUTH_BASE_URL="https://your-domain.com"
NUXT_PUBLIC_CONTACT_EMAIL="contact@your-domain.com"
NUXT_PUBLIC_APP_NAME="Caomei Auth"
# Random value of at least 32 characters (openssl rand -base64 32); the sample value is rejected by the production config guard
AUTH_SECRET="CHANGE_ME_please_run_openssl_rand_base64_32"

# Database configuration
DATABASE_TYPE=postgres
DATABASE_URL=postgresql://user:password@localhost:5432/caomei_auth
DATABASE_SSL=true

# Administrator configuration
ADMIN_USER_IDS="1,2,3"

# Email service configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_SECURE=false
EMAIL_FROM="Your Name <your-email@gmail.com>"
EMAIL_EXPIRES_IN=300

# OAuth local debugging (optional, disabled by default)
# When enabled, only web callbacks to http://localhost[:port] / 127.0.0.1 / [::1] are allowed; keep false in production
OAUTH_DEV_ALLOW_INSECURE_REDIRECT_URI=false
```

> `OAUTH_DEV_ALLOW_INSECURE_REDIRECT_URI=true` is for local debugging only: a plain HTTP callback exposes the authorization code to every node on the path, and non-loopback addresses are rejected even when it is enabled.

### 3. Initialize the database

The project supports PostgreSQL, MySQL and SQLite. See the full installation, configuration and initialization guide (Chinese):

**👉 [Database configuration](/docs/deployment/database) (Chinese)**

#### Quick start

If the database is ready, import the schema directly:

```bash
# PostgreSQL
psql -d caomei_auth -f database/postgres/create.sql

# MySQL
mysql -u root -p caomei_auth < database/mysql/create.sql

# SQLite
sqlite3 database/caomei-auth.sqlite < database/sqlite/create.sql
```

> **Note**: Initialize the database manually in production. In development you can set `NODE_ENV=development` to enable automatic schema synchronization.

### 4. Build the project

```bash
pnpm build
```

### 5. Start the service

```bash
# Start in production
pnpm start

# Or manage the process with PM2
npm install -g pm2
pm2 start ecosystem.config.js
```

### 6. Configure a reverse proxy

**Nginx example:**

```nginx
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /path/to/your/certificate.crt;
    ssl_certificate_key /path/to/your/private.key;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        # Single-level proxy: overwrite the client-supplied XFF to prevent source IP spoofing
        proxy_set_header X-Forwarded-For $remote_addr;
        # Multi-level proxy: use $proxy_add_x_forwarded_for instead and list every proxy range in TRUSTED_PROXIES
        # proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

> By default the application trusts only loopback and private ranges as reverse proxies (`TRUSTED_PROXIES`). If another load balancer or CDN sits in front, register every proxy range in `.env` (comma-separated IPs / CIDRs); otherwise the source IP falls back to the direct connection address, which affects rate limiting and audit records.

## Process management

### With PM2

Create `ecosystem.config.js`:

```javascript
module.exports = {
    apps: [
        {
            name: "caomei-auth",
            script: ".output/server/index.mjs",
            instances: "max",
            exec_mode: "cluster",
            env: {
                NODE_ENV: "production",
                PORT: 3000,
            },
        },
    ],
};
```

Start and manage the process:

```bash
# Start the application
pm2 start ecosystem.config.js

# Show status
pm2 status

# Show logs
pm2 logs

# Restart the application
pm2 restart caomei-auth

# Stop the application
pm2 stop caomei-auth
```

## Health check

After deployment, check the service with:

```bash
curl https://your-domain.com/api/health
```

## Updating and maintenance

### Update the application

```bash
# Back up the database
pg_dump caomei_auth > backup.sql

# Pull the latest code
git pull origin master

# Install dependencies
pnpm install

# Build the application
pnpm build

# Restart the service
pm2 restart caomei-auth
```

## Troubleshooting

### Common issues

1. **Port already in use**

    ```bash
    # Show the process using the port
    lsof -i :3000

    # Kill the process
    kill -9 <PID>
    ```

2. **Permission problems**

    ```bash
    # Set the correct file permissions
    chmod +x .output/server/index.mjs
    ```

3. **Out of memory**

    ```bash
    # Show memory usage
    free -m

    # Add swap space
    sudo fallocate -l 1G /swapfile
    sudo chmod 600 /swapfile
    sudo mkswap /swapfile
    sudo swapon /swapfile
    ```

### Logs

```bash
# Application log
tail -f ./logs/app.log

# PM2 logs
pm2 logs caomei-auth

# System log
journalctl -u caomei-auth -f
```
