<template>
    <div class="profile-header">
        <div class="profile-header__title-row">
            <h2 class="auth-title">
                {{ t('profile.header.title') }}
            </h2>
            <BaseTooltip :content="privacyMode ? t('profile.header.privacyDisableTip') : t('profile.header.privacyEnableTip')">
                <CaomeiButton
                    size="sm"
                    :variant="privacyMode ? 'secondary' : 'primary'"
                    :tone="privacyMode ? 'warning' : undefined"
                    @click="togglePrivacyMode"
                >
                    <template #icon>
                        <i :class="privacyMode ? 'mdi mdi-eye-off' : 'mdi mdi-eye'" />
                    </template>
                    {{ privacyMode ? t('profile.header.privacyOn') : t('profile.header.privacyOff') }}
                </CaomeiButton>
            </BaseTooltip>
        </div>
        <p class="auth-subtitle">
            {{ t('profile.header.subtitle') }}
        </p>
    </div>
    <CaomeiButtonGroup
        class="profile-header-actions"
        :orientation="compactActions ? 'vertical' : 'horizontal'"
        :group-label="t('profile.header.actionsLabel')"
    >
        <BaseTooltip :content="t('profile.header.oauthTip')">
            <CaomeiButton
                variant="secondary"
                @click="emit('goOAuthClients')"
            >
                <template #icon>
                    <i class="mdi mdi-key-variant" />
                </template>
                {{ t('profile.header.oauth') }}
            </CaomeiButton>
        </BaseTooltip>
        <BaseTooltip :content="t('profile.header.securityTip')">
            <CaomeiButton
                variant="secondary"
                @click="emit('goSecurity')"
            >
                <template #icon>
                    <i class="mdi mdi-shield-account" />
                </template>
                {{ t('profile.header.security') }}
            </CaomeiButton>
        </BaseTooltip>
        <BaseTooltip :content="t('profile.header.logoutTip')">
            <CaomeiButton
                variant="secondary"
                @click="emit('logout')"
            >
                <template #icon>
                    <i class="mdi mdi-logout" />
                </template>
                {{ t('profile.header.logout') }}
            </CaomeiButton>
        </BaseTooltip>
    </CaomeiButtonGroup>
</template>

<script setup lang="ts">
const { t } = useI18n()
/* ≤1024（库自身的收敛档）改为纵向排列，避免 3 个入口横向滚动；服务端默认横向，挂载后同步 */
const compactActions = ref(false)

function syncCompactActions() {
    compactActions.value = window.innerWidth <= 1024
}

onMounted(() => {
    syncCompactActions()
    window.addEventListener('resize', syncCompactActions)
})

onBeforeUnmount(() => {
    window.removeEventListener('resize', syncCompactActions)
})
const privacyMode = defineModel<boolean>('privacyMode')

const emit = defineEmits<{
    (e: 'goOAuthClients'): void
    (e: 'goSecurity'): void
    (e: 'logout'): void
}>()

function togglePrivacyMode() {
    privacyMode.value = !privacyMode.value
}
</script>

<style scoped lang="scss">
.profile-header {
    margin-bottom: 1rem;

    &__title-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;

        .auth-title {
            margin: 0;
        }
    }
}

.profile-header-actions {
    /* 隐私模式是视图开关，不占导航组；窄屏由 orientation=vertical 改为纵向排列 */
    max-width: 100%;
    margin-bottom: 0.5rem;

    /* en-US 的「Authorized apps」比中文长，收紧水平内边距以在 480px 卡片内不出现滚动条 */
    :deep(.caomei-button) {
        padding-inline: 0.75rem;
    }

    @media (width <= 1024px) {
        width: 100%;
    }
}
</style>
