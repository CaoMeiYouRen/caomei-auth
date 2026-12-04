# coding=utf-8
<template>
    <div class="sso-login">
        <div class="sso-container">
            <div class="sso-header">
                <h1 class="sso-title">
                    {{ t('sso.title') }}
                </h1>
                <p class="sso-subtitle">
                    {{ t('sso.subtitle') }}
                </p>
            </div>

            <!-- SSO 登录方式 -->
            <div class="sso-methods">
                <!-- 通过邮箱域名登录 -->
                <div class="sso-method">
                    <h2>{{ t('sso.emailHeading') }}</h2>
                    <p class="text-muted">
                        {{ t('sso.emailDescription') }}
                    </p>
                    <form @submit.prevent="signInWithEmail">
                        <div class="form-group">
                            <BaseInputV2
                                id="email"
                                v-model="emailForm.email"
                                type="email"
                                inputmode="email"
                                autocomplete="email"
                                :label="t('sso.emailLabel')"
                                :placeholder="t('sso.emailPlaceholder')"
                                :disabled="emailForm.loading"
                                required
                            />
                        </div>
                        <CaomeiButton
                            type="submit"
                            wrap
                            class="sso-button"
                            :loading="emailForm.loading"
                        >
                            <template #icon>
                                <i class="mdi mdi-account-network" />
                            </template>
                            {{ t('sso.emailSubmit') }}
                        </CaomeiButton>
                    </form>
                </div>

                <!-- 通过域名登录 -->
                <div class="sso-method">
                    <h2>{{ t('sso.domainHeading') }}</h2>
                    <p class="text-muted">
                        {{ t('sso.domainDescription') }}
                    </p>
                    <form @submit.prevent="signInWithDomain">
                        <div class="form-group">
                            <BaseInputV2
                                id="domain"
                                v-model="domainForm.domain"
                                autocomplete="off"
                                :label="t('sso.domainLabel')"
                                :placeholder="t('sso.domainPlaceholder')"
                                :disabled="domainForm.loading"
                                required
                            />
                        </div>
                        <CaomeiButton
                            type="submit"
                            wrap
                            class="sso-button"
                            :loading="domainForm.loading"
                        >
                            <template #icon>
                                <i class="mdi mdi-domain" />
                            </template>
                            {{ t('sso.domainSubmit') }}
                        </CaomeiButton>
                    </form>
                </div>

                <!-- 通过组织登录 -->
                <div class="sso-method">
                    <h2>{{ t('sso.orgHeading') }}</h2>
                    <p class="text-muted">
                        {{ t('sso.orgDescription') }}
                    </p>
                    <form @submit.prevent="signInWithOrganization">
                        <div class="form-group">
                            <BaseInputV2
                                id="organization"
                                v-model="orgForm.organizationSlug"
                                autocomplete="off"
                                :label="t('sso.orgLabel')"
                                :placeholder="t('sso.orgPlaceholder')"
                                :disabled="orgForm.loading"
                                required
                            />
                        </div>
                        <CaomeiButton
                            type="submit"
                            wrap
                            class="sso-button"
                            :loading="orgForm.loading"
                        >
                            <template #icon>
                                <i class="mdi mdi-office-building" />
                            </template>
                            {{ t('sso.orgSubmit') }}
                        </CaomeiButton>
                    </form>
                </div>

                <!-- 通过 Provider ID 登录 -->
                <div class="sso-method">
                    <h2>{{ t('sso.providerHeading') }}</h2>
                    <p class="text-muted">
                        {{ t('sso.providerDescription') }}
                    </p>
                    <form @submit.prevent="signInWithProvider">
                        <div class="form-group">
                            <BaseInputV2
                                id="providerId"
                                v-model="providerForm.providerId"
                                autocomplete="off"
                                :label="t('sso.providerLabel')"
                                :placeholder="t('sso.providerPlaceholder')"
                                :disabled="providerForm.loading"
                                required
                            />
                        </div>
                        <CaomeiButton
                            type="submit"
                            wrap
                            class="sso-button"
                            :loading="providerForm.loading"
                        >
                            <template #icon>
                                <i class="mdi mdi-key-variant" />
                            </template>
                            {{ t('sso.providerSubmit') }}
                        </CaomeiButton>
                    </form>
                </div>
            </div>

            <!-- 已配置的 SSO 提供商列表 -->
            <div v-if="availableProviders.length > 0" class="available-providers">
                <h2>{{ t('sso.availableHeading') }}</h2>
                <div class="providers-grid">
                    <div
                        v-for="provider in availableProviders"
                        :key="provider.providerId"
                        class="provider-card"
                        @click="signInWithSpecificProvider(provider)"
                    >
                        <div class="provider-info">
                            <CaomeiTag
                                :tone="provider.type === 'saml' ? 'warning' : 'primary'"
                                class="provider-type"
                            >
                                {{ provider.type?.toUpperCase() || 'OIDC' }}
                            </CaomeiTag>
                            <h3 class="provider-name">
                                {{ provider.name || provider.providerId }}
                            </h3>
                            <p class="provider-domain">
                                <i class="mdi mdi-domain" />
                                {{ provider.domain }}
                            </p>
                            <p class="provider-issuer">
                                <i class="mdi mdi-link" />
                                {{ provider.issuer }}
                            </p>
                        </div>
                        <div class="provider-action">
                            <CaomeiButton
                                size="sm"
                                :loading="specificProviderLoading === provider.providerId"
                            >
                                <template #icon>
                                    <i class="mdi mdi-login" />
                                </template>
                                {{ t('sso.providerLogin') }}
                            </CaomeiButton>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 普通登录链接 -->
            <div class="regular-login">
                <p class="text-muted">
                    {{ t('sso.regularPrompt') }}
                    <NuxtLink :to="localePath('/login')" class="login-link">
                        {{ t('sso.regularLink') }}
                    </NuxtLink>
                </p>
            </div>
        </div>
    </div>
