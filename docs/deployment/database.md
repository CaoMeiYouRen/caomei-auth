# 数据库配置指南

> **按任务找入口**：选数据库 → [支持的数据库](#支持的数据库)；配连接 → [环境变量配置](#环境变量配置)；装库 → [数据库安装和配置](#数据库安装和配置)；初始化 → [数据库初始化](#数据库初始化)；备份 → [备份策略](#备份策略)。
>
> 前置条件：已确定部署环境与数据库类型；完整参考在下方。

本指南详细介绍如何为草梅 Auth 配置和初始化数据库。

## 支持的数据库

草梅 Auth 支持以下三种数据库类型：

| 数据库     | 适用场景             | 优势                          | 注意事项                       |
| ---------- | -------------------- | ----------------------------- | ------------------------------ |
| SQLite     | 开发、测试、小型部署 | 零配置、轻量级、文件存储      | 不支持并发写入、不适合大型应用 |
| PostgreSQL | 生产环境（推荐）     | 功能强大、性能优秀、ACID 兼容 | 需要单独安装和维护             |
| MySQL      | 生产环境             | 广泛使用、兼容性好、生态丰富  | 需要注意字符集配置             |

## 环境变量配置

### 基础配置

```env
# 数据库类型
DATABASE_TYPE=sqlite  # 可选: sqlite, mysql, postgres

# 数据库表前缀
DATABASE_ENTITY_PREFIX=caomei_auth_

# 是否启用SSL连接
DATABASE_SSL=false

# 是否校验证书链（未设置时：提供 DATABASE_SSL_CA 才校验，未提供 CA 默认不校验；已定义时仅显式 false 才关闭校验）
# DATABASE_SSL_REJECT_UNAUTHORIZED=true
# 自签 / 私有 CA 证书（PEM 文本，支持 \n 字面量）。填写后默认校验证书链
# DATABASE_SSL_CA="-----BEGIN CERTIFICATE-----\n...\n-----END CERTIFICATE-----"
```

> **TLS 证书校验默认策略（SF-06，2026-12-29 回滚默认收紧）**：启用 `DATABASE_SSL=true` 时，未显式设置 `DATABASE_SSL_REJECT_UNAUTHORIZED` 的情况下：提供 `DATABASE_SSL_CA` 默认校验证书链（`rejectUnauthorized: true`）；未提供 CA 时默认保持不校验以兼容自签 / 内部 CA 部署（2026-12-28 方案 A 曾默认校验，导致既有自签数据库部署连接失败，2026-12-29 按用户指示回滚）。自签 / 内部 CA 部署建议填写 `DATABASE_SSL_CA`（或显式设置 `DATABASE_SSL_REJECT_UNAUTHORIZED=true`）开启校验；确需跳过校验或未提供 CA 时可显式设置 `DATABASE_SSL_REJECT_UNAUTHORIZED=false`（启动会记录非阻断告警）。启用 SSL 且校验开启但未提供 CA 时，启动会记录 error 提示补 CA（**不阻断启动**）；已定义 `DATABASE_SSL_REJECT_UNAUTHORIZED` 时仅精确 `false` 关闭校验（空串 / 大小写变体 / `0` 均按校验处理）。主应用与维护 / 安全脚本共用同一 TLS 选项口径。

### SQLite 配置

```env
DATABASE_TYPE=sqlite
DATABASE_PATH=database/caomei-auth.sqlite
```

### PostgreSQL 配置

```env
DATABASE_TYPE=postgres
DATABASE_URL=postgresql://username:password@localhost:5432/caomei_auth
DATABASE_SSL=true
```

### MySQL 配置

```env
DATABASE_TYPE=mysql
DATABASE_URL=mysql://username:password@localhost:3306/caomei_auth
DATABASE_SSL=false
DATABASE_CHARSET=utf8mb4
DATABASE_TIMEZONE=local
```

## 数据库安装和配置

### PostgreSQL

#### 安装 PostgreSQL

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
下载并安装 [PostgreSQL 官方安装包](https://www.postgresql.org/download/windows/)

#### 创建数据库和用户

```bash
# 切换到 postgres 用户
sudo -u postgres psql

# 创建数据库用户
CREATE USER caomei_auth WITH PASSWORD 'your_secure_password';

# 创建数据库
CREATE DATABASE caomei_auth OWNER caomei_auth;

# 授予权限
GRANT ALL PRIVILEGES ON DATABASE caomei_auth TO caomei_auth;

# 退出
\q
```

### MySQL

#### 安装 MySQL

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
下载并安装 [MySQL 官方安装包](https://dev.mysql.com/downloads/installer/)

#### 创建数据库和用户

```bash
# 登录 MySQL
mysql -u root -p

# 创建数据库
CREATE DATABASE caomei_auth CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# 创建用户
CREATE USER 'caomei_auth'@'localhost' IDENTIFIED BY 'your_secure_password';

# 授予权限
GRANT ALL PRIVILEGES ON caomei_auth.* TO 'caomei_auth'@'localhost';

# 刷新权限
FLUSH PRIVILEGES;

# 退出
exit;
```

## 数据库初始化

### 自动初始化（仅开发环境）

在开发环境，草梅 Auth 在首次启动时会自动检查并创建所需的数据库表结构。这是最简单的方式，适合大多数场景。

### 手动初始化（生产环境推荐）

如果需要手动初始化，可以使用项目提供的 SQL 脚本：

#### PostgreSQL

```bash
# 导入表结构
psql -U caomei_auth -d caomei_auth -f database/postgres/create.sql

# 验证表创建
psql -U caomei_auth -d caomei_auth -c "\dt"
```

#### MySQL

```bash
# 导入表结构
mysql -u caomei_auth -p caomei_auth < database/mysql/create.sql

# 验证表创建
mysql -u caomei_auth -p caomei_auth -e "SHOW TABLES;"
```

#### SQLite

```bash
# 导入表结构
sqlite3 database/caomei-auth.sqlite < database/sqlite/create.sql

# 验证表创建
sqlite3 database/caomei-auth.sqlite ".tables"
```

## 数据库表结构

草梅 Auth 创建以下数据库表：

| 表名                             | 描述                      |
| -------------------------------- | ------------------------- |
| `caomei_auth_user`               | 用户基本信息              |
| `caomei_auth_account`            | 用户账号信息（本地/社交） |
| `caomei_auth_session`            | 用户会话信息              |
| `caomei_auth_verification`       | 验证码信息                |
| `caomei_auth_two_factor`         | 双因子认证信息            |
| `caomei_auth_oauth_application`  | OAuth 应用信息            |
| `caomei_auth_oauth_access_token` | OAuth 访问令牌            |
| `caomei_auth_oauth_consent`      | OAuth 授权同意            |
| `caomei_auth_sso_provider`       | SSO 提供者配置            |

## 连接测试

### 使用 CLI 工具测试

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

### 使用应用测试

启动草梅 Auth 应用，查看日志输出：

```bash
pnpm dev
```

正常情况下应该看到类似以下的日志：

```
✓ 数据库连接成功
✓ 数据库表初始化完成
✓ 应用启动完成: http://localhost:3000
```

## 性能优化

### 索引优化

项目的 SQL 脚本已包含必要的索引。如需额外优化，可参考以下建议：

```sql
-- PostgreSQL 示例
CREATE INDEX CONCURRENTLY idx_user_email_lookup ON caomei_auth_user(email) WHERE email_verified = true;
CREATE INDEX CONCURRENTLY idx_session_active ON caomei_auth_session(user_id, expires_at) WHERE expires_at > NOW();

-- MySQL 示例
CREATE INDEX idx_user_email_lookup ON caomei_auth_user(email, email_verified);
CREATE INDEX idx_session_active ON caomei_auth_session(user_id, expires_at);
```

### 连接池配置

对于生产环境，建议配置适当的连接池：

```env
# PostgreSQL 连接池示例
DATABASE_URL=postgresql://user:pass@localhost:5432/db?pool_min=5&pool_max=20&pool_timeout=30

# MySQL 连接池示例
DATABASE_URL=mysql://user:pass@localhost:3306/db?pool_min=5&pool_max=20&pool_timeout=30000
```

## 备份策略

### PostgreSQL 备份

```bash
# 完整备份
pg_dump -U caomei_auth -d caomei_auth -f backup_$(date +%Y%m%d_%H%M%S).sql

# 仅数据备份
pg_dump -U caomei_auth -d caomei_auth --data-only -f data_backup_$(date +%Y%m%d_%H%M%S).sql

# 自动化备份脚本
cat > backup_postgres.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/var/backups/caomei-auth"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
mkdir -p $BACKUP_DIR
pg_dump -U caomei_auth -d caomei_auth -f $BACKUP_DIR/backup_$TIMESTAMP.sql
# 保留最近7天的备份
find $BACKUP_DIR -name "backup_*.sql" -mtime +7 -delete
EOF
chmod +x backup_postgres.sh
```

### MySQL 备份

```bash
# 完整备份
mysqldump -u caomei_auth -p caomei_auth > backup_$(date +%Y%m%d_%H%M%S).sql

# 仅数据备份
mysqldump -u caomei_auth -p --no-create-info caomei_auth > data_backup_$(date +%Y%m%d_%H%M%S).sql

# 自动化备份脚本
cat > backup_mysql.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/var/backups/caomei-auth"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
mkdir -p $BACKUP_DIR
mysqldump -u caomei_auth -p caomei_auth > $BACKUP_DIR/backup_$TIMESTAMP.sql
# 保留最近7天的备份
find $BACKUP_DIR -name "backup_*.sql" -mtime +7 -delete
EOF
chmod +x backup_mysql.sh
```

### SQLite 备份

```bash
# SQLite 备份（简单复制）
cp database/caomei-auth.sqlite database/backup_$(date +%Y%m%d_%H%M%S).sqlite

# 使用 SQLite 命令备份
sqlite3 database/caomei-auth.sqlite ".backup database/backup_$(date +%Y%m%d_%H%M%S).sqlite"
```

## 故障排除

### 常见错误及解决方案

#### 1. 连接被拒绝

**错误信息**: `connection refused` 或 `could not connect`

**解决方案**:

-   检查数据库服务是否运行
-   验证连接信息（主机、端口、用户名、密码）
-   检查防火墙设置

#### 2. 认证失败

**错误信息**: `authentication failed` 或 `access denied`

**解决方案**:

-   验证用户名和密码
-   检查用户权限
-   确认主机访问权限

#### 3. 数据库不存在

**错误信息**: `database does not exist`

**解决方案**:

-   手动创建数据库
-   检查数据库名称是否正确

#### 4. 表不存在

**错误信息**: `table does not exist`

**解决方案**:

-   运行数据库初始化脚本
-   检查表前缀配置

#### 5. 字符集问题（MySQL）

**错误信息**: `Incorrect string value` 或乱码

**解决方案**:

```sql
-- 修改数据库字符集
ALTER DATABASE caomei_auth CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 修改表字符集
ALTER TABLE caomei_auth_user CONVERT TO CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 日志分析

开启详细的数据库日志可以帮助诊断问题：

**PostgreSQL:**

```bash
# 编辑 postgresql.conf
log_statement = 'all'
log_min_error_statement = error
```

**MySQL:**

```bash
# 编辑 my.cnf
general_log = 1
general_log_file = /var/log/mysql/general.log
slow_query_log = 1
slow_query_log_file = /var/log/mysql/slow.log
```

## 迁移指南

### 从 SQLite 迁移到 PostgreSQL

1. **导出数据**:

    ```bash
    sqlite3 database/caomei-auth.sqlite .dump > sqlite_dump.sql
    ```

2. **转换格式**:

    ```bash
    # 使用工具转换或手动调整 SQL 语法
    # 主要差异：数据类型、自增字段、布尔值等
    ```

3. **导入 PostgreSQL**:
    ```bash
    psql -U caomei_auth -d caomei_auth -f converted_dump.sql
    ```

### 从 MySQL 迁移到 PostgreSQL

1. **导出数据**:

    ```bash
    mysqldump -u caomei_auth -p --compatible=postgresql caomei_auth > mysql_dump.sql
    ```

2. **调整语法**:

    ```bash
    # 调整数据类型、引号、序列等
    sed -i 's/`//g' mysql_dump.sql
    # 其他必要的语法调整...
    ```

3. **导入 PostgreSQL**:
    ```bash
    psql -U caomei_auth -d caomei_auth -f mysql_dump.sql
    ```

### better-auth 1.7 结构升级（PostgreSQL）

从 better-auth 1.6 升级到 1.7 后，OAuth Provider 与 Two-Factor 的表结构发生变化。生产环境使用 `synchronize: false`，不会自动改表，典型报错：

- `relation "caomei_auth_oauth_refresh_token" does not exist`
- `column OAuthAccessToken.token does not exist`
- `Property "failedVerificationCount" was not found in "TwoFactor"`

迁移脚本：`database/postgres/2026-11-06-better-auth-1-7-oauth.sql`。

**执行前**（必须）：

```bash
pg_dump -Fc -d "$DATABASE_URL" -f backup_before_better_auth_1_7.dump
```

**执行**（建议维护窗口内，单事务）：

```bash
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 \
  -f database/postgres/2026-11-06-better-auth-1-7-oauth.sql
```

脚本行为：

- `oauth_application` → `oauth_client`，字段重映射，组合字段转 JSON 数组；
- 旧 `oauth_access_token` 重建为 1.7 结构，`refresh_token` 拆到 `oauth_refresh_token`，`refresh_id` 关联；
- `oauth_consent` 重建，保留行数据；
- 新建 `oauth_client_resource` / `oauth_resource` / `oauth_client_assertion` / `jwks`（已存在则跳过）；
- `two_factor` 增加 `verified` / `failed_verification_count` / `locked_until`；
- **不删除数据**：旧表整体移动到 `legacy_better_auth_1_7_20261106` schema，可随时回滚或核对。

注意：

- 表前缀默认 `caomei_auth_`；若设置了 `DATABASE_ENTITY_PREFIX`，执行前需同步替换脚本中的表名与索引名。
- 旧明文令牌与 client secret 会转换为 better-auth 1.7 的 SHA-256 base64url 哈希；已经是 43 位 base64url 的值视为已哈希，保持不变。若旧部署使用了其他哈希算法，需先人工核对再执行。
- 脚本可重复执行，已迁移的部分会跳过。

**验证**：

1. 重新部署后登录、2FA、OAuth 授权、back-channel logout 不再出现上述报错；
2. `select count(*)` 核对迁移前后行数一致；
3. 确认无误后再删除旧 schema：
   `DROP SCHEMA legacy_better_auth_1_7_20261106 CASCADE;`

**回滚**：停止写入后用备份恢复，或把 legacy schema 中的表移回 `public`（需先删除迁移后的新表，且会丢失迁移后产生的新数据）。

### 用户语言偏好列 `user.locale`（2026-11-16）

i18n 全量落地后新增 `locale VARCHAR(16) NULL`（默认 `NULL`），用于异步邮件按用户偏好选择语言。开发 / 测试环境的 `synchronize` 会自动加列；生产环境 `synchronize: false`，升级到含该字段的版本前需手工执行：

```sql
-- PostgreSQL
ALTER TABLE caomei_auth_user ADD COLUMN IF NOT EXISTS locale varchar(16) NULL;

-- MySQL
ALTER TABLE caomei_auth_user ADD COLUMN locale VARCHAR(16) NULL;

-- SQLite（ALTER TABLE 一次只能加一列，重复执行会报 duplicate column，可忽略）
ALTER TABLE caomei_auth_user ADD COLUMN locale VARCHAR(16);
```

`database/{sqlite,mysql,postgres}/create.sql` 已同步该列，新装环境无需额外操作。旧用户该列为 `NULL`，邮件回退默认语言，登录不受影响。

## 最佳实践

1. **定期备份**: 建立自动化备份机制
2. **监控性能**: 使用数据库监控工具
3. **安全配置**: 使用强密码、限制访问、启用 SSL
4. **版本控制**: 跟踪数据库 schema 变更
5. **测试环境**: 在测试环境验证变更后再应用到生产环境

### 用户时区偏好列 `user.timezone`（2026-11-16）

阶段 6 新增 `timezone VARCHAR(64) NULL`（IANA 名称，如 `Asia/Shanghai`；默认 `NULL` 表示跟随浏览器时区）。开发 / 测试环境的 `synchronize` 会自动加列；生产环境 `synchronize: false`，升级前需手工执行：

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

## 登录事件清理脚本（多方言）

`scripts/maintenance/prune-login-events.mjs` 按保留期删除登录事件，默认 dry-run：

```bash
# 预览（不删除）
node scripts/maintenance/prune-login-events.mjs --days=90
# 确认删除
node scripts/maintenance/prune-login-events.mjs --days=90 --confirm
```

- **方言选择**：`DATABASE_TYPE=sqlite|mysql|postgres`；SQLite 用 `DATABASE_PATH`（或 `--database=<path>`，该参数只对 SQLite 生效），MySQL / PostgreSQL 用 `DATABASE_URL`。
- **必须与 app 同环境执行**：MySQL 的 `created_at` 是 `DATETIME`，截止时间由 mysql2 按 `DATABASE_TIMEZONE` 序列化；脚本已继承该变量与 `DATABASE_SSL`（并继承 `DATABASE_SSL_CA` / `DATABASE_SSL_REJECT_UNAUTHORIZED` 的同一 TLS 默认校验口径），但若在宿主机而非容器内运行，仍需保证 `TZ` / `DATABASE_TIMEZONE` 与 app 一致，否则会以偏移的截止时间删除（可能删掉仍在保留期内的事件）。`DATABASE_TIMEZONE` 需使用 mysql2 支持的格式（`local` / `Z` / `±HH:MM`），IANA 名会被静默回落。
- **语义**：`created_at < cutoff`，截止时刻等值保留；`--days` 经 `LOGIN_EVENT_RETENTION_DAYS` 同口径夹取（1–3650，非法回落 90）。
- **执行前**：先跑 dry-run 看 `candidates`；大量积压时单条 `DELETE` 可能长时间持锁（MySQL）或产生死元组（PostgreSQL），建议低峰执行，必要时先备份。
- 服务端另有惰性清理（管理端统计查询触发，1 小时节流），脚本用于备份前清 PII 或下调保留期后立即生效。

## 相关链接

-   [PostgreSQL 官方文档](https://www.postgresql.org/docs/)
-   [MySQL 官方文档](https://dev.mysql.com/doc/)
-   [SQLite 官方文档](https://www.sqlite.org/docs.html)
-   [TypeORM 文档](https://typeorm.io/)
