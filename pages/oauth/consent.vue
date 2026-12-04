# coding=utf-8
<template>
    <div class="oauth-consent">
        <!-- 加载状态 -->
        <div v-if="loading" class="loading-container">
            <div class="loading-content">
                <i class="loading-icon mdi mdi-loading mdi-spin" />
                <p>{{ t('oauth.consent.loading') }}</p>
            </div>
        </div>

        <!-- 错误状态 -->
        <div v-else-if="hasError" class="error-container">
            <div class="error-content">
                <i class="error-icon mdi mdi-alert-circle" />
                <h2>{{ t('oauth.consent.invalidTitle') }}</h2>
                <p>{{ t('oauth.consent.invalidDescription') }}</p>
                <CaomeiButton @click="handleGoHome">
                    {{ t('oauth.consent.backHome') }}
                </CaomeiButton>
            </div>
        </div>

        <!-- 正常的同意页面 -->
        <div v-else class="consent-container">
            <div class="consent-header">
                <h1 class="consent-title">
                    {{ t('oauth.consent.title') }}
                </h1>
                <p class="consent-subtitle">
                    {{ t('oauth.consent.subtitle', {name: applicationName}) }}
                </p>
            </div>
            <div class="consent-body">
                <div v-if="application?.logoUri" class="application-logo">
                    <img :src="application.logoUri" :alt="applicationName">
                </div>
                <div class="application-info">
                    <h3>{{ t('oauth.consent.applicationInfo') }}</h3>
                    <div class="info-item">
                        <strong>{{ t('oauth.consent.applicationName') }}</strong>{{ applicationName }}
                    </div>
                    <div v-if="application?.description" class="info-item">
                        <strong>{{ t('oauth.consent.description') }}</strong>{{ application.description }}
                    </div>
                    <div v-if="application?.clientUri" class="info-item">
                        <strong>{{ t('oauth.consent.website') }}</strong>
                        <a
                            :href="application.clientUri"
                            target="_blank"
                            rel="noopener"
                        >
                            {{ application.clientUri }}
                        </a>
                    </div>
                    <div v-if="application?.tosUri" class="info-item">
                        <strong>{{ t('oauth.consent.tosField') }}</strong>
                        <a
                            :href="application.tosUri"
                            target="_blank"
                            rel="noopener"
                        >
                            {{ t('oauth.consent.tosView') }}
                        </a>
                    </div>
                    <div v-if="application?.policyUri" class="info-item">
                        <strong>{{ t('oauth.consent.privacyField') }}</strong>
                        <a
                            :href="application.policyUri"
                            target="_blank"
                            rel="noopener"
                        >
                            {{ t('oauth.consent.privacyView') }}
                        </a>
                    </div>
                </div>
                <div class="scopes-list">
                    <h3>{{ t('oauth.consent.scopesHeading') }}</h3>
                    <!-- 受信任客户端提示 -->
                    <div v-if="isTrustedClient" class="trusted-client-badge">
                        <i class="mdi mdi-shield-check" />
                        <span>{{ t('oauth.consent.trustedBadge') }}</span>
                    </div>
                    <ul>
                        <li v-for="scopeItem in parsedScopes" :key="scopeItem.scope">
                            <i class="mdi mdi-check-circle" />
                            <span>{{ scopeItem.description }}</span>
                        </li>
                    </ul>
                    <!-- 如果没有特定权限，显示基本信息 -->
                    <div v-if="parsedScopes.length === 0" class="no-scopes">
                        <p>{{ t('oauth.consent.noScopes') }}</p>
                    </div>
                </div>
                <!-- OAuth 参数信息（仅开发环境显示） -->
                <div v-if="config.public.NODE_ENV === 'development'" class="debug-info">
                    <details>
                        <summary>{{ t('oauth.consent.debugSummary') }}</summary>
                        <pre>{{ JSON.stringify(oauthParams, null, 2) }}</pre>
                    </details>
                </div>
            </div>
            <!-- 法律信息区域 -->
            <div v-if="application?.tosUri || application?.policyUri" class="legal-info">
                <i18n-t
                    :keypath="legalKeypath"
                    tag="p"
                    class="legal-text"
                >
                    <template #terms>
                        <a
                            :href="application.tosUri"
                            target="_blank"
                            rel="noopener"
                            class="legal-link"
                        >
                            {{ t('oauth.common.tosName') }}
                        </a>
                    </template>
                    <template #privacy>
                        <a
                            :href="application.policyUri"
                            target="_blank"
                            rel="noopener"
                            class="legal-link"
                        >
                            {{ t('oauth.common.privacyName') }}
                        </a>
                    </template>
                </i18n-t>
            </div>
            <div class="consent-footer">
                <CaomeiButton
                    variant="secondary"
                    class="btn-deny"
                    :disabled="submitting"
                    @click="denyConsent"
                >
                    {{ t('oauth.consent.deny') }}
                </CaomeiButton>
                <CaomeiButton
                    class="btn-allow"
                    :loading="submitting"
                    :disabled="submitting"
                    @click="allowConsent"
                >
                    {{ submitting ? t('oauth.consent.processing') : t('oauth.consent.allow') }}
                </CaomeiButton>
            </div>
        </div>
    </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { useOAuthConsent } from '@/composables/use-oauth-consent'
