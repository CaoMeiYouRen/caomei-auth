<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import LanguageSwitcher from './components/LanguageSwitcher.vue'

const { Layout: DefaultLayout } = DefaultTheme
</script>

<template>
    <DefaultLayout>
        <template #nav-bar-content-after>
            <LanguageSwitcher class="lang-switch--nav" />
        </template>
        <template #nav-screen-content-after>
            <LanguageSwitcher class="lang-switch--screen" />
        </template>
    </DefaultLayout>
</template>

<style>
/* 阶段 34 M3.1：语言切换器改为按页映射（`LanguageSwitcher.vue`），
 * 隐藏默认主题「按路径换前缀」的语言入口，避免与自定义切换器重复：
 * - ≥1280px：导航栏语言菜单；
 * - 768–1279px：导航栏三点菜单里的 translations 组（默认只跳语言首页）；
 * - <768px：移动端抽屉语言菜单。 */
.VPNavBarTranslations,
.VPNavBarExtra .group.translations,
.VPNavScreenTranslations {
    display: none !important;
}
</style>
