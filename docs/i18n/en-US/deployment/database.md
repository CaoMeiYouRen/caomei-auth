# Database configuration

<!-- zh-source: docs/deployment/database.md -->

> **Find your entry point**: choose a database → [Supported databases](#supported-databases); configure the connection → [Environment variable configuration](#environment-variable-configuration); install the database → [Database installation and configuration](#database-installation-and-configuration); initialize → [Database initialization](#database-initialization); back up → [Backup strategy](#backup-strategy).
>
> Prerequisites: the deployment environment and database type are decided; the full reference follows below.

This guide describes how to configure and initialize the database for Caomei Auth.

## Supported databases

Caomei Auth supports the following three database types:

| Database   | Use case                          | Advantages                              | Notes                                                     |
| ---------- | --------------------------------- | --------------------------------------- | --------------------------------------------------------- |
| SQLite     | Development, testing, small deployments | Zero configuration, lightweight, file-based storage | No concurrent writes, not suitable for large applications |
| PostgreSQL | Production (recommended)          | Powerful, excellent performance, ACID compliant | Must be installed and maintained separately               |
| MySQL      | Production                        | Widely used, good compatibility, rich ecosystem | Character set configuration requires attention            |

## Environment variable configuration

### Basic configuration

```env
# Database type
DATABASE_TYPE=sqlite  # Options: sqlite, mysql, postgres

# Database table prefix
DATABASE_ENTITY_PREFIX=caomei_auth_

# Whether to enable an SSL connection
DATABASE_SSL=false

# Whether to verify the certificate chain (when unset: verified only if DATABASE_SSL_CA is provided; no CA keeps compatibility and skips verification; when set, only explicit false disables verification)
# DATABASE_SSL_REJECT_UNAUTHORIZED=true
# Self-signed / private CA certificate (PEM text; supports literal \n). Providing it enables verification by default
# DATABASE_SSL_CA="-----BEGIN CERTIFICATE-----\n...\n-----END CERTIFICATE-----"
```

> **TLS certificate verification default (SF-06, default tightening rolled back on 2026-12-29)**: when `DATABASE_SSL=true` and `DATABASE_SSL_REJECT_UNAUTHORIZED` is unset: a provided `DATABASE_SSL_CA` enables certificate chain verification (`rejectUnauthorized: true`); without a CA, verification remains disabled for compatibility with self-signed / internal CA deployments (option A defaulted to verification on 2026-12-28 and broke existing self-signed database connections, so it was rolled back on 2026-12-29 per user instruction). Self-signed / internal CA deployments should set `DATABASE_SSL_CA` (or explicitly set `DATABASE_SSL_REJECT_UNAUTHORIZED=true`) to enable verification; to skip verification or when no CA is configured, explicitly set `DATABASE_SSL_REJECT_UNAUTHORIZED=false` (a non-blocking warning is logged at startup). When SSL is enabled with verification on but no CA, startup logs a non-blocking error suggesting a CA. When `DATABASE_SSL_REJECT_UNAUTHORIZED` is defined, only the exact value `false` disables verification (empty string, case variants and `0` all mean verify). The app and maintenance / security scripts share the same TLS option helper.

### SQLite configuration

```env
DATABASE_TYPE=sqlite
DATABASE_PATH=database/caomei-auth.sqlite
```

### PostgreSQL configuration

```env
DATABASE_TYPE=postgres
DATABASE_URL=postgresql://username:password@localhost:5432/caomei_auth
DATABASE_SSL=true
```

### MySQL configuration

```env
DATABASE_TYPE=mysql
DATABASE_URL=mysql://username:password@localhost:3306/caomei_auth
DATABASE_SSL=false
DATABASE_CHARSET=utf8mb4
DATABASE_TIMEZONE=local
```

## Database installation and configuration

### PostgreSQL

#### Install PostgreSQL

**Ubuntu/Debian:**

```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
```

**CentOS/RHEL:**

```bash
sudo yum install postgresql-server postgresql-contrib
sudo postgresql-setup initdb
```

**macOS:**

```bash
brew install postgresql
brew services start postgresql
```

**Windows:**
Download and install the [official PostgreSQL installer](https://www.postgresql.org/download/windows/)

#### Create the database and user

```bash
# Switch to the postgres user
sudo -u postgres psql

# Create the database user
CREATE USER caomei_auth WITH PASSWORD 'your_secure_password';

# Create the database
CREATE DATABASE caomei_auth OWNER caomei_auth;

# Grant privileges
GRANT ALL PRIVILEGES ON DATABASE caomei_auth TO caomei_auth;

# Exit
\q
```

### MySQL

#### Install MySQL

**Ubuntu/Debian:**

```bash
sudo apt update
sudo apt install mysql-server
sudo mysql_secure_installation
```

**CentOS/RHEL:**

```bash
sudo yum install mysql-server
sudo systemctl start mysqld
sudo mysql_secure_installation
```

**macOS:**

```bash
brew install mysql
brew services start mysql
```

**Windows:**
Download and install the [official MySQL installer](https://dev.mysql.com/downloads/installer/)

#### Create the database and user

```bash
# Log in to MySQL
mysql -u root -p

# Create the database
CREATE DATABASE caomei_auth CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# Create the user
CREATE USER 'caomei_auth'@'localhost' IDENTIFIED BY 'your_secure_password';

# Grant privileges
GRANT ALL PRIVILEGES ON caomei_auth.* TO 'caomei_auth'@'localhost';

# Flush privileges
FLUSH PRIVILEGES;

# Exit
exit;
```

## Database initialization

### Automatic initialization (development only)

In a development environment, Caomei Auth automatically checks for and creates the required database schema on first start. This is the simplest approach and suits most scenarios.

### Manual initialization (recommended for production)

If you need to initialize manually, use the SQL scripts provided by the project:

#### PostgreSQL

```bash
# Import the schema
psql -U caomei_auth -d caomei_auth -f database/postgres/create.sql

# Verify the tables were created
psql -U caomei_auth -d caomei_auth -c "\dt"
```

#### MySQL

```bash
# Import the schema
mysql -u caomei_auth -p caomei_auth < database/mysql/create.sql

# Verify the tables were created
mysql -u caomei_auth -p caomei_auth -e "SHOW TABLES;"
```

#### SQLite

```bash
# Import the schema
sqlite3 database/caomei-auth.sqlite < database/sqlite/create.sql

# Verify the tables were created
sqlite3 database/caomei-auth.sqlite ".tables"
```

## Database schema

Caomei Auth creates the following database tables:

| Table name                       | Description                                |
| -------------------------------- | ------------------------------------------ |
| `caomei_auth_user`               | Basic user information                     |
| `caomei_auth_account`            | User account information (local/social)    |
| `caomei_auth_session`            | User session information                   |
| `caomei_auth_verification`       | Verification code information              |
| `caomei_auth_two_factor`         | Two-factor authentication information      |
| `caomei_auth_oauth_application`  | OAuth application information              |
| `caomei_auth_oauth_access_token` | OAuth access tokens                        |
| `caomei_auth_oauth_consent`      | OAuth authorization consents               |
| `caomei_auth_sso_provider`       | SSO provider configuration                 |

## Connection testing

### Testing with CLI tools

**PostgreSQL:**

```bash
psql -U caomei_auth -d caomei_auth -c "SELECT version();"
```

**MySQL:**

```bash
mysql -u caomei_auth -p caomei_auth -e "SELECT VERSION();"
```

**SQLite:**

```bash
sqlite3 database/caomei-auth.sqlite "SELECT sqlite_version();"
```

### Testing with the application

Start the Caomei Auth application and check the log output:

```bash
pnpm dev
```

On success you should see log lines similar to the following:

```
✓ Database connected
✓ Database tables initialized
✓ Application started: http://localhost:3000
```

## Performance tuning

### Index optimization

The project's SQL scripts already include the necessary indexes. For additional tuning, consider the following suggestions:

```sql
-- PostgreSQL example
CREATE INDEX CONCURRENTLY idx_user_email_lookup ON caomei_auth_user(email) WHERE email_verified = true;
CREATE INDEX CONCURRENTLY idx_session_active ON caomei_auth_session(user_id, expires_at) WHERE expires_at > NOW();

-- MySQL example
CREATE INDEX idx_user_email_lookup ON caomei_auth_user(email, email_verified);
CREATE INDEX idx_session_active ON caomei_auth_session(user_id, expires_at);
```

### Connection pool configuration

For production, configure an appropriate connection pool:

```env
# PostgreSQL connection pool example
DATABASE_URL=postgresql://user:pass@localhost:5432/db?pool_min=5&pool_max=20&pool_timeout=30

# MySQL connection pool example
DATABASE_URL=mysql://user:pass@localhost:3306/db?pool_min=5&pool_max=20&pool_timeout=30000
```

## Backup strategy

### PostgreSQL backup

```bash
# Full backup
pg_dump -U caomei_auth -d caomei_auth -f backup_$(date +%Y%m%d_%H%M%S).sql

# Data-only backup
pg_dump -U caomei_auth -d caomei_auth --data-only -f data_backup_$(date +%Y%m%d_%H%M%S).sql

# Automated backup script
cat > backup_postgres.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/var/backups/caomei-auth"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
mkdir -p $BACKUP_DIR
pg_dump -U caomei_auth -d caomei_auth -f $BACKUP_DIR/backup_$TIMESTAMP.sql
# Keep backups from the last 7 days
find $BACKUP_DIR -name "backup_*.sql" -mtime +7 -delete
EOF
chmod +x backup_postgres.sh
```

### MySQL backup

```bash
# Full backup
mysqldump -u caomei_auth -p caomei_auth > backup_$(date +%Y%m%d_%H%M%S).sql

# Data-only backup
mysqldump -u caomei_auth -p --no-create-info caomei_auth > data_backup_$(date +%Y%m%d_%H%M%S).sql

# Automated backup script
cat > backup_mysql.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/var/backups/caomei-auth"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
mkdir -p $BACKUP_DIR
mysqldump -u caomei_auth -p caomei_auth > $BACKUP_DIR/backup_$TIMESTAMP.sql
# Keep backups from the last 7 days
find $BACKUP_DIR -name "backup_*.sql" -mtime +7 -delete
EOF
chmod +x backup_mysql.sh
```

### SQLite backup

```bash
# SQLite backup (a simple copy)
cp database/caomei-auth.sqlite database/backup_$(date +%Y%m%d_%H%M%S).sqlite

# Backup with the SQLite command
sqlite3 database/caomei-auth.sqlite ".backup database/backup_$(date +%Y%m%d_%H%M%S).sqlite"
```

## Troubleshooting

### Common errors and solutions

#### 1. Connection refused

**Error message**: `connection refused` or `could not connect`

**Solution**:

-   Check whether the database service is running
-   Verify the connection details (host, port, user name, password)
-   Check the firewall settings

#### 2. Authentication failed

**Error message**: `authentication failed` or `access denied`

**Solution**:

-   Verify the user name and password
-   Check the user's privileges
-   Confirm the host access permissions

#### 3. Database does not exist

**Error message**: `database does not exist`

**Solution**:

-   Create the database manually
-   Check whether the database name is correct

#### 4. Table does not exist

**Error message**: `table does not exist`

**Solution**:

-   Run the database initialization script
-   Check the table prefix configuration

#### 5. Character set issues (MySQL)

**Error message**: `Incorrect string value` or garbled characters

**Solution**:

```sql
-- Change the database character set
ALTER DATABASE caomei_auth CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Change the table character set
ALTER TABLE caomei_auth_user CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### Log analysis

Enabling detailed database logs helps diagnose problems:

**PostgreSQL:**

```bash
# Edit postgresql.conf
log_statement = 'all'
log_min_error_statement = error
```

**MySQL:**

```bash
# Edit my.cnf
general_log = 1
general_log_file = /var/log/mysql/general.log
slow_query_log = 1
slow_query_log_file = /var/log/mysql/slow.log
```

## Migration guide

### Migrating from SQLite to PostgreSQL

1. **Export the data**:

    ```bash
    sqlite3 database/caomei-auth.sqlite .dump > sqlite_dump.sql
    ```

2. **Convert the format**:

    ```bash
    # Convert with a tool or adjust the SQL syntax by hand
    # Main differences: data types, auto-increment columns, booleans, and so on
    ```

3. **Import into PostgreSQL**:
    ```bash
    psql -U caomei_auth -d caomei_auth -f converted_dump.sql
    ```

### Migrating from MySQL to PostgreSQL

1. **Export the data**:

    ```bash
    mysqldump -u caomei_auth -p --compatible=postgresql caomei_auth > mysql_dump.sql
    ```

2. **Adjust the syntax**:

    ```bash
    # Adjust data types, quoting, sequences, and so on
    sed -i 's/`//g' mysql_dump.sql
    # Other necessary syntax adjustments...
    ```

3. **Import into PostgreSQL**:
    ```bash
    psql -U caomei_auth -d caomei_auth -f mysql_dump.sql
    ```

### better-auth 1.7 schema upgrade (PostgreSQL)

After upgrading from better-auth 1.6 to 1.7, the table schemas of OAuth Provider and Two-Factor change. Production uses `synchronize: false` and does not alter tables automatically, so you typically see errors such as:

- `relation "caomei_auth_oauth_refresh_token" does not exist`
- `column OAuthAccessToken.token does not exist`
- `Property "failedVerificationCount" was not found in "TwoFactor"`

Migration script: `database/postgres/2026-11-06-better-auth-1-7-oauth.sql`.

**Before running** (required):

```bash
pg_dump -Fc -d "$DATABASE_URL" -f backup_before_better_auth_1_7.dump
```

**Run** (within a maintenance window, in a single transaction):

```bash
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 \
  -f database/postgres/2026-11-06-better-auth-1-7-oauth.sql
```

What the script does:

- `oauth_application` → `oauth_client`, with fields remapped and composite fields turned into JSON arrays;
- the old `oauth_access_token` is rebuilt with the 1.7 schema, `refresh_token` is split out into `oauth_refresh_token`, linked through `refresh_id`;
- `oauth_consent` is rebuilt and its rows are preserved;
- `oauth_client_resource` / `oauth_resource` / `oauth_client_assertion` / `jwks` are created (skipped if they already exist);
- `two_factor` gains `verified` / `failed_verification_count` / `locked_until`;
- **no data is deleted**: the old tables are moved as a whole into the `legacy_better_auth_1_7_20261106` schema, so you can roll back or cross-check at any time.

Notes:

- The table prefix defaults to `caomei_auth_`; if `DATABASE_ENTITY_PREFIX` is set, replace the table and index names in the script accordingly before running it.
- Legacy plaintext tokens and client secrets are converted to better-auth 1.7's SHA-256 base64url hashes; a value that is already a 43-character base64url string is treated as hashed and left unchanged. If the old deployment used another hashing algorithm, verify manually before running it.
- The script is idempotent; parts that are already migrated are skipped.

**Verification**:

1. After redeploying, signing in, 2FA, OAuth authorization, and back-channel logout no longer produce the errors above;
2. Use `select count(*)` to confirm the row counts match before and after the migration;
3. Once everything checks out, drop the old schema:
   `DROP SCHEMA legacy_better_auth_1_7_20261106 CASCADE;`

**Rollback**: stop writes and restore from the backup, or move the tables from the legacy schema back into `public` (drop the new tables created by the migration first; this loses any data written after the migration).

### User language preference column `user.locale` (2026-11-16)

After i18n was fully rolled out, `locale VARCHAR(16) NULL` was added (defaults to `NULL`) so asynchronous emails can pick a language from the user's preference. `synchronize` adds the column automatically in development and test environments; production uses `synchronize: false`, so run this by hand before upgrading to a version that contains the field:

```sql
-- PostgreSQL
ALTER TABLE caomei_auth_user ADD COLUMN IF NOT EXISTS locale varchar(16) NULL;

-- MySQL
ALTER TABLE caomei_auth_user ADD COLUMN locale VARCHAR(16) NULL;

-- SQLite (ALTER TABLE adds only one column at a time; re-running reports a duplicate column, which can be ignored)
ALTER TABLE caomei_auth_user ADD COLUMN locale VARCHAR(16);
```

`database/{sqlite,mysql,postgres}/create.sql` already includes this column, so fresh installations need no extra steps. For existing users the column is `NULL`, emails fall back to the default language, and sign-in is unaffected.

## Best practices

1. **Back up regularly**: set up an automated backup mechanism
2. **Monitor performance**: use database monitoring tools
3. **Configure security**: use strong passwords, restrict access, enable SSL
4. **Track versions**: keep track of database schema changes
5. **Test first**: validate changes in a test environment before applying them to production

### User timezone preference column `user.timezone` (2026-11-16)

Phase 6 added `timezone VARCHAR(64) NULL` (an IANA name such as `Asia/Shanghai`; `NULL` by default, meaning follow the browser time zone). `synchronize` adds the column automatically in development and test environments; production uses `synchronize: false`, so run this by hand before upgrading:

```sql
-- PostgreSQL
ALTER TABLE caomei_auth_user ADD COLUMN IF NOT EXISTS timezone varchar(64) NULL;
```

```sql
-- MySQL
ALTER TABLE caomei_auth_user ADD COLUMN timezone VARCHAR(64) NULL;
```

```sql
-- SQLite
ALTER TABLE caomei_auth_user ADD COLUMN timezone VARCHAR(64);
```

## Login event cleanup script (multi-dialect)

`scripts/maintenance/prune-login-events.mjs` deletes login events according to the retention period, and runs in dry-run mode by default:

```bash
# Preview (deletes nothing)
node scripts/maintenance/prune-login-events.mjs --days=90
# Confirm deletion
node scripts/maintenance/prune-login-events.mjs --days=90 --confirm
```

- **Dialect selection**: `DATABASE_TYPE=sqlite|mysql|postgres`; SQLite uses `DATABASE_PATH` (or `--database=<path>`, which only applies to SQLite), while MySQL / PostgreSQL use `DATABASE_URL`.
- **Run it in the same environment as the app**: MySQL's `created_at` is a `DATETIME`, and mysql2 serializes the cutoff according to `DATABASE_TIMEZONE`; the script inherits that variable and `DATABASE_SSL` (plus the same TLS defaults for `DATABASE_SSL_CA` / `DATABASE_SSL_REJECT_UNAUTHORIZED`), but if you run it on the host rather than inside the container, `TZ` / `DATABASE_TIMEZONE` must still match the app, otherwise the cutoff is shifted and events still inside the retention period may be deleted. `DATABASE_TIMEZONE` must use a format mysql2 supports (`local` / `Z` / `±HH:MM`); IANA names are silently ignored and fall back.
- **Semantics**: `created_at < cutoff`, so events exactly at the cutoff are kept; `--days` is clamped the same way as `LOGIN_EVENT_RETENTION_DAYS` (1–3650, invalid values fall back to 90).
- **Before running**: do a dry-run first and review `candidates`; with a large backlog, a single `DELETE` may hold locks for a long time (MySQL) or produce dead tuples (PostgreSQL), so run it during off-peak hours and back up first if necessary.
- The server also performs lazy cleanup (triggered by admin statistics queries, throttled to once an hour); the script is for clearing PII before a backup or making a reduced retention period take effect immediately.

## Related links

-   [PostgreSQL documentation](https://www.postgresql.org/docs/)
-   [MySQL documentation](https://dev.mysql.com/doc/)
-   [SQLite documentation](https://www.sqlite.org/docs.html)
-   [TypeORM documentation](https://typeorm.io/)
