# SF-13 外部请求显式超时（2026-12-25）

> **状态**：阶段 42 M2.2 已实施。邮件 / 短信 / 对象存储 SDK 调用统一使用显式超时，不再依赖库默认值。
> **归属**：[阶段 42 范围登记](./2026-12-25-phase42-registration.md) M2.2；来源 [认证面安全审计](./2026-12-07-auth-surface-security-audit.md) SF-13、[backlog §3.1](../../plan/backlog.md#31-安全与合规)、[安全规范](../../standards/security.md)。

## 1. 背景与范围

- 现状（改动前）：nodemailer 未设置 `connectionTimeout` / `greetingTimeout` / `socketTimeout`；Spug 短信 `fetch` 无 `signal`；Twilio Client 未设 `timeout`；S3 `send` 与 Vercel Blob `put` 未传 `abortSignal`。上游默认值偏长或依赖库实现，外部服务挂起会占用请求与实例资源。
- 范围：仅外部请求超时与错误映射，不改变正常成功路径、不改请求参数与重试策略。

## 2. 环境变量（`utils/shared/env.ts`）

| 变量 | 默认值 | 作用 |
| :--- | ---: | :--- |
| `EMAIL_TIMEOUT_MS` | 15000 | nodemailer `connectionTimeout` / `greetingTimeout` / `socketTimeout` |
| `SMS_TIMEOUT_MS` | 15000 | Spug `fetch` 的 `AbortSignal.timeout`；Twilio Client `timeout` |
| `STORAGE_TIMEOUT_MS` | 30000 | S3 `send(..., { abortSignal })`；Vercel Blob `put(..., { abortSignal })` |

解析规则（`parsePositiveTimeoutMs`）：先向下取整，须落在 `1..2147483647`（32 位定时器上限）之间；空串 / 未设置 / 非数字 / 取整后小于 1 / 超过上限一律回落默认值（避免 0 导致立即中止或 nodemailer 回落默认，超过上限导致 `AbortSignal.timeout` 抛 `RangeError` 或定时器溢出）。`.env.example` 已补充示例（默认注释掉，使用文档默认值）。

## 3. 失败语义

- 超时 / 中断由 `server/utils/external-timeout.ts` 识别：优先结构化字段（`name` 为 `TimeoutError` / `AbortError` / `BlobRequestAbortedError`；`code` 为 `ETIMEDOUT` / `ECONNABORTED` / `UND_ERR_*_TIMEOUT` 等；nodemailer `timeoutType`；精确超时文案 `timed out` / `timeout of Nms exceeded`），并检查有界 `cause` 链（最多 3 层）。不会把 `Invalid timeout parameter` 等业务错误误判为超时。
- 映射结果统一为 `<label> timed out after <ms>ms`，以 `{ cause }` 保留原始错误：
  - 邮件：`sendEmail()` 覆盖 `getTransporter().verify()` 与 `sendMail()` 路径，超时映射为 `Email send timed out after 15000ms`（含 nodemailer `code=ETIMEDOUT` / `timeoutType` 与 `Greeting never received` 文案）。
  - 短信：`Spug SMS request timed out after 15000ms`（含响应体读取阶段）、`Twilio SMS request timed out after 15000ms`（验证码与通用通知两条路径）。
  - 存储：`S3 upload timed out after 30000ms`、`Vercel Blob upload timed out after 30000ms`。
- Vercel Blob 特殊处理：`@vercel/blob@2.9.0` 仅在 `DOMException.name === 'AbortError'` 时中止重试；`AbortSignal.timeout` 抛 `TimeoutError` 会被其默认 10 次退避重试拖延数十分钟。因此改用自有 `AbortController`，到时以 `AbortError` 中止（库立即 `bail(BlobRequestAbortedError)`），并在 `finally` 清理定时器。
- 非超时错误原样重抛（不改变既有错误类型与消息）。
- 不记录任何凭据，日志只记录 `error.message`；正常成功路径返回值与日志字段不变。

## 4. 测试与验证

- 新增 `tests/unit/server/utils/external-timeouts.spec.ts`：环境变量解析边界（缺失 / 空串 / 0 / 负数 / 0.5 小数 / 32 位上限 / 超上限）、超时错误识别（结构化字段、`ETIMEDOUT`、`timeoutType`、有界 cause 链、业务错误不误判）与 cause 保留、邮件 factory 三个 timeout 透传与 `sendEmail()` 超时 / 非超时映射、Spug `fetch` 带 `AbortSignal` 与超时（含响应体读取）/ 非超时分支、Twilio Client `timeout` 选项与超时映射（OTP / 通知）、S3 `send` 的 `abortSignal` 与超时 / 正常 / 非超时分支、Vercel Blob `put` 的 `abortSignal` 与超时 / 正常 / 非超时分支。
- 新增 `tests/unit/server/storage/vercel-blob-timeout.spec.ts`：不 mock `@vercel/blob`，用本地挂起 HTTP 服务 + 小超时验证真实库在 `STORAGE_TIMEOUT_MS` 量级内结束、请求只发出 1 次（不进入默认 10 次退避重试）。
- 既有 `tests/unit/server/sms/providers.spec.ts`、`tests/unit/server/email*.spec.ts`、`tests/unit/server/api/file/upload.post.spec.ts` 保持通过（正常路径未变）。

## 5. 部署与回退

- 无需新增必填配置；默认值直接生效。若某个自建 SMTP / 短信 / 存储服务响应较慢，可显式调大对应变量（如 `EMAIL_TIMEOUT_MS=30000`）。
- 回退：恢复原代码即可，无数据与配置迁移；已设置的超时变量保留无副作用（未读取）。
- 复核触发：出现请求挂起告警、供应商 SDK 升级或新增外部 SDK 调用时，按同一 `external-timeout` 口径接入。
