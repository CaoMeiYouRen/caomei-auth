<template>
    <div class="oauth-clients-page">
        <div class="container">
            <!-- 页面标题 -->
            <div class="page-header">
                <div class="header-content">
                    <h1 class="page-title">
                        <i class="mdi mdi-key-variant" />
                        {{ t('oauth.clients.title') }}
                    </h1>
                    <p class="page-description">
                        {{ t('oauth.clients.description') }}
                    </p>
                </div>
                <div class="header-actions">
                    <CaomeiButton
                        variant="secondary"
                        @click="goProfile"
                    >
                        <template #icon>
                            <i class="mdi mdi-arrow-left" aria-hidden="true" />
                        </template>
                        {{ t('oauth.clients.backProfile') }}
                    </CaomeiButton>
                    <CaomeiButton
                        variant="secondary"
                        @click="goSecurity"
                    >
                        <template #icon>
                            <i class="mdi mdi-shield-account" aria-hidden="true" />
                        </template>
                        {{ t('oauth.clients.security') }}
                    </CaomeiButton>
                </div>
            </div>

            <!-- 加载状态 -->
            <div v-if="loading" class="loading-container">
                <div class="loading-content">
                    <i class="loading-icon mdi mdi-loading mdi-spin" />
                    <p>{{ t('oauth.clients.loading') }}</p>
                </div>
            </div>

            <!-- 应用列表 -->
            <div v-else-if="authorizedApps.length > 0" class="apps-grid">
                <div
                    v-for="app in authorizedApps"
                    :key="app.clientId"
                    class="app-card"
                >
                    <div class="app-header">
                        <div class="app-logo">
                            <img
                                v-if="app.application.logoUri"
                                :src="app.application.logoUri"
                                :alt="app.application.name"
                            >
                            <i v-else class="mdi mdi-application" />
                        </div>
                        <div class="app-info">
                            <h2 class="app-name">
                                {{ app.application.name }}
                            </h2>
                            <p v-if="app.application.description" class="app-description">
                                {{ app.application.description }}
                            </p>
                            <a
                                v-if="app.application.clientUri"
                                :href="app.application.clientUri"
                                target="_blank"
                                rel="noopener"
                                class="app-website"
                            >
                                <i class="mdi mdi-open-in-new" />
                                {{ t('oauth.clients.visitWebsite') }}
                            </a>
                        </div>
                    </div>

                    <div class="app-details">
                        <div class="detail-item">
                            <strong>{{ t('oauth.clients.grantedAt') }}</strong>
                            <span>{{ formatDateTime(app.consentedAt) }}</span>
                        </div>
                        <div class="detail-item">
                            <strong>{{ t('oauth.clients.permissions') }}</strong>
                            <div class="scopes-list">
                                <span
                                    v-for="scope in app.scopes"
                                    :key="scope"
                                    class="scope-tag"
                                >
                                    {{ getScopeDescription(scope) }}
                                </span>
                                <span v-if="app.scopes.length === 0" class="no-scopes">
                                    {{ t('oauth.clients.noScopes') }}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div class="app-actions">
                        <div class="app-links">
                            <CaomeiButton
                                v-if="app.application.tosUri"
                                variant="ghost"
                                size="sm"
                                @click="openLink(app.application.tosUri)"
                            >
                                {{ t('oauth.common.tosName') }}
                            </CaomeiButton>
                            <CaomeiButton
                                v-if="app.application.policyUri"
                                variant="ghost"
                                size="sm"
                                @click="openLink(app.application.policyUri)"
                            >
                                {{ t('oauth.common.privacyName') }}
                            </CaomeiButton>
                        </div>
                        <CaomeiButton
                            tone="danger"
                            size="sm"
                            :loading="revokingApps.has(app.clientId)"
                            @click="confirmRevokeAuthorization(app)"
                        >
                            {{ t('oauth.clients.revoke') }}
                        </CaomeiButton>
                    </div>
                </div>
            </div>

            <!-- 空状态 -->
            <div v-else class="empty-state">
                <div class="empty-content">
                    <i class="empty-icon mdi mdi-key-variant" />
                    <h2>{{ t('oauth.clients.emptyTitle') }}</h2>
                    <p>{{ t('oauth.clients.emptyDescription') }}</p>
                    <CaomeiButton
                        variant="secondary"
                        @click="goDocs"
                    >
                        {{ t('oauth.clients.learnMore') }}
                    </CaomeiButton>
                </div>
            </div>
        </div>

        <!-- 撤销授权确认对话框 -->
        <BaseDialogV2
            v-model:visible="showRevokeDialog"
            :title="t('oauth.clients.dialogTitle')"
            size="md"
            :closable="!revoking"
            :close-on-esc="!revoking"
            :close-on-overlay="!revoking"
        >
            <div class="revoke-dialog-content">
                <i18n-t keypath="oauth.clients.revokeConfirm" tag="p">
                    <template #name>
                        <strong>{{ selectedApp?.application?.name }}</strong>
                    </template>
                </i18n-t>
                <CaomeiAlert
                    tone="warning"
                    :title="t('oauth.clients.revokeWarningTitle')"
                >
                    <ul>
                        <li>{{ t('oauth.clients.revokeWarningAccess') }}</li>
                        <li>{{ t('oauth.clients.revokeWarningLogin') }}</li>
                        <li>{{ t('oauth.clients.revokeWarningData') }}</li>
                    </ul>
                </CaomeiAlert>
            </div>

            <template #footer>
                <CaomeiButton
                    variant="secondary"
                    :disabled="revoking"
                    @click="showRevokeDialog = false"
                >
                    {{ t('oauth.clients.cancel') }}
                </CaomeiButton>
                <CaomeiButton
                    tone="danger"
                    :loading="revoking"
                    @click="revokeAuthorization"
                >
                    {{ t('oauth.clients.confirmRevoke') }}
                </CaomeiButton>
            </template>
        </BaseDialogV2>
    </div>
