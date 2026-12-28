import type { SocialProvider } from '@/types/social'
import { getSocialColor } from '@/utils/web/social-colors'
import {
    ANONYMOUS_LOGIN_ENABLED,
    GITHUB_CLIENT_ID,
    GOOGLE_CLIENT_ID,
    MICROSOFT_CLIENT_ID,
    DISCORD_CLIENT_ID,
    APPLE_CLIENT_ID,
    TWITTER_CLIENT_ID,
    WEIBO_CLIENT_ID,
    QQ_CLIENT_ID,
    WECHAT_CLIENT_ID,
    DOUYIN_CLIENT_ID,
    FACEBOOK_CLIENT_ID, SOCIAL_PROVIDERS_ALLOW_ANONYMOUS_DISABLED,
} from '@/utils/shared/env'
import { getServerI18n } from '@/server/utils/i18n'
import { validateQuery } from '@/server/utils/validation'
import { socialProvidersQuerySchema, type SocialProvidersQuery } from '@/utils/shared/api-schemas'
import { createZodErrorMap } from '@/utils/shared/zod-error-map'
import { getOptionalUserSession } from '@/server/utils/get-user-session'
import { resolveSocialIncludeDisabled } from '@/utils/shared/api-exposure'

// 所有第三方登录的元数据
const allProviders: SocialProvider[] = [
    {
        provider: 'anonymous',
        name: '匿名',
        icon: 'mdi mdi-lock',
        color: getSocialColor('anonymous'),
        anonymous: true, // 匿名登录
        label: '一键匿名登录',
        tooltip: '匿名登录无需填写用户名、密码、邮箱即可直接登录',
        enabled: !!ANONYMOUS_LOGIN_ENABLED,
    },
    {
        name: 'Github',
        provider: 'github',
        color: getSocialColor('github'),
        social: true, // 使用内置的第三方社交登录
        icon: 'mdi mdi-github',
        enabled: !!GITHUB_CLIENT_ID,
    },
    {
        name: 'Google',
        provider: 'google',
        color: getSocialColor('google'),
        social: true,
        icon: 'mdi mdi-google',
        enabled: !!GOOGLE_CLIENT_ID,
    },
    {
        name: 'Microsoft',
        provider: 'microsoft',
        color: getSocialColor('microsoft'),
        social: true,
        icon: 'mdi mdi-microsoft',
        enabled: !!MICROSOFT_CLIENT_ID,
    },
    {
        name: 'Apple',
        provider: 'apple',
        color: getSocialColor('apple'),
        social: true,
        icon: 'mdi mdi-apple',
        enabled: !!APPLE_CLIENT_ID,
    },
    {
        name: 'Twitter(X)',
        provider: 'twitter',
        color: getSocialColor('twitter'),
        social: true,
        icon: 'mdi mdi-twitter',
        enabled: !!TWITTER_CLIENT_ID,
    },
    {
        name: 'Facebook',
        provider: 'facebook',
        color: getSocialColor('facebook'),
        social: true,
        icon: 'mdi mdi-facebook',
        enabled: !!FACEBOOK_CLIENT_ID,
    },
    {
        name: 'Discord',
        provider: 'discord',
        color: getSocialColor('discord'),
        social: true,
        icon: 'iconfont icon-discord-simple',
        enabled: !!DISCORD_CLIENT_ID,
    },
    {
        name: '微信',
        provider: 'wechat',
        color: getSocialColor('wechat'),
        icon: 'mdi mdi-wechat',
        oauth2: true,
        enabled: !!WECHAT_CLIENT_ID,
    },
    {
        name: 'QQ',
        provider: 'qq',
        color: getSocialColor('qq'),
        icon: 'mdi mdi-qqchat',
        oauth2: true,
        enabled: !!QQ_CLIENT_ID,
    },
    {
        name: '抖音',
        provider: 'douyin',
        color: getSocialColor('douyin'),
        icon: 'iconfont icon-douyin',
        oauth2: true,
        tooltip: '这里的抖音是抖音国内版，不是TikTok(抖音国际版)',
        enabled: !!DOUYIN_CLIENT_ID,
    },
    {
        name: '微博',
        provider: 'weibo',
        color: getSocialColor('weibo'),
        icon: 'mdi mdi-sina-weibo',
        oauth2: true, // 使用自定义第三方 OAuth2 登录
        enabled: !!WEIBO_CLIENT_ID,
    },
]

/** 需要按语言输出的第三方登录展示名（纯品牌名不需要翻译） */
const LOCALIZED_PROVIDERS = new Set(['anonymous', 'wechat', 'qq', 'douyin', 'weibo'])

/**
 * 把内置文案换成当前请求语言的键值；未登记的品牌名保持原样。
 */
function localizeProvider(provider: SocialProvider, t: (key: string) => string): SocialProvider {
    if (!LOCALIZED_PROVIDERS.has(provider.provider)) {
        return provider
    }
    const base = `auth.social.${provider.provider}`
    return {
        ...provider,
        name: t(`${base}.name`),
        label: provider.label ? t(`${base}.label`) : provider.label,
        tooltip: provider.tooltip ? t(`${base}.tooltip`) : provider.tooltip,
    }
}

export default defineEventHandler(async (event) => {
    // 使用 Zod 校验查询参数
    const { t } = await getServerI18n(event)
    const query: SocialProvidersQuery = await validateQuery(event, socialProvidersQuerySchema, {
        errorMap: createZodErrorMap(t),
        translate: t,
    })
    const includeDisabledRequested = query.includeDisabled
    let authenticated = false
    if (includeDisabledRequested && !SOCIAL_PROVIDERS_ALLOW_ANONYMOUS_DISABLED) {
        authenticated = Boolean(await getOptionalUserSession(event))
    }
    const includeDisabled = resolveSocialIncludeDisabled({
        requested: includeDisabledRequested,
        authenticated,
        allowAnonymousDisabled: SOCIAL_PROVIDERS_ALLOW_ANONYMOUS_DISABLED,
    })

    const providers = (includeDisabled ? allProviders : allProviders.filter((provider) => provider.enabled))
        .map((provider) => localizeProvider(provider, t))

    return {
        status: 200,
        success: true,
        providers,
    }
})
