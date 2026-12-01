/**
 * 视觉层确定性夹具（P4 Admin）。
 *
 * 目标：Admin 页面需要管理员会话、用户 / 应用 / SSO / 登录日志数据；若沿用随机种子或
 * 真实时间，基线会随每次运行漂移。这里把全部 ID、名称、时间、IP、UA 固定下来，
 * 时间以 `VISUAL_FIXED_NOW`（默认 2026-06-15T12:00:00+08:00）为锚点计算。
 *
 * 使用方：
 * - `scripts/testing/prepare-visual-db.mjs` 在视觉服务启动前写入；
 * - `tests/visual/helpers/admin-session.ts` 复用管理员会话 token 与账号约定。
 *
 * 依据：docs/design/governance/2026-11-10-p4-admin-migration-plan.md §3.5。
 */

export const DEFAULT_VISUAL_NOW = '2026-06-15T12:00:00+08:00'

/** 管理员视觉会话 token；测试用同值 + AUTH_SECRET 签名成 cookie，避免每次登录新增会话行。 */
export const VISUAL_ADMIN_SESSION_TOKEN = 'visual-admin-session-token'

/** 视觉服务固定管理员账号（仅用于展示与断言，登录走预置会话）。 */
export const VISUAL_ADMIN_EMAIL = 'visual-admin@example.com'

/**
 * 改绑确认页固定请求 ID（阶段 24 M5.3）。
 *
 * 请求窗口只有 10 分钟（`CHANNEL_CHANGE_EXPIRES_IN_MS`），因此 `createdAt` 必须贴着锚点，
 * 否则页面渲染的是「已过期」分支。视觉层时钟固定在锚点，窗口判定因此确定。
 * 归属 `visual-user-11`（无任何视觉用例登录该账号），不会污染 `/security` 的改绑卡片。
 */
export const VISUAL_CHANNEL_CHANGE_REQUEST_ID = 'visual-channel-change-pending'

const DAY = 86_400_000
const HOUR = 3_600_000

const USER_AGENTS = [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
    'Mozilla/5.0 (Linux; Android 14; SM-G991B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
]

const IP_ADDRESSES = ['203.0.113.10', '203.0.113.24', '198.51.100.8', '192.0.2.16', '192.0.2.88']

const PEOPLE = [
    { id: 'visual-user-admin', name: '视觉管理员', email: VISUAL_ADMIN_EMAIL, username: 'visualadmin', role: 'admin', banned: 0, days: 180 },
    { id: 'visual-user-01', name: '张伟', email: 'zhang.wei@example.com', username: 'zhangwei', role: 'user', banned: 0, days: 150 },
    { id: 'visual-user-02', name: '李芳', email: 'li.fang@example.com', username: 'lifang', role: 'user', banned: 1, days: 135 },
    { id: 'visual-user-03', name: '王强', email: 'wang.qiang@example.com', username: 'wangqiang', role: 'user', banned: 0, days: 120 },
    { id: 'visual-user-04', name: '刘洋', email: 'liu.yang@example.com', username: 'liuyang', role: 'user', banned: 0, days: 105 },
    { id: 'visual-user-05', name: '陈静', email: 'chen.jing@example.com', username: 'chenjing', role: 'user', banned: 0, days: 90 },
    { id: 'visual-user-06', name: '杨磊', email: 'yang.lei@example.com', username: 'yanglei', role: 'user', banned: 0, days: 75 },
    { id: 'visual-user-07', name: '赵敏', email: 'zhao.min@example.com', username: 'zhaomin', role: 'user', banned: 0, days: 60 },
    { id: 'visual-user-08', name: '黄涛', email: 'huang.tao@example.com', username: 'huangtao', role: 'user', banned: 0, days: 48 },
    { id: 'visual-user-09', name: '周霞', email: 'zhou.xia@example.com', username: 'zhouxia', role: 'user', banned: 0, days: 36 },
    { id: 'visual-user-10', name: '吴鹏', email: 'wu.peng@example.com', username: 'wupeng', role: 'user', banned: 0, days: 24 },
    { id: 'visual-user-11', name: '徐娜', email: 'xu.na@example.com', username: 'xuna', role: 'user', banned: 0, days: 12 },
]

