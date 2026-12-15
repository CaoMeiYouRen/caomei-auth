import isEmail from 'validator/es/lib/isEmail'
import isMobilePhone from 'validator/es/lib/isMobilePhone'
import isURL from 'validator/es/lib/isURL'

// 判断是否为邮箱。
export function validateEmail(email: string): boolean {
    return isEmail(email, {
        allow_utf8_local_part: true, // 允许本地部分使用 UTF-8 字符
        require_tld: true, // 要求顶级域名
        ignore_max_length: false, // 不忽略最大长度限制
        allow_ip_domain: false, // 不允许 IP 地址作为域名
        domain_specific_validation: false, // 不启用特定域名的额外验证
        allow_underscores: false, // 不允许下划线
    })
}

// 判断是否为手机号。
// 这里使用 'any' 作为语言选项，允许所有国家的手机号格式
// 如果需要特定国家的手机号格式，可以替换 'any' 为具体的国家
// 例如 'zh-CN' 表示中国手机号格式
export function validatePhone(phone: string, locale: 'any' | validator.MobilePhoneLocale | validator.MobilePhoneLocale[] = 'any'): boolean {
    return isMobilePhone(phone, locale, {
        strictMode: true, // 使用严格模式。开头必须有 + 号
    })
}

/**
 * 只保留 http / https 绝对地址。
 *
 * 用于把数据库中的历史 URL 渲染成外链 / 图片之前做一次兜底：
 * `javascript:` / `data:` 等协议一律丢弃，避免管理员误填或历史脏数据形成 XSS。
 */
export function sanitizeHttpUrl(value?: string | null): string | undefined {
    if (!value) {
        return undefined
    }
    /* 站内相对路径（/uploads/logo.png）是合法资源地址，保留 */
    if (value.startsWith('/') && !value.startsWith('//')) {
        return value
    }
    try {
        const parsed = new URL(value)
        return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? value : undefined
    } catch {
        return undefined
    }
}

/** 明确禁止的重定向协议；自定义 App scheme（如 `com.example.app:/cb`）仍可用于 native 客户端 */
const UNSAFE_REDIRECT_PROTOCOLS = new Set(['javascript:', 'data:', 'vbscript:', 'file:'])

/**
 * 校验 OAuth 重定向地址。
 *
 * 与 `validateUrl` 的区别：允许 native 应用的自定义 scheme（RFC 8252），
 * 但必须能被 `new URL` 解析，且不是 `javascript:` / `data:` 等可执行协议。
 *
 * 另外拒绝任何含 `#` 的地址：RFC 6749 §3.1.2 要求重定向端点 URI 不得包含
 * fragment 组件，fragment 可被用来截获授权码或令牌；GitHub 也自 2027-02-01 起
 * 拒绝注册与使用带 fragment 的回调地址。这里按原始字符串判断，因为
 * `new URL().hash` 对空 fragment（`https://x/cb#`）返回空串，会漏放行。
 */
export function isSafeRedirectUrl(value: string): boolean {
    if (value.includes('#')) {
        return false
    }
    try {
        const parsed = new URL(value)
        return Boolean(parsed.protocol) && !UNSAFE_REDIRECT_PROTOCOLS.has(parsed.protocol)
    } catch {
        return false
    }
}

/** 回环主机名：仅用于显式开启的 OAuth 开发回环开关 */
const LOOPBACK_REDIRECT_HOSTNAMES = new Set(['localhost', '127.0.0.1', '[::1]'])

/**
 * 是否为纯 HTTP 回环地址（阶段 25 M3.2）。
 *
 * 只放行 `http://localhost[:port]` / `127.0.0.1` / `[::1]`，且拒绝带凭据的 URL；
 * 非回环 http 地址与任何 https 地址都不由此判断放行（https 另有默认策略）。
 */
export function isLoopbackRedirectUrl(url: URL): boolean {
    if (url.protocol !== 'http:') {
        return false
    }
    if (url.username !== '' || url.password !== '') {
        return false
    }
    return LOOPBACK_REDIRECT_HOSTNAMES.has(url.hostname.toLowerCase())
}

