# SF-11 CSP 覆盖评估与低风险指令增量（2026-12-26）

> **状态**：阶段 42 M3.2 已实施**低风险增量**（CSP 追加 `object-src 'none'` 与 `form-action 'self'`）；完整 CSP（`default-src` / `script-src` / `style-src`）只输出评估与增量方案，不做全站 nonce / hash。
> **归属**：[阶段 42 范围登记](./2026-12-25-phase42-registration.md) M3.2（D251）；来源 [认证面安全审计](./2026-12-07-auth-surface-security-audit.md) SF-11、[backlog §3.1](../../plan/backlog.md#31-安全与合规)。
> **复核触发**：引入构建期 nonce / hash、新增内联脚本 / 样式或第三方脚本、调整 Nuxt / Vercel 部署架构时重评。

## 1. 现状（改动前）

`server/middleware/0-headers.ts` 全站设置：

```text
Content-Security-Policy: frame-ancestors 'none'; base-uri 'self'
```

- 已覆盖：点击劫持（`frame-ancestors 'none'` + `X-Frame-Options: DENY`）、`<base>` 注入（`base-uri 'self'`）。
- 未覆盖：`object-src`（旧式插件 / Flash / PDF 嵌入向量）、`form-action`（表单外发 / 凭据外泄），以及 `script-src` / `style-src` / `default-src`。

## 2. 本次低风险增量

CSP 调整为：

```text
Content-Security-Policy: frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'
```

- `object-src 'none'`：本站不使用 `<object>` / `<embed>` / `<applet>`；阻断插件内容与旧式脚本执行面，不影响任何页面资源加载。
- `form-action 'self'`：登录 / 注册 / 2FA / 安全设置 / Admin / OAuth 同意页表单均由本站页面异步提交到同源 `/api/*`；无跨域 POST 表单（外部 OAuth / 社交跳转走 `window.location` / 链接导航，不受 `form-action` 限制）。代价低且不依赖 nonce。
- **不设置** `default-src` / `script-src` / `style-src` / `img-src` / `connect-src`：避免误伤 Nuxt 内联 payload、Vite 注入样式、字体 / 头像外链与统计脚本；这些需要构建期 nonce / hash 方案。

## 3. 全站 script / style CSP 成本评估（后续方案，不在本阶段实施）

| 维度 | 约束 / 成本 | 影响面 |
| :--- | :--- | :--- |
| Nuxt SSR 内联脚本 | Nuxt 4 输出 `window.__NUXT__` payload 与模块预加载内联脚本；需按请求生成 nonce 或为每页计算 hash | 需在 Nitro 渲染钩子注入 nonce 并同步到 `Content-Security-Policy` 响应头；与现静态化资源缓存冲突 |
| 样式 | `style-src` 若不含 `'unsafe-inline'`，Vue `:style` 动态样式属性与组件库注入的 `style` 标签会被拦截；hash 无法覆盖运行时动态样式 | 需全面替换动态内联样式或保留 `'unsafe-inline'`（收益有限） |
| Vercel / 托管平台 | 响应头在 Nitro 中间件生成可与 SSR nonce 联动；静态资源 / CDN 缓存页面无法使用逐请求 nonce（会迫使降级 hash 或 `'unsafe-inline'`） | Vercel 部署需逐路由验证；`vercel.json` 静态头不能覆盖动态 nonce |
| 第三方脚本 / 样式 | 统计（Clarity、百度统计、Google Analytics、Sentry 等）与 VitePress 文档站构建产物含内联脚本 / 样式；需逐项列白名单或移除（文档站为独立部署，响应头与应用需分别配置，属本应用 CSP 范围外） | 需部署配置盘点；可能造成统计失效 |
| 开发 / 测试 | HMR、Vite dev 注入内联脚本与 `eval`，需按 `NODE_ENV` 区分策略并维护测试基线 | 增加维护成本与误报风险 |

**结论**：全站 `script-src` / `style-src` 需要 nonce 基础设施 + 第三方清单盘点 + 多环境基线，超出本阶段小改动范围；本阶段只落低风险指令，后续若要做，另立专项并先交付评估/试点页 nonce。

## 4. 验证

- `tests/unit/server/middleware/0-headers.spec.ts`：断言新 CSP 精确字符串包含 `object-src 'none'` / `form-action 'self'`，且断言**不含** `script-src` / `style-src` / `default-src`（防止范围越界）。
- 认证 / OAuth / SSO 定向回归：`tests/unit/server/auth/*`、`tests/unit/server/middleware/{0-headers,2-auth}.spec.ts`、`tests/unit/utils/sso-management-paths.spec.ts`、`tests/unit/server/better-auth-sso-contract.spec.ts` 共 13 文件 / 105 用例通过。
- `pnpm typecheck`、`pnpm lint`（0 error / 23 既有 warning）通过。
- `pnpm build` 通过（client 10.19 MB / server 8.82 MB / Nitro 74.99 MB）；构建产物启动冒烟：`GET /api/auth/ok` 200 `{"ok":true}`、`GET /api` 200，实测响应头 `Content-Security-Policy: frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'`。
- 安全规范 `docs/standards/security.md` §3 安全响应头同步新指令口径。
- **V 跳过：无 UI 影响**（仅响应头变化，无页面 / 组件 / 样式改动；无可见 UI 需浏览器验证，真实浏览器表单提交验证留待后续全站 CSP 专项）。

## 5. 回退与后续

- 回退：删除 `object-src 'none'; form-action 'self'` 两段指令即可（恢复旧 CSP）；无数据 / 配置迁移。
- 后续触发条件：引入构建期 nonce / hash、增加内联脚本或第三方脚本、合规要求提升时，按 §3 成本表另立专项评估；本阶段不推进全站 nonce。