const FIXTURE_APPLICATIONS = [
    {
        id: '00000000-0000-4000-8000-000000000001',
        clientId: 'visual-client',
        name: '视觉测试应用',
        description: '用于视觉基线的演示应用',
        uri: 'https://example.com',
        redirectUris: ['http://127.0.0.1:3100/callback'],
        scopes: ['openid', 'profile', 'email'],
        days: 200,
    },
    {
        id: '00000000-0000-4000-8000-000000000002',
        clientId: 'visual-blog',
        name: '草梅博客',
        description: '博客站点的第三方登录接入',
        uri: 'https://blog.example.com',
        redirectUris: ['https://blog.example.com/auth/callback'],
        scopes: ['openid', 'profile', 'email'],
        days: 120,
    },
    {
        id: '00000000-0000-4000-8000-000000000003',
        clientId: 'visual-shop',
        name: '草梅商城',
        description: '商城订单与会员中心统一登录',
        uri: 'https://shop.example.com',
        redirectUris: ['https://shop.example.com/auth/callback', 'https://shop.example.com/auth/silent'],
        scopes: ['openid', 'profile', 'email', 'phone'],
        days: 45,
    },
]

/** 解析视觉锚点时间；与 `tests/visual/helpers/config.ts` 的 `VISUAL_FIXED_NOW` 同源。 */
export function resolveVisualNow(env = process.env) {
    const raw = env.VISUAL_FIXED_NOW || DEFAULT_VISUAL_NOW
    const date = new Date(raw)

    if (Number.isNaN(date.getTime())) {
        throw new Error(`VISUAL_FIXED_NOW 不是有效时间：${raw}`)
    }
    return date
}

/** SQLite datetime 文本：TypeORM 读取时会按 UTC 解析（`YYYY-MM-DD HH:mm:ss.SSS`）。 */
function toSqliteDate(date) {
    return date.toISOString().replace('T', ' ').replace('Z', '')
}

function hoursBefore(anchor, hours) {
    return new Date(anchor.getTime() - hours * HOUR)
}

function daysBefore(anchor, days) {
    return new Date(anchor.getTime() - days * DAY)
}

function buildUsers(anchor) {
    return PEOPLE.map((person) => ({
        ...person,
        createdAt: daysBefore(anchor, person.days),
        updatedAt: daysBefore(anchor, Math.max(0, person.days - 7)),
    }))
}

function buildAccounts(users) {
    const rows = users.map((user) => ({
        id: `visual-account-credential-${user.id}`,
        userId: user.id,
        providerId: 'credential',
    }))

    const oauthAccounts = [
        ['visual-user-01', 'github'],
        ['visual-user-02', 'github'],
        ['visual-user-03', 'google'],
        ['visual-user-05', 'wechat'],
    ]
    for (const [userId, providerId] of oauthAccounts) {
        rows.push({
            id: `visual-account-${providerId}-${userId}`,
            userId,
            providerId,
        })
    }
    return rows
}

function buildSessions(anchor) {
    const rows = []
    const activityUsers = PEOPLE.filter((person) => person.role !== 'admin')

    for (let index = 0; index < 24; index++) {
        const user = activityUsers[index % activityUsers.length]
        const serial = String(index + 1).padStart(2, '0')
        const createdAt = hoursBefore(anchor, 6 + index * 27)
        const expired = index % 6 === 0

        rows.push({
            id: `visual-session-${serial}`,
            token: `visual-session-token-${serial}`,
            userId: user.id,
            createdAt,
            expiresAt: expired ? hoursBefore(anchor, 6 + index * 27 + 48) : new Date(anchor.getTime() + 20 * DAY),
            ipAddress: IP_ADDRESSES[index % IP_ADDRESSES.length],
            userAgent: USER_AGENTS[index % USER_AGENTS.length],
        })
    }

    /* 管理员会话：既作为 sid 登录态，也是一条「启用中」的登录日志 */
    rows.push({
        id: 'visual-session-admin-auth',
        token: VISUAL_ADMIN_SESSION_TOKEN,
        userId: 'visual-user-admin',
        createdAt: hoursBefore(anchor, 36),
        expiresAt: new Date('2099-01-01T00:00:00Z'),
        ipAddress: '127.0.0.1',
        userAgent: USER_AGENTS[0],
    })

    return rows
}

/**
 * 可信设备夹具：给「王强」预置 2 条确定设备（1 条启用中、1 条已过期），
 * 供管理端会话对话框的可信设备列表与过期标记复用；不同会话层写入相同 id 不冲突。
 */
