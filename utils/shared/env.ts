import { parse } from 'better-bytes'
import { ms } from 'ms'
import { resolveCoolingOffHours } from './cooling-off'
import { parseSsoAdminAllowlist, parseSsoAdminAttributeGrant } from './sso-admin-role'
import { resolveDatabaseSslRejectUnauthorized } from './database-tls'
/**
 * 基础配置
 * 包含服务器基本设置、备案信息等
 */
// 雪花算法机器 ID。默认为进程 ID 对 1024 取余数，也可以手动指定
export const MACHINE_ID = Number(process.env.MACHINE_ID || import.meta.server ? process.pid % 1024 : 0)
// Better Auth 的基础 URL
export const AUTH_BASE_URL = process.env.NUXT_PUBLIC_AUTH_BASE_URL || import.meta.env.NUXT_PUBLIC_AUTH_BASE_URL || ''
// 联系邮箱
export const CONTACT_EMAIL = import.meta.env.NUXT_PUBLIC_CONTACT_EMAIL
// ICP备案号
export const ICP_BEIAN_NUMBER = import.meta.env.NUXT_PUBLIC_ICP_BEIAN_NUMBER
// 公安备案号
export const PUBLIC_SECURITY_BEIAN_NUMBER = import.meta.env.NUXT_PUBLIC_PUBLIC_SECURITY_BEIAN_NUMBER
// 用于加密、签名和哈希的密钥。生产环境必须设置
export const AUTH_SECRET = process.env.AUTH_SECRET || process.env.BETTER_AUTH_SECRET || ''
/**
 * 可信反向代理网段（逗号分隔的 IP / CIDR）。
 *
 * 只有直接连接方（socket 地址）落在这些网段时，才采信 `x-forwarded-for`；
 * 否则一律使用 socket 地址，避免客户端自行伪造来源 IP 绕过限流。
 * 默认覆盖回环与 RFC1918 私有网段，匹配 Docker / 同机 Nginx 的常见部署。
 * 显式设为空字符串等价于「不信任任何代理」。
 */
const DEFAULT_TRUSTED_PROXIES = '127.0.0.1/32,::1/128,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16'
export const TRUSTED_PROXIES = (process.env.TRUSTED_PROXIES ?? DEFAULT_TRUSTED_PROXIES)
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean)
/** 单个可信 IP 每日最多触发的发送类请求数（邮箱 / 短信验证码、魔法链接等） */
export const AUTH_SEND_IP_DAILY_LIMIT = Number(process.env.AUTH_SEND_IP_DAILY_LIMIT || '10')
// 应用名称
export const APP_NAME = process.env.NUXT_PUBLIC_APP_NAME || import.meta.env.NUXT_PUBLIC_APP_NAME || '草梅Auth'

/**
 * OAuth 开发回环开关（阶段 25 D115 / M3.2）：默认关闭。
 *
 * 开启后仅放行 `http://localhost[:port]` / `127.0.0.1` / `[::1]` 的 web 回调，
 * 供本地联调；纯 HTTP 会暴露授权码，生产部署必须保持关闭。
 */
export const OAUTH_DEV_ALLOW_INSECURE_REDIRECT_URI = process.env.OAUTH_DEV_ALLOW_INSECURE_REDIRECT_URI === 'true'
// 是否写入日志到文件
export const LOGFILES = process.env.LOGFILES === 'true'
// 日志等级
export const LOG_LEVEL = process.env.LOG_LEVEL || (process.env.NODE_ENV === 'development' ? 'silly' : 'http')
// 日志文件目录
export const LOG_DIR = process.env.LOG_DIR || 'logs'

// Axiom 日志配置
export const AXIOM_DATASET_NAME = process.env.AXIOM_DATASET_NAME
export const AXIOM_API_TOKEN = process.env.AXIOM_API_TOKEN

/**
 * 密码强度配置
 * 允许通过环境变量设置密码强度要求
 */
// 密码强度级别：weak, medium, strong, very_strong，默认为 strong
export const PASSWORD_STRENGTH_LEVEL = import.meta.env.NUXT_PUBLIC_PASSWORD_STRENGTH_LEVEL || 'strong'

