# Docker deployment

<!-- zh-source: docs/deployment/docker.md -->

> **Find your entry point**: minimal deployment (SQLite only) → [Simple deployment (SQLite)](#simple-deployment-sqlite); connect PostgreSQL / Redis → [Using Docker Compose](#using-docker-compose); initialize the database → [Database initialization](#database-initialization); harden for production → [Production configuration](#production-configuration).
>
> Prerequisites are in [System requirements](#system-requirements); the full reference follows below.

Deploy with Docker containers for easier management and scaling.

## System requirements

-   Docker >= 20.10
-   Docker Compose >= 2.0
-   At least 512 MB RAM (1 GB+ recommended)
-   At least 1 GB of free storage
-   Supported databases: PostgreSQL 12+, MySQL 8+, SQLite 3+ (default)

## Quick start

### Simple deployment (SQLite)

For testing or small-scale deployments, use the default SQLite configuration:

```yaml
version: "3.8"

services:
    app:
        image: caomeiyouren/caomei-auth
        ports:
            - "3000:3000"
        environment:
            - NODE_ENV=production
            - TZ=Asia/Shanghai
            - NUXT_PUBLIC_AUTH_BASE_URL=http://localhost:3000
            # At least 32 characters of random data; sample values are rejected by the production config guard
            - AUTH_SECRET=CHANGE_ME_please_run_openssl_rand_base64_32
            # Use the default SQLite configuration
            - DATABASE_TYPE=sqlite
            - DATABASE_PATH=database/caomei-auth.sqlite
        restart: unless-stopped
        volumes:
            - ./logs:/app/logs
            - ./database:/app/database
```

### Using Docker Compose

Create `docker-compose.yml`:

```yaml
version: "3.8"

services:
    app:
        image: caomeiyouren/caomei-auth
        ports:
            - "3000:3000"
        environment:
            - NODE_ENV=production
            - TZ=Asia/Shanghai
            # Base URL for Better Auth
            - NUXT_PUBLIC_AUTH_BASE_URL=http://localhost:3000
            # Secret used for encryption, signing and hashing
            # At least 32 characters of random data; sample values are rejected by the production config guard
            - AUTH_SECRET=CHANGE_ME_please_run_openssl_rand_base64_32
            # Database configuration
            - DATABASE_TYPE=postgres
            - DATABASE_URL=postgresql://caomei_auth:password@db:5432/caomei_auth
            - DATABASE_SSL=false
            - DATABASE_ENTITY_PREFIX=caomei_auth_
            # Redis configuration
            - REDIS_URL=redis://redis:6379
            # Email service configuration
            - EMAIL_HOST=smtp.gmail.com
            - EMAIL_PORT=587
            - EMAIL_USER=your-email@gmail.com
            - EMAIL_PASS=your-app-password
            - EMAIL_SECURE=false
            - EMAIL_FROM="Your Name <your-email@gmail.com>"
            - EMAIL_EXPIRES_IN=300
        depends_on:
            - db
            - redis
        restart: unless-stopped
        volumes:
            - ./logs:/app/logs
            - ./database:/app/database

    db:
        image: postgres:15
        environment:
            POSTGRES_DB: caomei_auth
            POSTGRES_USER: caomei_auth
            POSTGRES_PASSWORD: password
        volumes:
            - postgres_data:/var/lib/postgresql/data
        restart: unless-stopped

    redis:
        image: redis:7-alpine
        command: redis-server --appendonly yes
        volumes:
            - redis_data:/data
        restart: unless-stopped

volumes:
    postgres_data:
    redis_data:
```

### Database initialization

#### Manual initialization for production (recommended)

In production, initialize the database schema manually; this keeps the process safe and controllable:

**Step 1: Create the database**

```bash
# Start only the database service
docker-compose up -d db

# Wait for the database to finish starting
sleep 10
```

**Step 2: Import the schema**

**PostgreSQL:**

```bash
# Create the database
docker-compose exec db createdb -U caomei_auth caomei_auth

# Import the schema
docker-compose exec -T db psql -U caomei_auth -d caomei_auth < database/postgres/create.sql
```

**MySQL:**

```bash
# Create the database
docker-compose exec db mysql -u caomei_auth -p -e "CREATE DATABASE caomei_auth CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Import the schema
docker-compose exec -T db mysql -u caomei_auth -p caomei_auth < database/mysql/create.sql
```

**SQLite:**

```bash
# SQLite is created automatically, or import it manually
sqlite3 database/caomei-auth.sqlite < database/sqlite/create.sql
```

**Step 3: Start the application**

```bash
# Start all services
docker-compose up -d

# Check the startup logs
docker-compose logs app | grep -E "(数据库|Database)"
```

#### Automatic initialization in development

In development you can enable automatic schema synchronization (this requires `NODE_ENV=development` in the environment variables):

```yaml
services:
    app:
        environment:
            - NODE_ENV=development # The development environment syncs the schema automatically
```

> **Note**: Do not use automatic synchronization in production; it may cause data loss.

### Starting the services

```bash
# Start all services
docker-compose up -d

# Check service status
docker-compose ps

# View logs
docker-compose logs -f app

# Check the database connection
docker-compose logs db | grep "database system is ready to accept connections"
```

## Custom configuration

### Environment variable file

Create a `.env` file:

```env
# Basic configuration
NUXT_PUBLIC_AUTH_BASE_URL=https://your-domain.com
NUXT_PUBLIC_CONTACT_EMAIL=contact@your-domain.com
NUXT_PUBLIC_APP_NAME="Caomei Auth"
# At least 32 characters of random data (openssl rand -base64 32); sample values are rejected by the production config guard
AUTH_SECRET="CHANGE_ME_please_run_openssl_rand_base64_32"

# Database configuration
DATABASE_TYPE=postgres
DATABASE_URL=postgresql://caomei_auth:password@db:5432/caomei_auth
DATABASE_SSL=false
DATABASE_ENTITY_PREFIX=caomei_auth_

# Redis cache
REDIS_URL=redis://redis:6379

# Administrator configuration
ADMIN_USER_IDS=1,2,3

# Email service configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_SECURE=false
EMAIL_FROM="Your Name <your-email@gmail.com>"
EMAIL_EXPIRES_IN=300

# Password strength configuration
NUXT_PUBLIC_PASSWORD_STRENGTH_LEVEL=strong

# Logging configuration
LOGFILES=true
LOG_LEVEL=http
LOG_DIR=logs

# Feature toggles
NUXT_PUBLIC_USERNAME_ENABLED=true
NUXT_PUBLIC_PHONE_ENABLED=true
EMAIL_REQUIRE_VERIFICATION=false
```

Update `docker-compose.yml` to use the environment variable file:

```yaml
version: "3.8"

services:
    app:
        build: .
        ports:
            - "3000:3000"
        env_file:
            - .env
        depends_on:
            - db
            - redis
        restart: unless-stopped
        volumes:
            - ./uploads:/app/uploads

    # ... other service configuration unchanged
```

## Production configuration

### Using an Nginx reverse proxy

Create `nginx.conf`:

```nginx
upstream caomei_auth {
    server app:3000;
}

server {
    listen 80;
    server_name your-domain.com;

    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }

    location / {
        return 301 https://$server_name$request_uri;
    }
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;

    # SSL configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;

    location / {
        proxy_pass http://caomei_auth;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        # Single-level proxy: override the client-supplied XFF to prevent source IP spoofing
        proxy_set_header X-Forwarded-For $remote_addr;
        # Multi-level proxy: use $proxy_add_x_forwarded_for instead, and register every proxy network in TRUSTED_PROXIES
        # proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

> By default the application trusts only loopback and private networks as reverse proxies (`TRUSTED_PROXIES`). If another load balancer or CDN sits in front, register every proxy network in `.env` (comma-separated IPs / CIDRs); otherwise source IPs fall back to the direct connection address, which affects rate limiting and audit accuracy.

The complete production `docker-compose.yml`:

```yaml
version: "3.8"

services:
    nginx:
        image: nginx:alpine
        ports:
            - "80:80"
            - "443:443"
        volumes:
            - ./nginx.conf:/etc/nginx/conf.d/default.conf
            - certbot-etc:/etc/letsencrypt
            - certbot-var:/var/lib/letsencrypt
            - web-root:/var/www/certbot
        depends_on:
            - app
        restart: unless-stopped

    certbot:
        image: certbot/certbot
        volumes:
            - certbot-etc:/etc/letsencrypt
            - certbot-var:/var/lib/letsencrypt
            - web-root:/var/www/certbot
        command: certonly --webroot --webroot-path=/var/www/certbot --email your-email@domain.com --agree-tos --no-eff-email -d your-domain.com

    app:
        image: caomeiyouren/caomei-auth
        environment:
            - NODE_ENV=production
            - TZ=Asia/Shanghai
            - NUXT_PUBLIC_AUTH_BASE_URL=https://your-domain.com
            # At least 32 characters of random data; sample values are rejected by the production config guard
            - AUTH_SECRET=CHANGE_ME_please_run_openssl_rand_base64_32
            - DATABASE_TYPE=postgres
            - DATABASE_URL=postgresql://caomei_auth:password@db:5432/caomei_auth
            - DATABASE_SSL=false
            - DATABASE_ENTITY_PREFIX=caomei_auth_
            - REDIS_URL=redis://redis:6379
        depends_on:
            - db
            - redis
        restart: unless-stopped
        volumes:
            - ./logs:/app/logs
            - ./database:/app/database

    db:
        image: postgres:15
        environment:
            POSTGRES_DB: caomei_auth
            POSTGRES_USER: caomei_auth
            POSTGRES_PASSWORD: password
        volumes:
            - postgres_data:/var/lib/postgresql/data
        restart: unless-stopped

    redis:
        image: redis:7-alpine
        command: redis-server --appendonly yes
        volumes:
            - redis_data:/data
        restart: unless-stopped

volumes:
    postgres_data:
    redis_data:
    certbot-etc:
    certbot-var:
    web-root:
```

## Data backup

### Database backup

```bash
# Create a backup
docker-compose exec db pg_dump -U caomei_auth caomei_auth > backup_$(date +%Y%m%d_%H%M%S).sql

# Restore a backup
docker-compose exec -T db psql -U caomei_auth caomei_auth < backup_file.sql
```

### Full backup script

Create `backup.sh`:

```bash
#!/bin/bash

BACKUP_DIR="./backups"
DATE=$(date +%Y%m%d_%H%M%S)

# Create the backup directory
mkdir -p $BACKUP_DIR

# Back up the database
docker-compose exec -T db pg_dump -U caomei_auth caomei_auth > "$BACKUP_DIR/db_$DATE.sql"

# Back up uploaded files
tar -czf "$BACKUP_DIR/uploads_$DATE.tar.gz" ./uploads

# Clean up old backups (keep the last 7 days)
find $BACKUP_DIR -name "*.sql" -type f -mtime +7 -delete
find $BACKUP_DIR -name "*.tar.gz" -type f -mtime +7 -delete

echo "Backup complete: $DATE"
```

## Monitoring and logging

### Health checks

Add a health check in `docker-compose.yml`:

```yaml
services:
    app:
        # ... other configuration
        healthcheck:
            test: ["CMD", "curl", "-f", "http://localhost:3000/api"]
            interval: 30s
            timeout: 10s
            retries: 3
            start_period: 40s
```

> **Note**: The project's API health check endpoint is `/api`, not `/api/health`. It returns the application's basic status and version information.

### Log management

```bash
# View logs for all services
docker-compose logs

# View logs for a specific service
docker-compose logs app

# Follow logs in real time
docker-compose logs -f app

# Limit the number of log lines
docker-compose logs --tail=100 app
```

Configure log rotation:

```yaml
services:
    app:
        # ... other configuration
        logging:
            driver: "json-file"
            options:
                max-size: "10m"
                max-file: "3"
```

## Scaling and updates

### Horizontal scaling

```bash
# Scale the application instances
docker-compose up -d --scale app=3
```

### Updating the application

```bash
# Pull the latest image
docker-compose pull app

# Restart the service
docker-compose up -d app
```

If you want to use a locally built image:

```bash
# Pull the latest code
git pull origin master

# Rebuild the image
docker-compose build app

# Restart the service
docker-compose up -d app
```

### Zero-downtime updates

Use a Blue-Green deployment:

```yaml
version: "3.8"

services:
    app-blue:
        build: .
        env_file: .env
        depends_on: [db, redis]

    app-green:
        build: .
        env_file: .env
        depends_on: [db, redis]

    nginx:
        image: nginx:alpine
        ports:
            - "80:80"
            - "443:443"
        volumes:
            - ./nginx-blue.conf:/etc/nginx/nginx.conf
```

## Troubleshooting

### Common issues

1. **The container fails to start**

    ```bash
    # Check container status
    docker-compose ps

    # View detailed logs
    docker-compose logs app
    ```

2. **The database connection fails**

    ```bash
    # Check the database container status
    docker-compose exec db pg_isready -U caomei_auth

    # Check network connectivity
    docker-compose exec app nc -zv db 5432

    # View the database connection logs
    docker-compose logs app | grep -E "(数据库|Database|连接)"
    ```

3. **Port conflict**

    ```bash
    # Check which process holds the port
    netstat -tulpn | grep :3000

    # Change the port mapping
    # Edit the port in docker-compose.yml
    ```

4. **Database tables are not created**

    ```bash
    # View the database initialization logs
    docker-compose logs app | grep -E "(表|table|schema)"

    # Restart the service to trigger initialization
    docker-compose restart app
    ```

5. **Missing `@better-auth` modules**

    If the logs show `Cannot find module '/app/.output/server/node_modules/@better-auth/core/...`, the server build has usually externalized the Better Auth ecosystem packages into the runtime dependency chain, so they fail to resolve inside the container.

    Starting with the current version, the Nitro build inlines `better-auth`, `@better-auth/*` and the related peer dependencies; just rebuild the image:

    ```bash
    docker-compose build --no-cache app
    docker-compose up -d app
    docker-compose logs -f app
    ```

### Performance tuning

```yaml
services:
    app:
        # ... other configuration
        deploy:
            resources:
                limits:
                    cpus: "2"
                    memory: 1G
                reservations:
                    cpus: "1"
                    memory: 512M
```