function buildTrustedDevices(anchor) {
    return [
        {
            id: 'visual-trusted-device-01',
            userId: 'visual-user-03',
            identifier: 'visual-trusted-identifier-01',
            createdAt: daysBefore(anchor, 6),
            lastUsedAt: hoursBefore(anchor, 5),
            expiresAt: new Date(anchor.getTime() + 24 * DAY),
            ip: IP_ADDRESSES[0],
            userAgent: USER_AGENTS[0],
        },
        {
            id: 'visual-trusted-device-02',
            userId: 'visual-user-03',
            identifier: 'visual-trusted-identifier-02',
            createdAt: daysBefore(anchor, 40),
            lastUsedAt: daysBefore(anchor, 12),
            expiresAt: daysBefore(anchor, 2),
            ip: IP_ADDRESSES[2],
            userAgent: USER_AGENTS[2],
        },
    ]
}

/**
 * 登录事件夹具：覆盖 7 种事件类型与多种通道，时间分布在锚点前 56 小时内，
 * 供事件面板与热力图（7 天 / 小时桶）呈现稳定的非空分布。
 */
function buildLoginEvents(anchor) {
    const types = [
        'sign_in_success', 'sign_in_success', 'sign_in_success', 'sign_in_success', 'sign_in_success',
        'sign_in_failure', 'sign_in_failure',
        'two_factor_challenge', 'two_factor_success', 'two_factor_failure',
        'sign_out', 'session_revoked',
    ]
    const channels = ['email', 'username', 'phone', 'email-otp', 'social', 'sso']
    const users = PEOPLE.map((person) => person.id)

    return Array.from({ length: 80 }, (_, index) => {
        const type = types[index % types.length]
        const createdAt = new Date(anchor.getTime() - (1 + (index % 56)) * HOUR)
        return {
            id: `visual-login-event-${index.toString().padStart(3, '0')}`,
            createdAt,
            type,
            result: ['sign_in_failure', 'two_factor_failure'].includes(type) ? 'failure' : 'success',
            channel: channels[index % channels.length],
            userId: users[index % users.length],
            ip: IP_ADDRESSES[index % IP_ADDRESSES.length],
            userAgent: USER_AGENTS[index % USER_AGENTS.length],
        }
    })
}

/** 改绑验证码窗口：必须与 `server/utils/channel-change.ts` 的 `CHANNEL_CHANGE_EXPIRES_IN_MS` 保持一致（单测守卫） */
const CHANNEL_CHANGE_WINDOW = 10 * 60 * 1000

/**
 * 改绑确认请求夹具（阶段 24 M5.3）。
 *
 * `createdAt` 取锚点前 2 分钟、`expiresAt` 取创建后 10 分钟：页面判定 `pending` 的依据是
 * 「创建后 10 分钟内」，时钟已被视觉插件固定在锚点，因此结果确定且与线上请求同构
 * （真实请求写入的正是 `createdAt + 10min`，不构造页面判定之外的异常状态）。
 */
function buildChannelChangeRequests(anchor) {
    const createdAt = new Date(anchor.getTime() - 2 * 60 * 1000)
    return [
        {
            id: VISUAL_CHANNEL_CHANGE_REQUEST_ID,
            createdAt,
            userId: 'visual-user-11',
            channel: 'email',
            newValue: 'xuna.new@example.com',
            codeHash: 'a'.repeat(64),
            status: 'pending',
            source: 'admin',
            requestedBy: 'visual-user-admin',
            reason: 'HR 系统同步的新企业邮箱',
            expiresAt: new Date(createdAt.getTime() + CHANNEL_CHANGE_WINDOW),
        },
    ]
}