/**
 * 文件上传配置
 * 包含文件上传大小限制、每日限额等设置
 */
// 存储类型，可选值：s3, vercel-blob
export const STORAGE_TYPE = process.env.STORAGE_TYPE || ''
// 文件名前缀
export const BUCKET_PREFIX = process.env.BUCKET_PREFIX || ''
// 最大允许上传的文件大小，默认 4.5 MiB
export const MAX_UPLOAD_SIZE_TEXT = process.env.NUXT_PUBLIC_MAX_UPLOAD_SIZE || import.meta.env.NUXT_PUBLIC_MAX_UPLOAD_SIZE || '4.5MiB'
export const MAX_UPLOAD_SIZE = Number(parse(MAX_UPLOAD_SIZE_TEXT))
// 限流时间窗口（默认1天）
export const UPLOAD_LIMIT_WINDOW = Number(process.env.UPLOAD_LIMIT_WINDOW || ms('1d') / 1000)
// 文件上传每日限制
export const UPLOAD_DAILY_LIMIT = Number(process.env.UPLOAD_DAILY_LIMIT || '100')
// 单个用户每日上传文件限制
export const UPLOAD_SINGLE_USER_DAILY_LIMIT = Number(process.env.UPLOAD_SINGLE_USER_DAILY_LIMIT || '5')

// S3 相关配置
export const S3_BASE_URL = process.env.S3_BASE_URL
export const S3_REGION = process.env.S3_REGION
export const S3_BUCKET_NAME = process.env.S3_BUCKET_NAME
export const S3_ACCESS_KEY_ID = process.env.S3_ACCESS_KEY_ID
export const S3_SECRET_ACCESS_KEY = process.env.S3_SECRET_ACCESS_KEY
export const S3_ENDPOINT = process.env.S3_ENDPOINT
// Vercel Blob 配置
export const VERCEL_BLOB_TOKEN = process.env.VERCEL_BLOB_TOKEN
export const BLOB_READ_WRITE_TOKEN = process.env.BLOB_READ_WRITE_TOKEN

/**
 * Demo 模式配置
 */
// 是否启用Demo模式
export const DEMO_MODE = process.env.NUXT_PUBLIC_DEMO_MODE === 'true' || process.env.DEMO_MODE === 'true' || import.meta.env.NUXT_PUBLIC_DEMO_MODE === 'true'
// Demo账号密码
export const DEMO_PASSWORD = process.env.DEMO_PASSWORD || 'Demo@123456'

/**
 * 数据库配置
 * 支持 SQLite、MySQL、PostgreSQL
 */
// 数据库类型：sqlite, mysql, postgres
export const DATABASE_TYPE = DEMO_MODE ? 'sqlite' : (process.env.DATABASE_TYPE || 'sqlite')
// 数据库连接 URL (MySQL和PostgreSQL使用)
export const DATABASE_URL = process.env.DATABASE_URL
// SQLite 数据库路径 (仅SQLite使用)
export const DATABASE_PATH = DEMO_MODE ? ':memory:' : (process.env.DATABASE_PATH || 'database/caomei-auth.sqlite')
// 是否启用 SSL 连接 (true/false)
export const DATABASE_SSL = process.env.DATABASE_SSL === 'true'
// 数据库服务端 CA 证书（PEM 文本，可换行）
export const DATABASE_SSL_CA = process.env.DATABASE_SSL_CA
/**
 * 是否校验证书链（SF-06 兼容默认；2026-12-29 按用户指示回滚方案 A 的默认收紧）。
 *
 * 未显式设置时取 `Boolean(DATABASE_SSL_CA)`：提供 CA 默认校验；未提供 CA 默认不校验以兼容自签 / 内部 CA 部署
 * （方案 A 曾默认 true，导致生产自签数据库连接失败）。显式设置时仅精确 `'false'` 关闭校验，
 * 其余值（含空串、大小写变体、`'0'`）按校验处理。
 */