</template>

<script lang="ts" setup>
import { useOAuthClients } from '@/composables/use-oauth-clients'
import { usePageMeta } from '@/composables/utils/use-page-meta'
import { useNoIndex } from '@/composables/utils/use-no-index'

definePageMeta({
    layout: 'default',
})

const { t } = useI18n()
usePageMeta('oauth.clients.title', 'oauth.clients.description')
useNoIndex()

const {
    loading,
    authorizedApps,
    showRevokeDialog,
    selectedApp,
    revoking,
    revokingApps,
    getScopeDescription,
    confirmRevokeAuthorization,
    revokeAuthorization,
    openLink,
    goProfile,
    goSecurity,
    goDocs,
    formatDateTime,
} = await useOAuthClients()
</script>

<style lang="scss" scoped>

.oauth-clients-page {
    min-height: 100vh;
    min-height: 100dvh;
    background-color: var(--admin-bg);

    .container {
        max-width: 1200px;
        margin: 0 auto;
        padding: 2rem;
    }

    .page-header {
        display: flex;
        gap: 2rem;
        align-items: flex-start;
        justify-content: space-between;
        margin-bottom: 2rem;

        .header-content {
            flex: 1;

            .page-title {
                display: flex;
                gap: 0.75rem;
                align-items: center;
                margin-bottom: 0.5rem;
                color: var(--admin-text);
                font-weight: 600;
                font-size: $font-size-3xl;

                i {
                    color: var(--color-primary);
                }
            }

            .page-description {
                color: var(--admin-muted);
                font-size: $font-size-lg;
            }
        }

        .header-actions {
            display: flex;
            flex-shrink: 0;
            flex-wrap: wrap;
            gap: 0.5rem;
        }
    }

    .loading-container {
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 300px;

        .loading-content {
            text-align: center;

            .loading-icon {
                margin-bottom: 1rem;
                color: var(--color-primary);
                font-size: $font-size-5xl;
            }

            p {
                color: var(--admin-muted);
                font-size: $font-size-lg;
            }
        }
    }

    .apps-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
        gap: 1.5rem;
    }

    .app-card {
        padding: 1.5rem;
        background: var(--admin-surface);
        border: 1px solid var(--admin-border);
        border-radius: 1rem;
        box-shadow: var(--admin-shadow);
        transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease, opacity 0.2s ease, fill 0.2s ease;

        &:hover {
            box-shadow: 0 4px 16px rgb(0 0 0 / 0.15);
            transform: translateY(-2px);
        }

        .app-header {
            display: flex;
            gap: 1rem;
            margin-bottom: 1.5rem;

            .app-logo {
                display: flex;
                flex-shrink: 0;
                align-items: center;
                justify-content: center;
                width: 60px;
                height: 60px;
                background: var(--admin-surface-muted);
                border-radius: 0.75rem;

                img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                    border-radius: 0.75rem;
                }

                i {
                    color: var(--admin-muted);
                    font-size: $font-size-3xl;
                }
            }

            .app-info {
                flex: 1;
                min-width: 0;

                .app-name {
                    margin-bottom: 0.5rem;
                    color: var(--admin-text);
                    font-weight: 600;
                    font-size: $font-size-xl;
                }

                .app-description {
                    display: -webkit-box;
                    margin-bottom: 0.5rem;
                    overflow: hidden;
                    color: var(--admin-muted);
                    font-size: $font-size-sm;
                    line-height: 1.4;
                    line-clamp: 2;
                    -webkit-box-orient: vertical;
                }

                .app-website {
                    display: inline-flex;
                    gap: 0.25rem;
                    align-items: center;
                    color: var(--color-primary-text);
                    font-size: $font-size-sm;
                    text-decoration: none;

                    &:hover {
                        text-decoration: underline;
                    }

                    i {
                        font-size: $font-size-sm;
                    }
                }
            }
        }

        .app-details {
            margin-bottom: 1.5rem;

            .detail-item {
                margin-bottom: 1rem;

                &:last-child {
                    margin-bottom: 0;
                }

                strong {
                    display: block;
                    margin-bottom: 0.5rem;
                    color: var(--admin-text);
                    font-size: $font-size-sm;
                }

                >span {
                    color: var(--admin-muted);
                    font-size: $font-size-sm;
                }

                .scopes-list {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 0.5rem;

                    .scope-tag {
                        padding: 0.25rem 0.5rem;
                        color: var(--color-primary-on-soft);
                        font-weight: 500;
                        font-size: $font-size-xs;
                        background: var(--admin-primary-soft);
                        border-radius: 0.375rem;
                    }

                    .no-scopes {
                        color: var(--admin-muted);
                        font-size: $font-size-sm;
                        font-style: italic;
                    }
                }
            }
        }

        .app-actions {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding-top: 1rem;
            border-top: 1px solid var(--admin-border);

            .app-links {
                display: flex;
                gap: 0.5rem;
            }
        }
    }

    .empty-state {
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 400px;

        .empty-content {
            max-width: 400px;
            text-align: center;

            .empty-icon {
                margin-bottom: 1.5rem;
                color: var(--admin-muted);
                font-size: $font-size-6xl;
                opacity: 0.6;
            }

            h2 {
                margin-bottom: 1rem;
                color: var(--admin-text);
                font-size: $font-size-2xl;
            }

            p {
                margin-bottom: 2rem;
                color: var(--admin-muted);
                line-height: 1.6;
            }
        }
    }

    .revoke-dialog-content {
        p {
            margin-bottom: 1.5rem;
            line-height: 1.6;
        }

        ul {
            margin: 0;
            padding-left: 1.2rem;

            li {
                margin-bottom: 0.25rem;
                color: var(--admin-muted);
                font-size: $font-size-sm;
            }
        }
    }

    // 响应式设计
    @media (width <= 768px) {
        .container {
            padding: 1rem;
        }

        .apps-grid {
            grid-template-columns: 1fr;
        }

        .app-card {
            .app-header {
                .app-logo {
                    width: 50px;
                    height: 50px;
                }

                .app-info {
                    .app-name {
                        font-size: $font-size-lg;
                    }
                }
            }

            .app-actions {
                flex-direction: column;
                gap: 1rem;
                align-items: stretch;

                .app-links {
                    justify-content: center;
                }
            }
        }

        .page-header {
            .header-content {
                .page-title {
                    font-size: $font-size-2xl;
                }
            }

            flex-direction: column;
            gap: 1rem;
            align-items: stretch;

            .header-actions {
                align-self: flex-start;
                flex-wrap: wrap;
            }
        }
    }
}
</style>