function buildSsoProviders(anchor, adminUserId) {
    const oidcConfig = {
        clientId: 'visual-oidc-client',
        clientSecret: 'visual-oidc-secret',
        discoveryEndpoint: 'https://sso.example.com/.well-known/openid-configuration',
        authorizationEndpoint: 'https://sso.example.com/oauth/authorize',
        tokenEndpoint: 'https://sso.example.com/oauth/token',
        userInfoEndpoint: 'https://sso.example.com/oauth/userinfo',
        scopes: 'openid profile email',
    }
    const samlConfig = {
        entryPoint: 'https://hr.example.com/saml/sso',
        certificate: '-----BEGIN CERTIFICATE-----\nVISUAL-BASELINE\n-----END CERTIFICATE-----',
        audience: 'https://auth.example.com/saml/metadata',
        mapping: {
            email: 'urn:oid:1.2.840.113549.1.9.1',
            name: 'displayName',
            firstName: 'givenName',
            lastName: 'surname',
        },
    }

    return [
        {
            id: 'visual-sso-provider-oidc',
            providerId: 'visual-oidc',
            name: '企业办公系统',
            description: '内部员工办公管理系统',
            domain: 'example.com',
            issuer: 'https://sso.example.com',
            type: 'oidc',
            enabled: 1,
            oidcConfig: JSON.stringify(oidcConfig),
            samlConfig: null,
            createdAt: daysBefore(anchor, 90),
        },
        {
            id: 'visual-sso-provider-saml',
            providerId: 'visual-saml',
            name: '人力资源系统',
            description: 'HR 系统，员工信息管理',
            domain: 'hr.example.com',
            issuer: 'https://hr.example.com',
            type: 'saml',
            enabled: 0,
            oidcConfig: null,
            samlConfig: JSON.stringify(samlConfig),
            createdAt: daysBefore(anchor, 30),
        },
    ].map((provider) => ({ ...provider, userId: adminUserId, updatedAt: daysBefore(anchor, 3) }))
}

/**
 * 把确定性夹具写入已建表的空库。
 * @param {import('better-sqlite3').Database} db
 * @param {{ anchor?: Date }} [options]
 */