export const DATABASE_SSL_REJECT_UNAUTHORIZED = resolveDatabaseSslRejectUnauthorized(
    process.env.DATABASE_SSL_REJECT_UNAUTHORIZED,
    process.env.DATABASE_SSL_CA,
)
// 数据库字符集 (仅MySQL使用)
export const DATABASE_CHARSET = process.env.DATABASE_CHARSET || 'utf8_general_ci'
// 数据库时区 (仅MySQL使用)
export const DATABASE_TIMEZONE = process.env.DATABASE_TIMEZONE || 'local'
// 数据库表前缀
export const DATABASE_ENTITY_PREFIX = process.env.DATABASE_ENTITY_PREFIX || 'caomei_auth_'

/**
 * Redis配置（可选）
 */
// Redis 连接地址
export const REDIS_URL = process.env.REDIS_URL


// 是否启用用户名登录功能
export const USERNAME_ENABLED = process.env.NUXT_PUBLIC_USERNAME_ENABLED === 'true'

/**
 * 短信服务配置
 * 支持 Spug、Twilio 等短信平台，如有需要，可在issue或discussion中提出其他渠道，会看情况适配
 */
// 是否启用短信发送功能（包含注册、登录、绑定、找回密码等页面）
const phoneEnabledSource = process.env.NUXT_PUBLIC_PHONE_ENABLED ?? import.meta.env.NUXT_PUBLIC_PHONE_ENABLED as string | undefined
export const PHONE_ENABLED = phoneEnabledSource === 'true'
// 短信发件渠道：spug, twilio
export const PHONE_CHANNEL = process.env.PHONE_CHANNEL || ''

// 短信发件人名称，默认使用 应用名称
export const PHONE_SENDER_NAME = process.env.PHONE_SENDER_NAME || APP_NAME || '草梅Auth'
// 短信验证码有效时间（秒）
export const PHONE_EXPIRES_IN = Number(process.env.PHONE_EXPIRES_IN || 300)
// 短信验证码每日发送上限（全局限制）
export const PHONE_DAILY_LIMIT = Number(process.env.PHONE_DAILY_LIMIT || 100)
// 单个手机号每日验证码发送上限
export const PHONE_SINGLE_USER_DAILY_LIMIT = Number(process.env.PHONE_SINGLE_USER_DAILY_LIMIT || 3)
// 限流时间窗口
export const PHONE_LIMIT_WINDOW = Number(process.env.PHONE_LIMIT_WINDOW || ms('1d') / 1000)

// Spug短信模板ID，在Spug短信模板配置中获取
export const SPUG_TEMPLATE_ID = process.env.SPUG_TEMPLATE_ID || process.env.PHONE_SPUG_TEMPLATE_ID || ''

/**
 * Twilio 短信配置
 */
// Twilio Account SID
export const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID || ''
// Twilio Auth Token
export const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN || ''
// Twilio 发送号码
export const TWILIO_PHONE_NUMBER = process.env.TWILIO_PHONE_NUMBER || ''

// 是否要求邮箱验证。若启用，则用户必须在登录前验证他们的邮箱。仅在使用邮箱密码登录时生效。
export const EMAIL_REQUIRE_VERIFICATION = process.env.EMAIL_REQUIRE_VERIFICATION === 'true'
/**
 * 邮件服务配置
 * SMTP 服务器配置和邮件发送限制
 */
// SMTP 服务器地址
export const EMAIL_HOST = process.env.EMAIL_HOST
// SMTP 服务器端口
export const EMAIL_PORT = Number(process.env.EMAIL_PORT) || 587
// 是否使用SSL连接邮件服务器
export const EMAIL_SECURE = process.env.EMAIL_SECURE === 'true'
// 邮件发送者地址
export const EMAIL_USER = process.env.EMAIL_USER
// 邮件发送者密码
export const EMAIL_PASS = process.env.EMAIL_PASS
// 默认邮件发送者名称和地址
export const EMAIL_FROM = process.env.EMAIL_FROM
// 邮箱验证码每日发送上限（全局限制）
export const EMAIL_DAILY_LIMIT = Number(process.env.EMAIL_DAILY_LIMIT || 100)
// 单个邮箱每日验证码发送上限
export const EMAIL_SINGLE_USER_DAILY_LIMIT = Number(process.env.EMAIL_SINGLE_USER_DAILY_LIMIT || 5)
// 限流时间窗口
export const EMAIL_LIMIT_WINDOW = Number(process.env.EMAIL_LIMIT_WINDOW || ms('1d') / 1000)
// 邮件验证码有效时间（秒）
export const EMAIL_EXPIRES_IN = Number(process.env.EMAIL_EXPIRES_IN || 300)