import { usePageMeta } from '@/composables/utils/use-page-meta'
import { useNoIndex } from '@/composables/utils/use-no-index'

const { t } = useI18n()
usePageMeta('oauth.consent.title')
useNoIndex()

const {
    loading,
    hasError,
    applicationName,
    application,
    isTrustedClient,
    parsedScopes,
    config,
    oauthParams,
    submitting,
    handleGoHome,
    allowConsent,
    denyConsent,
} = await useOAuthConsent()

const legalKeypath = computed(() => {
    const hasTos = !!application.value?.tosUri
    const hasPrivacy = !!application.value?.policyUri
    if (hasTos && hasPrivacy) {
        return 'oauth.consent.legalBoth'
    }
    return hasTos ? 'oauth.consent.legalTerms' : 'oauth.consent.legalPrivacy'
})
</script>

<style lang="scss" scoped>

.oauth-consent {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 100vh;
    min-height: 100dvh;
    padding: 2rem;
    background-color: var(--admin-bg);

    .consent-container {
        width: 100%;
        max-width: 600px;
        padding: 2rem;
        background: var(--admin-surface);
        border-radius: 1rem;
        box-shadow: var(--admin-shadow);
    }

    .loading-container,
    .error-container {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        max-width: 600px;
        min-height: 400px;
    }

    .loading-content,
    .error-content {
        padding: 3rem 2rem;
        text-align: center;
        background: var(--admin-surface);
        border-radius: 1rem;
        box-shadow: var(--admin-shadow);
    }

    .loading-icon {
        margin-bottom: 1rem;
        color: var(--color-primary-text);
        font-size: $font-size-5xl;
    }

    .error-icon {
        margin-bottom: 1rem;
        color: var(--red-500);
        font-size: $font-size-5xl;
    }

    .error-content h2 {
        margin-bottom: 1rem;
        color: var(--admin-text);
        font-size: $font-size-2xl;
    }

    .error-content p {
        margin-bottom: 2rem;
        color: var(--admin-muted);
        line-height: 1.6;
    }

    .consent-header {
        margin-bottom: 2rem;
        text-align: center;

        .consent-title {
            margin-bottom: 0.5rem;
            color: var(--admin-text);
            font-weight: 600;
            font-size: $font-size-2xl;
        }

        .consent-subtitle {
            color: var(--admin-muted);
        }
    }

    .consent-body {
        margin-bottom: 2rem;

        .application-logo {
            display: flex;
            justify-content: center;
            margin-bottom: 1.5rem;

            img {
                max-width: 80px;
                max-height: 80px;
                border-radius: 0.5rem;
                box-shadow: 0 2px 8px rgb(0 0 0 / 0.1);
            }
        }

        .application-info {
            margin-bottom: 1.5rem;
            padding: 1rem;
            background: var(--admin-surface-muted);
            border-radius: 0.5rem;

            h3 {
                margin-bottom: 0.75rem;
                color: var(--admin-text);
                font-size: $font-size-base;
            }

            .info-item {
                margin-bottom: 0.5rem;
                color: var(--admin-muted);
                font-size: $font-size-sm;

                &:last-child {
                    margin-bottom: 0;
                }

                strong {
                    color: var(--admin-text);
                }

                a {
                    color: var(--color-primary-text);
                    text-decoration: none;

                    &:hover {
                        text-decoration: underline;
                    }
                }
            }
        }

        .scopes-list {
            h3 {
                margin-bottom: 1rem;
                font-size: $font-size-base;
            }

            .trusted-client-badge {
                display: flex;
                gap: 0.5rem;
                align-items: center;
                margin-bottom: 1rem;
                padding: 0.5rem 0.75rem;
                color: #166534; // 深绿色文字
                font-size: $font-size-sm;
                background: #f0fdf4; // 浅绿色背景
                border: 1px solid #bbf7d0; // 绿色边框
                border-radius: 0.5rem;

                i {
                    font-size: $font-size-lg;
                }
            }

            ul {
                padding: 0;
                list-style: none;

                li {
                    display: flex;
                    gap: 0.5rem;
                    align-items: center;
                    padding: 0.5rem 0;
                    color: var(--admin-muted);

                    i {
                        color: var(--color-primary-text);
                    }
                }
            }

            .no-scopes {
                padding: 1rem;
                text-align: center;
                background: var(--admin-surface-muted);
                border-radius: 0.5rem;

                p {
                    margin: 0;
                    color: var(--admin-muted);
                }
            }
        }
    }

    .legal-info {
        margin-bottom: 2rem;
        padding: 1rem;
        background: #eff6ff; // 浅蓝色背景
        border: 1px solid #bfdbfe; // 蓝色边框
        border-radius: 0.5rem;

        .legal-text {
            margin: 0;
            color: var(--admin-muted);
            font-size: $font-size-sm;
            line-height: 1.5;
            text-align: center;

            .legal-link {
                color: var(--color-primary-text);
                font-weight: 500;
                text-decoration: none;

                &:hover {
                    text-decoration: underline;
                }
            }
        }
    }

    .consent-footer {
        display: flex;
        gap: 1rem;
        justify-content: flex-end;

        .btn-allow {
            &:disabled {
                cursor: not-allowed;
                opacity: 0.6;
            }
        }
    }

    // 调试信息样式
    .debug-info {
        margin-top: 1.5rem;
        padding-top: 1.5rem;
        border-top: 1px solid var(--admin-border);

        details {
            padding: 0.75rem;
            background: var(--admin-surface-muted);
            border-radius: 0.5rem;

            summary {
                color: var(--admin-muted);
                font-weight: 500;
                cursor: pointer;
                user-select: none;

                &:hover {
                    color: var(--admin-text);
                }
            }

            pre {
                margin-top: 0.75rem;
                color: var(--admin-muted);
                font-size: $font-size-xs;
                white-space: pre-wrap;
                word-break: break-all;
            }
        }
    }

    // 响应式设计
    @media (width <= 768px) {
        .oauth-consent {
            padding: 1rem;

            .consent-container,
            .loading-content,
            .error-content {
                padding: 1.5rem;
            }

            .legal-info {
                .legal-text {
                    font-size: $font-size-sm;
                    text-align: left;
                }
            }

            .consent-footer {
                flex-direction: column;

                .btn-deny,
                .btn-allow {
                    width: 100%;
                }
            }
        }
    }
}

@include dark-mode {
    .oauth-consent {
        .trusted-client-badge {
            color: #4ade80;
            background: rgb(22 101 52 / 0.18);
            border-color: rgb(22 101 52 / 0.45);
        }

        .legal-info {
            background: rgb(30 64 175 / 0.18);
            border-color: rgb(37 99 235 / 0.45);
        }
    }
}
</style>
