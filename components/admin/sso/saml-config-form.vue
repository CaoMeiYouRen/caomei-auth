<template>
    <section class="config-section">
        <h4 class="config-section__title">
            {{ t('admin.sso.saml.title') }}
        </h4>

        <div class="config-section__fields">
            <BaseInputV2
                id="entryPoint"
                v-model="localModel.entryPoint"
                :label="t('admin.sso.saml.entryPoint')"
                :placeholder="t('admin.sso.saml.entryPointPlaceholder')"
                required
            />

            <CaomeiFormItem
                id="certificate"
                :label="t('admin.sso.saml.cert')"
                :hint="t('admin.sso.saml.certHint')"
                required
            >
                <template #default="field">
                    <CaomeiTextarea
                        :id="field.id"
                        v-model="localModel.certificate"
                        :rows="8"
                        placeholder="-----BEGIN CERTIFICATE-----&#10;...&#10;-----END CERTIFICATE-----"
                        :aria-labelledby="field['aria-labelledby']"
                        :aria-describedby="field['aria-describedby']"
                        :required="field.required"
                        :aria-required="field['aria-required']"
                    />
                </template>
            </CaomeiFormItem>

            <CaomeiFormItem
                id="signingKey"
                :label="t('admin.sso.saml.privateKey')"
                :hint="secretConfigured ? t('admin.sso.saml.privateKeyConfigured') : t('admin.sso.saml.privateKeyHint')"
            >
                <template #default="field">
                    <CaomeiTextarea
                        :id="field.id"
                        v-model="localModel.signingKey"
                        :rows="8"
                        placeholder="-----BEGIN PRIVATE KEY-----&#10;...&#10;-----END PRIVATE KEY-----"
                        :aria-labelledby="field['aria-labelledby']"
                        :aria-describedby="field['aria-describedby']"
                    />
                </template>
            </CaomeiFormItem>

            <CaomeiButton
                v-if="secretConfigured"
                type="button"
                variant="secondary"
                @click="emit('clear-secret')"
            >
                {{ t('admin.sso.saml.clearSecret') }}
            </CaomeiButton>

            <CaomeiFormItem
                id="attributeConsumingServiceIndex"
                :label="t('admin.sso.saml.spIndex')"
            >
                <template #default="field">
                    <CaomeiInputNumber
                        :id="field.id"
                        :model-value="localModel.attributeConsumingServiceIndex"
                        placeholder="0"
                        :aria-labelledby="field['aria-labelledby']"
                        :aria-describedby="field['aria-describedby']"
                        @update:model-value="updateServiceIndex"
                    />
                </template>
            </CaomeiFormItem>
        </div>
    </section>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

const props = defineProps<{
    /** 详情接口已返回打码值：提示「已配置」，留空保存表示保留 */
    secretConfigured?: boolean
    modelValue: {
        entryPoint: string
        certificate: string
        signingKey: string
        attributeConsumingServiceIndex: number
    }
}>()

const emit = defineEmits<{
    (e: 'update:modelValue', value: typeof props.modelValue): void
    (e: 'clear-secret'): void
}>()

const { t } = useI18n()

// Create a local copy to avoid mutating prop
const localModel = ref({ ...props.modelValue })

// Watch for prop changes to update local copy
watch(() => props.modelValue, (newVal) => {
    if (JSON.stringify(newVal) !== JSON.stringify(localModel.value)) {
        localModel.value = { ...newVal }
    }
}, { deep: true })

// Watch for local changes to emit update
watch(localModel, (newVal) => {
    emit('update:modelValue', { ...newVal })
}, { deep: true })

/** `CaomeiInputNumber` 的清空态为 `null`，回填为 `0` 保持模型为数字（与迁移前的数字语义一致，`0` 与 `undefined` 在唯一消费方等价） */
function updateServiceIndex(value: number | null) {
    localModel.value.attributeConsumingServiceIndex = value ?? 0
}
</script>

<style lang="scss" scoped>
.config-section {
    margin-bottom: 1.5rem;
    padding-bottom: 1.5rem;
    border-bottom: 1px solid var(--admin-border);

    &__title {
        margin: 0 0 1rem;
        color: var(--color-primary);
        font-size: $font-size-lg;
        font-weight: 600;
    }

    &__fields {
        display: flex;
        flex-direction: column;
        gap: 1.25rem;
    }
}
</style>