// 换邮箱冷静期（小时）；默认 24，上限 72，越界回退默认（阶段 10 D5）
export const CHANNEL_CHANGE_COOLING_OFF_HOURS = resolveCoolingOffHours(process.env.CHANNEL_CHANGE_COOLING_OFF_HOURS)

// 匿名和临时邮箱配置
export const ANONYMOUS_EMAIL_DOMAIN_NAME = process.env.ANONYMOUS_EMAIL_DOMAIN_NAME || 'anonymous.com'
export const TEMP_EMAIL_DOMAIN_NAME = process.env.TEMP_EMAIL_DOMAIN_NAME || 'example.com'

/**
 * 社交登录配置
 */
// 匿名登录配置。如果启用，则允许用户不填写用户名、密码、邮箱的情况下即可直接登录
export const ANONYMOUS_LOGIN_ENABLED = process.env.ANONYMOUS_LOGIN_ENABLED === 'true'
// GitHub 配置
export const GITHUB_CLIENT_ID = process.env.GITHUB_CLIENT_ID
export const GITHUB_CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET
// Google 配置
export const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID
export const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET
// Microsoft 配置
export const MICROSOFT_CLIENT_ID = process.env.MICROSOFT_CLIENT_ID
export const MICROSOFT_CLIENT_SECRET = process.env.MICROSOFT_CLIENT_SECRET
// Discord 配置
export const DISCORD_CLIENT_ID = process.env.DISCORD_CLIENT_ID
export const DISCORD_CLIENT_SECRET = process.env.DISCORD_CLIENT_SECRET
// Facebook 配置
export const FACEBOOK_CLIENT_ID = process.env.FACEBOOK_CLIENT_ID
export const FACEBOOK_CLIENT_SECRET = process.env.FACEBOOK_CLIENT_SECRET
export const FACEBOOK_SCOPES = process.env.FACEBOOK_SCOPES?.split(',').map((e) => e.trim()).filter(Boolean) || []
export const FACEBOOK_FIELDS = process.env.FACEBOOK_FIELDS?.split(',').map((e) => e.trim()).filter(Boolean) || []
export const FACEBOOK_CONFIG_ID = process.env.FACEBOOK_CONFIG_ID
// 微博配置
export const WEIBO_CLIENT_ID = process.env.WEIBO_CLIENT_ID
export const WEIBO_CLIENT_SECRET = process.env.WEIBO_CLIENT_SECRET
export const WEIBO_SCOPES = process.env.WEIBO_SCOPES?.split(',').map((e) => e.trim()).filter(Boolean) || []
// QQ 配置
export const QQ_CLIENT_ID = process.env.QQ_CLIENT_ID
export const QQ_CLIENT_SECRET = process.env.QQ_CLIENT_SECRET
export const QQ_USE_UNIONID = process.env.QQ_USE_UNIONID === 'true'
// Apple 配置
export const APPLE_CLIENT_ID = process.env.APPLE_CLIENT_ID
export const APPLE_CLIENT_SECRET = process.env.APPLE_CLIENT_SECRET
export const APPLE_APP_BUNDLE_IDENTIFIER = process.env.APPLE_APP_BUNDLE_IDENTIFIER
// Twitter 配置
export const TWITTER_CLIENT_ID = process.env.TWITTER_CLIENT_ID
export const TWITTER_CLIENT_SECRET = process.env.TWITTER_CLIENT_SECRET
// 微信配置
export const WECHAT_CLIENT_ID = process.env.WECHAT_CLIENT_ID
export const WECHAT_CLIENT_SECRET = process.env.WECHAT_CLIENT_SECRET
// 抖音配置
export const DOUYIN_CLIENT_ID = process.env.DOUYIN_CLIENT_ID
export const DOUYIN_CLIENT_SECRET = process.env.DOUYIN_CLIENT_SECRET

