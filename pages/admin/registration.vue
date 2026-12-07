<template>
    <div class="admin-registration">
        <header class="admin-registration__header">
            <div>
                <h1 class="admin-registration__title">
                    {{ t('admin.registration.title') }}
                </h1>
                <p class="admin-registration__subtitle">
                    {{ t('admin.registration.subtitle') }}
                </p>
            </div>
            <div class="admin-registration__actions">
                <CaomeiButton
                    variant="secondary"
                    :loading="loading"
                    @click="loadRules"
                >
                    {{ t('admin.registration.refresh') }}
                </CaomeiButton>
                <CaomeiButton @click="openAddDialog">
                    {{ t('admin.registration.add') }}
                </CaomeiButton>
            </div>
        </header>

        <p class="admin-registration__hint">
            {{ t('admin.registration.hint') }}
        </p>

        <section class="admin-registration__filters" :aria-label="t('admin.registration.filtersLabel')">
            <CaomeiSelect
                v-model="filters.type"
                :options="typeFilterOptions"
                option-label="label"
                option-value="value"
                :label="t('admin.registration.type')"
                allow-empty-value
            />
            <CaomeiSelect
                v-model="filters.mode"
                :options="modeFilterOptions"
                option-label="label"
                option-value="value"
                :label="t('admin.registration.mode')"
                allow-empty-value
            />
            <CaomeiSelect
                v-model="filters.status"
                :options="statusFilterOptions"
                option-label="label"
                option-value="value"
                :label="t('admin.registration.status')"
                allow-empty-value
            />
            <CaomeiInput
                v-model="filters.keyword"
                :label="t('admin.registration.filterValueLabel')"
                :placeholder="t('admin.registration.filterValuePlaceholder')"
            />
        </section>

        <div class="admin-registration__table-wrapper">
            <table class="admin-registration__table">
                <thead>
                    <tr>
                        <th>{{ t('admin.registration.type') }}</th>
                        <th>{{ t('admin.registration.mode') }}</th>
                        <th>{{ t('admin.registration.value') }}</th>
                        <th>{{ t('admin.registration.note') }}</th>
                        <th>{{ t('admin.registration.enabled') }}</th>
                        <th>{{ t('admin.registration.actions') }}</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="rule in filteredRules" :key="rule.id">
                        <td>{{ typeLabel(rule.type) }}</td>
                        <td>{{ modeLabel(rule.mode) }}</td>
                        <td><code>{{ rule.value }}</code></td>
                        <td>{{ rule.note || '-' }}</td>
                        <td>
                            <input
                                type="checkbox"
                                :checked="rule.enabled"
                                @change="toggleRule(rule, ($event.target as HTMLInputElement).checked)"
                            >
                        </td>
                        <td>
                            <CaomeiButton
                                variant="secondary"
                                tone="danger"
                                size="sm"
                                @click="removeRule(rule)"
                            >
                                {{ t('admin.registration.delete') }}
                            </CaomeiButton>
                        </td>
                    </tr>
                    <tr v-if="!filteredRules.length">
                        <td colspan="6" class="admin-registration__empty">
                            {{ rules.length ? t('admin.registration.noMatch') : t('admin.registration.empty') }}
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>

        <BaseDialogV2
            :visible="showAddDialog"
            :title="t('admin.registration.addTitle')"
            size="md"
            :closable="!saving"
            :close-on-esc="!saving"
            :close-on-overlay="!saving"
            @update:visible="showAddDialog = $event"
        >
            <form class="admin-registration__dialog-form" @submit.prevent="createRule">
                <CaomeiSelect
                    v-model="draft.type"
                    :options="typeOptions"
                    option-label="label"
                    option-value="value"
                    :label="t('admin.registration.type')"
                />
                <CaomeiSelect
                    v-model="draft.mode"
                    :options="modeOptions"
                    option-label="label"
                    option-value="value"
                    :label="t('admin.registration.mode')"
                />
                <CaomeiInput
                    v-model="draft.value"
                    :label="t('admin.registration.value')"
                    :placeholder="t('admin.registration.valuePlaceholder')"
                    :invalid="valueInvalid"
                    @update:model-value="valueInvalid = false"
                />
                <CaomeiInput
                    v-model="draft.note"
                    :label="t('admin.registration.note')"
                    :placeholder="t('admin.registration.notePlaceholder')"
                />
                <div class="admin-registration__dialog-actions">
                    <CaomeiButton variant="secondary" @click="showAddDialog = false">
                        {{ t('admin.registration.cancel') }}
                    </CaomeiButton>
                    <CaomeiButton type="submit" :loading="saving">
                        {{ t('admin.registration.addSubmit') }}
                    </CaomeiButton>
                </div>
            </form>
        </BaseDialogV2>
    </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useToast } from 'caomei-ui'
