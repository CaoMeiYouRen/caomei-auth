<script setup lang="ts">
import { computed } from 'vue'
import type { DefaultTheme } from 'vitepress'
import { useData } from 'vitepress'
import { resolveLocalizedPath, routeFromRelativePath } from '../../i18n-page-map.mjs'

const { localeIndex, page, theme } = useData<DefaultTheme.Config>()

const targetLocale = computed<'zh' | 'en'>(() => localeIndex.value === 'root' ? 'en' : 'zh')
const targetLabel = computed(() => targetLocale.value === 'en' ? 'English' : '简体中文')
const targetHreflang = computed(() => targetLocale.value === 'en' ? 'en' : 'zh-CN')
const targetHref = computed(() => resolveLocalizedPath(
    routeFromRelativePath(page.value.relativePath),
    targetLocale.value,
    theme.value.pageMap ?? [],
))
const ariaLabel = computed(() => targetLocale.value === 'en'
    ? 'Switch language to English'
    : '切换到简体中文')
</script>

<template>
    <a
        class="lang-switch"
        :href="targetHref"
        :hreflang="targetHreflang"
        :lang="targetHreflang"
        :aria-label="ariaLabel"
        :title="ariaLabel"
    >
        <span class="lang-switch__icon vpi-languages" aria-hidden="true" />
        <span class="lang-switch__label">{{ targetLabel }}</span>
    </a>
</template>

<style scoped>
.lang-switch {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 0 8px;
    font-size: 14px;
    font-weight: 500;
    color: var(--vp-c-text-1);
    white-space: nowrap;
}

.lang-switch:hover {
    color: var(--vp-c-brand-1);
}

.lang-switch__icon {
    font-size: 16px;
}

/* 768–1279px 由导航栏承载切换器；<768px 收进移动端导航抽屉 */
@media (width < 768px) {
    .lang-switch--nav {
        display: none;
    }
}

.lang-switch--screen {
    display: flex;
    min-height: 44px;
    margin-bottom: 8px;
    padding: 0 12px;
}
</style>