/**
 * 管理员配置
 */
// 管理员用户ID列表
export const ADMIN_USER_IDS = process.env.ADMIN_USER_IDS?.split(',').map((e) => e.trim()).filter(Boolean) || []

/**
 * 验证码配置
 * 支持 Google reCAPTCHA、Cloudflare Turnstile、hCaptcha

 */
// 验证码提供商类型，可选值：google-recaptcha, cloudflare-turnstile, hcaptcha
export const CAPTCHA_PROVIDER = (process.env.NUXT_PUBLIC_CAPTCHA_PROVIDER || import.meta.env.NUXT_PUBLIC_CAPTCHA_PROVIDER) as 'google-recaptcha' | 'cloudflare-turnstile' | 'hcaptcha' | undefined

// Google reCAPTCHA 配置
export const RECAPTCHA_SECRET_KEY = process.env.RECAPTCHA_SECRET_KEY
export const RECAPTCHA_SITE_KEY = process.env.NUXT_PUBLIC_RECAPTCHA_SITE_KEY || import.meta.env.NUXT_PUBLIC_RECAPTCHA_SITE_KEY
// reCAPTCHA v3 最小得分阈值，默认 0.5
export const RECAPTCHA_MIN_SCORE = Number(process.env.RECAPTCHA_MIN_SCORE || '0.5')

// Cloudflare Turnstile 配置
export const TURNSTILE_SECRET_KEY = process.env.TURNSTILE_SECRET_KEY
export const TURNSTILE_SITE_KEY = process.env.NUXT_PUBLIC_TURNSTILE_SITE_KEY || import.meta.env.NUXT_PUBLIC_TURNSTILE_SITE_KEY

// hCaptcha 配置
export const HCAPTCHA_SECRET_KEY = process.env.HCAPTCHA_SECRET_KEY
export const HCAPTCHA_SITE_KEY = process.env.NUXT_PUBLIC_HCAPTCHA_SITE_KEY || import.meta.env.NUXT_PUBLIC_HCAPTCHA_SITE_KEY

// 反馈配置
export const FEEDBACK_URL = process.env.NUXT_PUBLIC_FEEDBACK_URL || import.meta.env.NUXT_PUBLIC_FEEDBACK_URL || ''

/**
 * 2FA 覆盖收紧（阶段 11）
 *
 * 逐通道显式开关，缺省全部开启；非法值回落默认并告警。
 * 关闭单通道等价回退到「仅凭据登录触发 2FA」，不需要回滚代码。
 */
export function parseBooleanFlag(value: string | undefined, fallback: boolean, name = 'flag'): boolean {
    if (value === undefined || value.trim() === '') {
        return fallback
    }
    const normalized = value.trim().toLowerCase()
    if (['1', 'true', 'yes', 'on'].includes(normalized)) {
        return true
    }
    if (['0', 'false', 'no', 'off'].includes(normalized)) {
        return false
    }
    console.warn(`[env] 无法解析 ${name}="${value}"，回落默认值 ${fallback}`)
    return fallback
}

export const TWO_FACTOR_COVERAGE = {
    emailOtp: parseBooleanFlag(process.env.TWO_FACTOR_COVERAGE_EMAIL_OTP, true, 'TWO_FACTOR_COVERAGE_EMAIL_OTP'),
    phoneOtp: parseBooleanFlag(process.env.TWO_FACTOR_COVERAGE_PHONE_OTP, true, 'TWO_FACTOR_COVERAGE_PHONE_OTP'),
    magicLink: parseBooleanFlag(process.env.TWO_FACTOR_COVERAGE_MAGIC_LINK, true, 'TWO_FACTOR_COVERAGE_MAGIC_LINK'),
    emailVerification: parseBooleanFlag(process.env.TWO_FACTOR_COVERAGE_EMAIL_VERIFICATION, true, 'TWO_FACTOR_COVERAGE_EMAIL_VERIFICATION'),
    social: parseBooleanFlag(process.env.TWO_FACTOR_COVERAGE_SOCIAL, true, 'TWO_FACTOR_COVERAGE_SOCIAL'),
    sso: parseBooleanFlag(process.env.TWO_FACTOR_COVERAGE_SSO, true, 'TWO_FACTOR_COVERAGE_SSO'),
}