import { getApiErrorMessage } from '@/utils/shared/api-error'
import { usePageMeta } from '@/composables/utils/use-page-meta'

interface RegistrationRuleRow {
    id: string
    type: 'email-domain' | 'phone-country'
    mode: 'allow' | 'deny'
    value: string
    enabled: boolean
    note: string | null
}

definePageMeta({ layout: 'admin' })
usePageMeta('admin.registration.title', 'admin.registration.subtitle')

const { t } = useI18n()
const toast = useToast()

const rules = ref<RegistrationRuleRow[]>([])
const loading = ref(false)
const saving = ref(false)
const showAddDialog = ref(false)
const draft = reactive({ type: 'email-domain' as RegistrationRuleRow['type'], mode: 'deny' as RegistrationRuleRow['mode'], value: '', note: '' })
/** 匹配值为空时给出可见错误，而不是静默返回（用户反馈「点新增无响应」） */
const valueInvalid = ref(false)

/** 列表筛选：空串表示不限；关键字按匹配值做包含匹配 */
const filters = reactive({
    type: '' as '' | RegistrationRuleRow['type'],
    mode: '' as '' | RegistrationRuleRow['mode'],
    status: '' as '' | 'enabled' | 'disabled',
    keyword: '',
})

const typeOptions = computed(() => [
    { label: t('admin.registration.typeOptions.email'), value: 'email-domain' },
    { label: t('admin.registration.typeOptions.phone'), value: 'phone-country' },
])
const modeOptions = computed(() => [
    { label: t('admin.registration.modeOptions.allow'), value: 'allow' },
    { label: t('admin.registration.modeOptions.deny'), value: 'deny' },
])
const typeFilterOptions = computed(() => [
    { label: t('admin.registration.allTypes'), value: '' },
    ...typeOptions.value,
])
const modeFilterOptions = computed(() => [
    { label: t('admin.registration.allModes'), value: '' },
    ...modeOptions.value,
])
const statusFilterOptions = computed(() => [
    { label: t('admin.registration.allStatus'), value: '' },
    { label: t('admin.registration.statusEnabled'), value: 'enabled' },
    { label: t('admin.registration.statusDisabled'), value: 'disabled' },
])

const filteredRules = computed(() => {
    const keyword = filters.keyword.trim().toLowerCase()
    return rules.value.filter((rule) => {
        if (filters.type && rule.type !== filters.type) {
            return false
        }
        if (filters.mode && rule.mode !== filters.mode) {
            return false
        }
        if (filters.status === 'enabled' && !rule.enabled) {
            return false
        }
        if (filters.status === 'disabled' && rule.enabled) {
            return false
        }
        return !keyword || rule.value.toLowerCase().includes(keyword)
    })
})

const openAddDialog = () => {
    draft.type = 'email-domain'
    draft.mode = 'deny'
    draft.value = ''
    draft.note = ''
    valueInvalid.value = false
    showAddDialog.value = true
}

const typeLabel = (type: RegistrationRuleRow['type']) => type === 'phone-country'
    ? t('admin.registration.typeOptions.phone')
    : t('admin.registration.typeOptions.email')
const modeLabel = (mode: RegistrationRuleRow['mode']) => mode === 'allow'
    ? t('admin.registration.modeOptions.allow')
    : t('admin.registration.modeOptions.deny')