export function seedVisualDatabase(db, options = {}) {
    const anchor = options.anchor ?? resolveVisualNow()
    const users = buildUsers(anchor)
    const accounts = buildAccounts(users)
    const sessions = buildSessions(anchor)
    const ssoProviders = buildSsoProviders(anchor, 'visual-user-admin')
    const loginEvents = buildLoginEvents(anchor)
    const trustedDevices = buildTrustedDevices(anchor)
    const channelChanges = buildChannelChangeRequests(anchor)

    const insertUser = db.prepare(`
        INSERT INTO caomei_auth_user
            (id, created_at, updated_at, name, email, email_verified, image, username, display_username,
             is_anonymous, phone_number, phone_number_verified, role, banned, ban_reason, ban_expires, two_factor_enabled)
        VALUES
            (@id, @createdAt, @updatedAt, @name, @email, @emailVerified, @image, @username, @displayUsername,
             0, NULL, 0, @role, @banned, @banReason, NULL, 0)
    `)
    const insertAccount = db.prepare(`
        INSERT INTO caomei_auth_account
            (id, created_at, updated_at, account_id, provider_id, user_id, password)
        VALUES
            (@id, @createdAt, @updatedAt, @accountId, @providerId, @userId, NULL)
    `)
    const insertSession = db.prepare(`
        INSERT INTO caomei_auth_session
            (id, created_at, updated_at, expires_at, token, ip_address, user_agent, user_id)
        VALUES
            (@id, @createdAt, @updatedAt, @expiresAt, @token, @ipAddress, @userAgent, @userId)
    `)
    const insertClient = db.prepare(`
        INSERT INTO caomei_auth_oauth_client
            (id, created_at, updated_at, client_id, client_secret, disabled, scopes, name, description,
             uri, redirect_uris, application_type)
        VALUES
            (@id, @createdAt, @updatedAt, @clientId, NULL, 0, @scopes, @name, @description,
             @uri, @redirectUris, 'web')
    `)
    const insertSsoProvider = db.prepare(`
        INSERT INTO caomei_auth_sso_provider
            (id, created_at, updated_at, issuer, domain, oidc_config, saml_config, provider_id, user_id,
             name, description, enabled, type)
        VALUES
            (@id, @createdAt, @updatedAt, @issuer, @domain, @oidcConfig, @samlConfig, @providerId, @userId,
             @name, @description, @enabled, @type)
    `)

    const insertTrustedDevice = db.prepare(`
        INSERT INTO caomei_auth_trusted_device
            (id, created_at, updated_at, user_id, identifier, user_agent, ip, expires_at, last_used_at)
        VALUES
            (@id, @createdAt, @createdAt, @userId, @identifier, @userAgent, @ip, @expiresAt, @lastUsedAt)
    `)

    const insertChannelChange = db.prepare(`
        INSERT INTO caomei_auth_channel_change_request
            (id, created_at, updated_at, user_id, channel, new_value, code_hash, status, source,
             attempts, requested_by, reason, expires_at, scheduled_at, cancelled_at, proof_factor, confirmed_at)
        VALUES
            (@id, @createdAt, @createdAt, @userId, @channel, @newValue, @codeHash, @status, @source,
             0, @requestedBy, @reason, @expiresAt, NULL, NULL, NULL, NULL)
    `)

    const insertLoginEvent = db.prepare(`
        INSERT INTO caomei_auth_login_event
            (id, created_at, updated_at, type, result, channel, user_id, ip, user_agent, metadata)
        VALUES
            (@id, @createdAt, @updatedAt, @type, @result, @channel, @userId, @ip, @userAgent, NULL)
    `)

    const seed = db.transaction(() => {
        for (const user of users) {
            insertUser.run({
                id: user.id,
                createdAt: toSqliteDate(user.createdAt),
                updatedAt: toSqliteDate(user.updatedAt),
                name: user.name,
                email: user.email,
                emailVerified: 1,
                image: null,
                username: user.username,
                displayUsername: user.username,
                role: user.role,
                banned: user.banned,
                banReason: user.banned ? '多次违规操作' : null,
            })
        }

        for (const account of accounts) {
            insertAccount.run({
                id: account.id,
                createdAt: toSqliteDate(anchor),
                updatedAt: toSqliteDate(anchor),
                accountId: account.userId,
                providerId: account.providerId,
                userId: account.userId,
            })
        }

        for (const session of sessions) {
            insertSession.run({
                id: session.id,
                createdAt: toSqliteDate(session.createdAt),
                updatedAt: toSqliteDate(session.createdAt),
                expiresAt: toSqliteDate(session.expiresAt),
                token: session.token,
                ipAddress: session.ipAddress,
                userAgent: session.userAgent,
                userId: session.userId,
            })
        }

        for (const event of loginEvents) {
            insertLoginEvent.run({
                id: event.id,
                createdAt: toSqliteDate(event.createdAt),
                updatedAt: toSqliteDate(event.createdAt),
                type: event.type,
                result: event.result,
                channel: event.channel,
                userId: event.userId,
                ip: event.ip,
                userAgent: event.userAgent,
            })
        }

        for (const device of trustedDevices) {
            insertTrustedDevice.run({
                id: device.id,
                createdAt: toSqliteDate(device.createdAt),
                userId: device.userId,
                identifier: device.identifier,
                userAgent: device.userAgent,
                ip: device.ip,
                expiresAt: toSqliteDate(device.expiresAt),
                lastUsedAt: toSqliteDate(device.lastUsedAt),
            })
        }

        for (const request of channelChanges) {
            insertChannelChange.run({
                id: request.id,
                createdAt: toSqliteDate(request.createdAt),
                userId: request.userId,
                channel: request.channel,
                newValue: request.newValue,
                codeHash: request.codeHash,
                status: request.status,
                source: request.source,
                requestedBy: request.requestedBy,
                reason: request.reason,
                expiresAt: toSqliteDate(request.expiresAt),
            })
        }

        for (const client of FIXTURE_APPLICATIONS) {
            insertClient.run({
                id: client.id,
                createdAt: toSqliteDate(daysBefore(anchor, client.days)),
                updatedAt: toSqliteDate(daysBefore(anchor, client.days - 5)),
                clientId: client.clientId,
                scopes: JSON.stringify(client.scopes),
                name: client.name,
                description: client.description,
                uri: client.uri,
                redirectUris: JSON.stringify(client.redirectUris),
            })
        }

        for (const provider of ssoProviders) {
            insertSsoProvider.run({
                id: provider.id,
                createdAt: toSqliteDate(provider.createdAt),
                updatedAt: toSqliteDate(provider.updatedAt),
                issuer: provider.issuer,
                domain: provider.domain,
                oidcConfig: provider.oidcConfig,
                samlConfig: provider.samlConfig,
                providerId: provider.providerId,
                userId: provider.userId,
                name: provider.name,
                description: provider.description,
                enabled: provider.enabled,
                type: provider.type,
            })
        }
    })

    seed()

    return {
        anchor,
        users: users.length,
        accounts: accounts.length,
        sessions: sessions.length,
        // 仅记录夹具数量，不含任何 client secret；命名避免被 CodeQL 误判为敏感字段
        // 日志字段名禁用 oauth / password / secret / token / apiKey 等触发词，否则 js/clear-text-logging 会复发
        applications: FIXTURE_APPLICATIONS.length,
        ssoProviders: ssoProviders.length,
        trustedDevices: trustedDevices.length,
        channelChanges: channelChanges.length,
    }
}
