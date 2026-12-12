<template>
    <div>
        <CaomeiConfigProvider :locale="caomeiLocale">
            <CaomeiTooltipProvider>
                <CaomeiToastProvider>
                    <CaomeiConfirmDialog :z-index="CONFIRM_DIALOG_Z_INDEX">
                        <NuxtLayout>
                            <NuxtPage />
                        </NuxtLayout>
                    </CaomeiConfirmDialog>
                </CaomeiToastProvider>
            </CaomeiTooltipProvider>
        </CaomeiConfigProvider>
    </div>
</template>

<script setup lang="ts">
import { useCaomeiLocale } from '@/composables/utils/use-caomei-locale'
import { isIndexableHreflang, isIndexableLocale, isIndexableOgLocale } from '@/utils/shared/seo'
import { CONFIRM_DIALOG_Z_INDEX } from '@/utils/web/dialog-layers'

const runtimeConfig = useRuntimeConfig()
const publicConfig = runtimeConfig.public

// 组件库内建文案跟随应用 locale（Select 空态 / Paginator / DataTable 空态 / Toast / Confirm）
const caomeiLocale = useCaomeiLocale()

// 默认站点标题跟随语言；页面可用 usePageMeta 覆盖
const { locale, t } = useI18n()

// SEO / html lang：由 Locale Registry 驱动的 useLocaleHead 输出；
// alternates 只保留 `seo-ready` 且可索引的语言，ui-ready 语言不进入索引。
const i18nHead = useLocaleHead({ seo: true })

type HeadLink = { id?: string, hreflang?: string, rel?: string, href?: string }
type HeadMeta = { id?: string, property?: string, content?: string }

/* `@nuxtjs/i18n` 的 baseUrl 在构建期固化；部署域名可能与构建环境不同，
 * 这里按运行时请求源重写 canonical / hreflang / og:url 的 origin。 */
const requestURL = useRequestURL()

/** 配置值可能带末尾斜杠或路径，统一归一化为 origin；非法值回退请求源 */
function normalizeOrigin(value: string | undefined, fallback: string): string {
    if (!value) {
        return fallback
    }
    try {
        return new URL(value).origin
    } catch {
        return fallback
    }
}

/* 与 sitemap / robots 一致：优先使用部署配置的站点地址，未配置时才信任请求源 */
const siteOrigin = ref(normalizeOrigin(publicConfig.authBaseUrl, requestURL.origin))
onMounted(() => {
    siteOrigin.value = normalizeOrigin(publicConfig.authBaseUrl, window.location.origin)
})

function withRuntimeOrigin(href?: string): string | undefined {
    if (!href) {
        return href
    }
    try {
        const url = new URL(href)
        return `${siteOrigin.value}${url.pathname}${url.search}${url.hash}`
    } catch {
        return href
    }
}

const seoLinks = computed(() => (i18nHead.value.link ?? []).filter((link) => {
    const item = link as HeadLink
    if (item.id === 'i18n-xd' || item.id === 'i18n-can') {
        return true
    }
    if (item.id?.startsWith('i18n-alt-')) {
        return isIndexableHreflang(item.hreflang)
    }
    return true
}).map((link) => {
    const item = link as HeadLink
    return { ...link, href: withRuntimeOrigin(item.href) } as (typeof i18nHead.value.link)[number]
}))

const seoMeta = computed(() => (i18nHead.value.meta ?? []).filter((meta) => {
    const item = meta as HeadMeta
    if (item.id?.startsWith('i18n-og-alt-')) {
        return isIndexableOgLocale(item.content)
    }
    if (item.property === 'og:locale') {
        return isIndexableOgLocale(item.content)
    }
    return true
}).map((meta) => {
    const item = meta as HeadMeta
    return (item.property === 'og:url' ? { ...meta, content: withRuntimeOrigin(item.content) } : meta) as (typeof i18nHead.value.meta)[number]
}))

/* `ui-ready` 语言可访问但不进索引：与 sitemap / hreflang 的过滤口径一致，补页面级 robots */
const robotsMeta = computed(() => (isIndexableLocale(locale.value)
    ? []
    : [{ name: 'robots', content: 'noindex, nofollow' }]))

useHead(() => ({
    title: t('app.title'),
    htmlAttrs: {
        lang: i18nHead.value.htmlAttrs?.lang,
        dir: i18nHead.value.htmlAttrs?.dir,
    },
    link: seoLinks.value,
    meta: [...seoMeta.value, ...robotsMeta.value],
}))

if (import.meta.client && publicConfig.captchaProvider === 'google-recaptcha' && publicConfig.recaptchaSiteKey) {
    const { useRecaptchaProvider } = await import('vue-recaptcha')
    useRecaptchaProvider()
}
</script>