/** 外部请求超时上限（32 位有符号定时器上限，超过后 Node 定时器会溢出） */
export const MAX_TIMEOUT_MS = 2_147_483_647

/**
 * 解析外部请求显式超时（毫秒）。
 *
 * 取整后须落在 1..MAX_TIMEOUT_MS 之间；空串 / 非数字 / 小于 1 / 超过上限一律回落默认值，
 * 避免未配置或误配时退化为无限等待、立即中止或 RangeError。
 */
export function parsePositiveTimeoutMs(value: string | undefined, fallback: number): number {
    if (value === undefined || value.trim() === '') {
        return fallback
    }
    const parsed = Math.floor(Number(value))
    return Number.isFinite(parsed) && parsed >= 1 && parsed <= MAX_TIMEOUT_MS ? parsed : fallback
}

/** 邮件发送超时（连接 / 问候 / 空闲），默认 15s */
export const EMAIL_TIMEOUT_MS = parsePositiveTimeoutMs(process.env.EMAIL_TIMEOUT_MS, 15_000)
/** 短信发送超时，默认 15s */
export const SMS_TIMEOUT_MS = parsePositiveTimeoutMs(process.env.SMS_TIMEOUT_MS, 15_000)
/** 对象存储上传超时，默认 30s */
export const STORAGE_TIMEOUT_MS = parsePositiveTimeoutMs(process.env.STORAGE_TIMEOUT_MS, 30_000)

/**
 * SSO 属性直授管理员策略（SF-03，2026-12-28 用户确认默认策略 A）。
 *
 * 默认 disabled：不按 IdP 部门 / 职位属性自动授 admin；allowlist 需显式配置白名单；
 * legacy 仅作迁移过渡（启动告警）。非法取值回落 disabled 并由启动守卫告警 / 严格模式拒绝启动。
 */
const ssoAdminAttributeGrant = parseSsoAdminAttributeGrant(process.env.SSO_ADMIN_ATTRIBUTE_GRANT)
export const SSO_ADMIN_ATTRIBUTE_GRANT = ssoAdminAttributeGrant.mode
export const SSO_ADMIN_ATTRIBUTE_GRANT_INVALID = ssoAdminAttributeGrant.invalid
/** 部门白名单（仅 allowlist 模式生效，逗号分隔，精确匹配、大小写不敏感） */
export const SSO_ADMIN_DEPARTMENT_ALLOWLIST = parseSsoAdminAllowlist(process.env.SSO_ADMIN_DEPARTMENT_ALLOWLIST)
/** 职位白名单（仅 allowlist 模式生效，逗号分隔，精确匹配、大小写不敏感） */
export const SSO_ADMIN_JOB_TITLE_ALLOWLIST = parseSsoAdminAllowlist(process.env.SSO_ADMIN_JOB_TITLE_ALLOWLIST)

/**
 * 接口指纹最小化（SF-10，2026-12-28 用户确认按最小化建议执行）。
 * - `API_EXPOSE_VERSION`：默认 false（`/api` 不返回版本号）；显式 `true` 恢复 `data.version`。
 * - `SOCIAL_PROVIDERS_ALLOW_ANONYMOUS_DISABLED`：默认 false（匿名请求忽略 `includeDisabled`，
 *   仅非匿名有效登录会话可枚举未启用渠道）；显式 `true` 恢复旧行为。
 */
export const API_EXPOSE_VERSION = process.env.API_EXPOSE_VERSION === 'true'
export const SOCIAL_PROVIDERS_ALLOW_ANONYMOUS_DISABLED = process.env.SOCIAL_PROVIDERS_ALLOW_ANONYMOUS_DISABLED === 'true'