</template>

<script lang="ts" setup>
import { useSsoLoginFlow } from '@/composables/use-sso-login-flow'
import { usePageMeta } from '@/composables/utils/use-page-meta'

const localePath = useLocalePath()

definePageMeta({
    layout: 'default',
})

const { t } = useI18n()
usePageMeta('sso.title', 'sso.subtitle')

const {
    emailForm,
    domainForm,
    orgForm,
    providerForm,
    availableProviders,
    specificProviderLoading,
    signInWithEmail,
    signInWithDomain,
    signInWithOrganization,
    signInWithProvider,
    signInWithSpecificProvider,
} = useSsoLoginFlow()
</script>

<style lang="scss" scoped>

.sso-login {
    min-height: 100vh;
    min-height: 100dvh;
    background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
    padding: 2rem;
}

.sso-container {
    max-width: 1200px;
    margin: 0 auto;
}

.sso-header {
    text-align: center;
    margin-bottom: 3rem;

    .sso-title {
        font-size: $font-size-4xl;
        font-weight: 700;
        color: $primary-text;
        margin: 0 0 1rem;
    }

    .sso-subtitle {
        font-size: $font-size-lg;
        color: $secondary-light;
        margin: 0;
    }
}

.sso-methods {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 2rem;
    margin-bottom: 3rem;
}

.sso-method {
    background: white;
    padding: 2rem;
    border-radius: 12px;
    box-shadow: 0 2px 8px rgb(0 0 0 / 0.1);

    h2 {
        color: $primary-text;
        margin: 0 0 1rem;
        font-size: $font-size-xl;
        font-weight: 600;
    }

    .text-muted {
        color: $secondary-light;
        margin-bottom: 1.5rem;
        line-height: 1.5;
    }

    .form-group {
        margin-bottom: 1.5rem;

        label {
            display: block;
            margin-bottom: 0.5rem;
            font-weight: 500;
            color: $secondary;
        }
    }

    :deep(.sso-button) {
        width: 100%;
    }
}

.available-providers {
    background: white;
    padding: 2rem;
    border-radius: 12px;
    box-shadow: 0 2px 8px rgb(0 0 0 / 0.1);
    margin-bottom: 2rem;

    h2 {
        color: $primary-text;
        margin: 0 0 1.5rem;
        font-size: $font-size-xl;
        font-weight: 600;
    }
}

.providers-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 1.5rem;
}

.provider-card {
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    padding: 1.5rem;
    cursor: pointer;
    transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease, opacity 0.2s ease, fill 0.2s ease;
    background: $background;

    &:hover {
        border-color: $primary;
        box-shadow: 0 4px 12px rgb(0 0 0 / 0.1);
        transform: translateY(-2px);
    }

    .provider-info {
        margin-bottom: 1rem;

        .provider-type {
            margin-bottom: 0.5rem;
        }

        .provider-name {
            font-size: $font-size-lg;
            font-weight: 600;
            color: $secondary;
            margin: 0 0 0.5rem;
        }

        .provider-domain,
        .provider-issuer {
            display: flex;
            align-items: center;
            gap: 0.25rem;
            font-size: $font-size-sm;
            color: $secondary-light;
            margin-bottom: 0.25rem;

            i {
                width: 16px;
            }
        }
    }

    .provider-action {
        .caomei-button {
            width: 100%;
        }
    }
}

.regular-login {
    text-align: center;
    background: white;
    padding: 1.5rem;
    border-radius: 12px;
    box-shadow: 0 2px 8px rgb(0 0 0 / 0.1);

    .text-muted {
        color: $secondary-light;
        margin: 0;
    }

    .login-link {
        color: $primary-text;
        text-decoration: none;
        font-weight: 500;

        &:hover {
            text-decoration: underline;
        }
    }
}

// 响应式优化
@media (width <= 768px) {
    .sso-login {
        padding: 1rem;

        /* 右上角语言切换器 top 12 + 高 36 = 48px（3rem），标题再留 16px 净空 */
        padding-top: 4rem;

        /* 右下角固定悬浮按钮横跨整个视口高度，内容右侧收 5rem 安全廊道（任意滚动位置不相交） */
        padding-right: 5rem;
    }

    .sso-header {
        .sso-title {
            font-size: $font-size-3xl;
        }

        .sso-subtitle {
            font-size: $font-size-base;
        }
    }

    .sso-methods {
        grid-template-columns: 1fr;
        gap: 1.5rem;
    }

    .sso-method {
        padding: 1.5rem;
    }

    .providers-grid {
        /* min-content 轨道会让长域名 / issuer 撑破 5rem 廊道后的窄列，显式允许收缩 */
        grid-template-columns: minmax(0, 1fr);
    }

    .sso-method,
    .provider-card {
        min-width: 0;
    }

    .provider-domain,
    .provider-issuer {
        overflow-wrap: anywhere;
    }
}

/*
 * 阶段 16 D52：平板 / 横屏带（769–1024）同样收 5rem 右侧安全廊道，
 * 否则 1024 下内容右缘 992px 会与固定按钮左缘 964px 相交。
 * 只收廊道，不改 769–1024 的排版（桌面式双列卡片保持原样）。
 */
@media (width >= 769px) and (width <= 1024px) {
    .sso-login {
        padding-right: 5rem;
    }
}

/* 阶段 16 D54：接入既有暗色 token，消除「内容浅色 + 页脚暗色」的割裂 */
@include sso-login-dark-theme;

</style>