/**
 * 拆分历史「逗号 / 换行 / 空白分隔」的多地址输入（阶段 25 M3.1）。
 *
 * 只把「逗号后紧跟 URI scheme」视为分隔符：query 内的合法逗号
 * （如 `https://a.example/cb?ids=1,2`）必须保留在同一个地址里，
 * 否则会被切断成两个非法地址。
 */
export function splitRedirectUriInput(value: string): string[] {
    return value
        /* 只在「分隔符后紧跟 URI scheme」时切开：query 内的逗号 / 空白（如 `?ids=1, 2`）保留 */
        .split(/\s*[,，]\s*(?=[a-zA-Z][a-zA-Z0-9+.-]*:)|\s+(?=[a-zA-Z][a-zA-Z0-9+.-]*:)/u)
        .map((item) => item.trim())
        /* 只剩分隔符的 token（如 `" , ,"`）不是地址，避免空串绕过非空校验 */
        .filter((item) => item !== '' && !/^[\s,，]*$/u.test(item))
}

export function validateUrl(url: string): boolean {
    return isURL(url, {
        protocols: ['http', 'https'], // 只允许 http 和 https 协议
        require_protocol: true, // 要求 URL 包含协议
        require_host: true, // 要求 URL 包含主机名
        require_tld: false, // 是否要求顶级域名。出于开发和测试目的，设置为 false
        require_valid_protocol: true, // 要求协议有效
        allow_underscores: false, // 不允许下划线
        allow_trailing_dot: false, // 不允许结尾有点号
        allow_query_components: true, // 允许查询组件
        allow_fragments: true, // 允许片段标识符
        // host_blacklist: [/^\d{1,3}(?:\.\d{1,3}){3}$/], // 阻止纯 IPv4 地址
    })
}

// 判断是否为合法的用户名
// 用户名只能包含字母、数字、下划线和连字符，长度在 2 到 36 个字符之间
export function validateUsername(str: string): boolean {
    return /^[a-zA-Z0-9_-]{2,36}$/.test(str)
}

// 用户名验证函数
// 返回 true 表示用户名符合规范，false 表示不符合规范
// 规范：只能包含字母、数字、下划线和连字符，长度在 2 到 36 个字符之间
// 禁止使用邮箱格式和手机号格式
export function usernameValidator(name: string): boolean {
    if (!validateUsername(name)) {
        // 用户名不符合规范
        return false
    }
    if (validateEmail(name)) {
        // 禁止邮箱格式
        return false
    }

    if (isMobilePhone(name, 'any', {
        strictMode: false,
    })) {
        // 禁止手机号格式
        return false
    }
    return true
}

// 昵称验证函数
// 长度 2-36 个字符，仅对特殊字符做限制
// 限制的特殊字符有：控制字符（含 DEL / C1）、普通空格、NBSP 与 U+00A0–U+00BF 符号区、乘号 × 与除号 ÷
// 允许 U+00C0–U+00FF 拉丁重音字母（阶段 38 M1.2 / D208）
export function nicknameValidator(nickname: string): boolean {
    /**
    * 正则表达式解释：
    * ^ ：匹配字符串的开始位置。
    * [^\u0000-\u001F\u0020\u007F-\u009F\u00A0-\u00BF\u00D7\u00F7] ：
    *     这是一个否定字符类，表示匹配不在指定范围内的任意字符。
    *     \u0000-\u001F ：控制字符范围，包含 ASCII 码 0 - 31 的字符，如换行符、制表符等。
    *     \u0020 ：空格字符，ASCII 码为 32。
    *     \u007F-\u009F ：包含删除字符（ASCII 码 127）以及 C1 控制字符。
    *     \u00A0-\u00BF ：包含非断行空格（ASCII 码 160）以及该区段符号。
    *     \u00D7 / \u00F7 ：乘号与除号（位于拉丁重音字母区段内的非字母字符）。
    * {2,36} ：限定前面字符类匹配的次数，最少 2 次，最多 36 次。
    * $ ：匹配字符串的结束位置。
    * 综合起来，该正则表达式要求字符串长度在 2 到 36 个字符之间，且不包含指定的特殊字符。
    */
    // eslint-disable-next-line no-control-regex
    return /^[^\u0000-\u001F\u0020\u007F-\u009F\u00A0-\u00BF\u00D7\u00F7]{2,36}$/.test(nickname)
}
