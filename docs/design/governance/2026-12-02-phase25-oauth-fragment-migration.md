# 2026-12-02 阶段 25 M2.3：OAuth 回调 fragment 迁移手册

> 适用对象：草梅 Auth 的 OAuth 客户端所有者与部署维护者。
> 背景与决策：见 [阶段 25 范围登记](./2026-12-02-phase25-registration.md) 的 D114。上游授权端点在注册 / 授权时对含 `#` 的 `redirect_uri` 直接判 `invalid_redirect`，这些客户端已无法完成授权，属于存量数据卫生问题。
> 本手册**不自动删除数据**：盘点脚本只读，清理需所有者确认后执行。

## 1. 盘点

只读脚本（阶段 25 M2.1）：

```bash
# 默认 dry-run，按原始字符串是否含 # 判定（与上游一致）
node scripts/maintenance/audit-oauth-fragment-redirects.mjs --dry-run

# 输出 JSON，便于存档与复算
node scripts/maintenance/audit-oauth-fragment-redirects.mjs --json

# SQLite 指定库文件；MySQL / PostgreSQL 用 DATABASE_TYPE + DATABASE_URL
node scripts/maintenance/audit-oauth-fragment-redirects.mjs --database=database/caomei-auth.sqlite
DATABASE_TYPE=postgres DATABASE_URL=postgresql://... node scripts/maintenance/audit-oauth-fragment-redirects.mjs
```

输出中的 `fragment client=... name=... uri=...` 即待处理清单；`invalid` 行表示地址本身无法解析，需人工判断。管理端应用列表也会对含 fragment 的客户端显示警示标记（阶段 25 M2.2）。

## 2. 备份

1. 导出待处理客户端的当前状态（`id`、`client_id`、`name`、`redirect_uris`、`updated_at`），保留为迁移前快照。
2. 按部署形态做数据库备份：SQLite 复制库文件；MySQL / PostgreSQL 使用 `mysqldump` / `pg_dump` 导出 `oauth_client` 表。
3. 记录迁移前管理端列表截图或清单，便于核对数量。

## 3. 清理

优先在管理端「应用管理 → 编辑应用 → 重定向地址」中删除含 `#` 的地址：新增 / 编辑侧的 `isSafeRedirectUrl` 已拒绝 fragment，保存后即完成迁移。

批量场景可直接改库，但必须先核对告知模板与备份：

- `redirect_uris` 是 JSON 数组文本（如 `["https://a/cb#x","https://b/cb"]`）。
- 只删除原始字符串含 `#` 的元素（含尾随 `#`），保留其余地址与顺序。
- 修改后 `updated_at` 需要同步为新时间，避免审计口径漂移。

SQLite 示例（先 `SELECT` 核对再 `UPDATE`）：

```sql
-- 核对
SELECT client_id, name, redirect_uris FROM caomei_auth_oauth_client
WHERE redirect_uris LIKE '%#%';

-- 更新（示例：手工替换为目标 JSON）
UPDATE caomei_auth_oauth_client
SET redirect_uris = '["https://b/cb"]', updated_at = CURRENT_TIMESTAMP
WHERE client_id = 'YOUR_CLIENT_ID';
```

MySQL / PostgreSQL 的口径相同，仅时间函数不同（`NOW()`）。不要用 `REPLACE(redirect_uris, '#', '')` 这类字符串替换：会把 query 中的编码内容一起改坏。

## 4. 回滚

1. 从备份恢复 `oauth_client` 表（或按第 2 步快照逐行还原 `redirect_uris` / `updated_at`）。
2. 重启应用使注册规则缓存（30 秒 TTL）之外的读取立即生效；无需重建会话。
3. 用第 1 步脚本复核：回滚后 fragment 清单应恢复为迁移前数量。

## 5. 客户端通知模板

```text
主题：请更新 OAuth 回调地址（含 # fragment 的地址已不可用）

您好：

我们检测到贵方应用 {client_name}（client_id: {client_id}）注册的回调地址包含 # fragment：
- {redirect_uri}

按 RFC 6749 §3.1.2，重定向地址不得包含 fragment 组件，授权端点会以 invalid_redirect 拒绝该地址，
当前配置已无法完成授权。请将回调地址改为不带 # 的地址（通常是去掉 # 及其后内容，或改用 query 参数），
并在管理后台更新后回复确认。

如需协助，请回复本邮件并附上新的回调地址。
```

## 6. 验证

- `node scripts/maintenance/audit-oauth-fragment-redirects.mjs --json` 的 `findings` 为空（或仅剩已确认保留项）。
- 管理端应用列表不再出现警示标记。
- 抽一个已迁移客户端走一次完整授权码流程，确认回调成功。
- 记录迁移数量、执行人、执行时间与回滚点，附在阶段 25 收口记录中。