const loadRules = async () => {
    try {
        loading.value = true
        const { data } = await $fetch<{ success: boolean, data: { rules: RegistrationRuleRow[] } }>('/api/admin/registration/rules')
        rules.value = data.rules
    } catch (error: unknown) {
        toast.danger({ title: t('admin.registration.failed'), description: getApiErrorMessage(error, t('admin.registration.failed')), duration: 3000 })
    } finally {
        loading.value = false
    }
}

const createRule = async () => {
    /* 防重复提交：Enter 与 submit 可能同时到达，saving 期间直接忽略 */
    if (saving.value) {
        return
    }
    if (!draft.value.trim()) {
        valueInvalid.value = true
        toast.danger({ title: t('admin.registration.valueRequired'), duration: 3000 })
        return
    }
    try {
        saving.value = true
        await $fetch('/api/admin/registration/rules', {
            method: 'POST',
            body: { type: draft.type, mode: draft.mode, value: draft.value, note: draft.note || null },
        })
        draft.value = ''
        draft.note = ''
        showAddDialog.value = false
        /* 清空筛选，确保新建规则立即可见 */
        filters.type = ''
        filters.mode = ''
        filters.status = ''
        filters.keyword = ''
        toast.success({ title: t('admin.registration.saved'), duration: 3000 })
        await loadRules()
    } catch (error: unknown) {
        toast.danger({ title: t('admin.registration.failed'), description: getApiErrorMessage(error, t('admin.registration.failed')), duration: 3000 })
    } finally {
        saving.value = false
    }
}

const toggleRule = async (rule: RegistrationRuleRow, enabled: boolean) => {
    try {
        await $fetch(`/api/admin/registration/rules/${rule.id}`, { method: 'PUT', body: { enabled } })
        toast.success({ title: t('admin.registration.saved'), duration: 3000 })
        await loadRules()
    } catch (error: unknown) {
        toast.danger({ title: t('admin.registration.failed'), description: getApiErrorMessage(error, t('admin.registration.failed')), duration: 3000 })
    }
}

const removeRule = async (rule: RegistrationRuleRow) => {
    try {
        await $fetch(`/api/admin/registration/rules/${rule.id}`, { method: 'DELETE' })
        toast.success({ title: t('admin.registration.deleted'), duration: 3000 })
        await loadRules()
    } catch (error: unknown) {
        toast.danger({ title: t('admin.registration.failed'), description: getApiErrorMessage(error, t('admin.registration.failed')), duration: 3000 })
    }
}

onMounted(loadRules)
</script>

<style lang="scss" scoped>
.admin-registration {
    padding: 1.5rem;

    &__header {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-start;
        justify-content: space-between;
        gap: 1rem;
    }

    &__title {
        margin: 0;
        font-size: $font-size-2xl;
    }

    &__subtitle,
    &__hint {
        margin: 0.25rem 0 0;
        color: var(--text-muted, #6b7280);
        font-size: $font-size-sm;
    }

    &__actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.75rem;
        align-items: center;
    }

    &__filters {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
        gap: 1rem;
        align-items: end;
        margin: 1.5rem 0;
    }

    &__dialog-form {
        display: flex;
        flex-direction: column;
        gap: 1rem;
    }

    &__dialog-actions {
        display: flex;
        justify-content: flex-end;
        gap: 0.75rem;
    }

    &__table-wrapper {
        overflow-x: auto;
        border: 1px solid var(--admin-border, #e5e7eb);
        border-radius: 0.5rem;
    }

    &__table {
        width: 100%;
        border-collapse: collapse;
        font-size: $font-size-sm;

        th,
        td {
            padding: 0.625rem 0.75rem;
            text-align: left;
            border-bottom: 1px solid var(--admin-border, #e5e7eb);
        }

        th {
            font-weight: 600;
            background: var(--admin-surface-muted, #f9fafb);
        }
    }

    &__empty {
        text-align: center;
        color: var(--text-muted, #6b7280);
    }

    @media (width <= 768px) {
        padding: 1rem;

        &__actions {
            width: 100%;

            :deep(button) {
                flex: 1;
            }
        }
    }
}
</style>
