<template>
    <CaomeiFormItem
        :id="id"
        :label="label"
        :error="error"
        :required="required"
        :name="name"
        @click="onFormItemClick"
    >
        <template #default="field">
            <CaomeiInputGroup class="phone-input">
                <CaomeiSelect
                    v-model="region"
                    :options="options"
                    option-label="label"
                    option-value="value"
                    :aria-label="t('auth.phone.regionLabel')"
                    @update:model-value="formatPhone"
                />
                <CaomeiInput
                    :id="field.id"
                    ref="inputRef"
                    v-model="phoneNumber"
                    :name="field.name"
                    type="tel"
                    inputmode="tel"
                    autocomplete="tel"
                    :placeholder="placeholder || t('auth.phone.placeholder')"
                    :invalid="field.invalid"
                    :required="required"
                    :aria-required="required ? 'true' : undefined"
                    v-bind="$attrs"
                    :aria-labelledby="field['aria-labelledby']"
                    :aria-describedby="field['aria-describedby']"
                    @update:model-value="formatPhone"
                />
            </CaomeiInputGroup>
        </template>
    </CaomeiFormItem>
</template>

<script lang="ts" setup>
import { ref, watch } from 'vue'
import pkg, { type RegionCode, type RegionCodeUnknown } from 'google-libphonenumber'
import { SUPPORTED_REGIONS, formatPhoneNumber, phoneUtil } from '@/utils/shared/phone'
import { useI18nText } from '@/composables/utils/use-i18n-text'
import { useFormLabelFocus } from '@/composables/utils/use-form-label-focus'

const { PhoneNumberFormat } = pkg

defineOptions({
    inheritAttrs: false,
})

const props = withDefaults(defineProps<{
    id: string
    label?: string
    error?: string
    modelValue: string
    placeholder?: string
    defaultRegion?: string
    required?: boolean
    name?: string
}>(), {
    label: '',
    error: '',
    placeholder: '',
    defaultRegion: 'CN',
    required: false,
    name: '',
})

const emit = defineEmits<{
    (e: 'update:modelValue', value: string): void
}>()

const t = useI18nText()
const { inputRef, onFormItemClick } = useFormLabelFocus()

const options = SUPPORTED_REGIONS.map((item) => ({
    label: `${item.region} +${item.countryCode}`,
    value: item.region,
}))
const region = ref<RegionCode | RegionCodeUnknown>(props.defaultRegion as RegionCode)
const phoneNumber = ref('')

function formatPhone() {
    try {
        if (phoneNumber.value && region.value) {
            emit('update:modelValue', formatPhoneNumber(phoneNumber.value, region.value))
            return
        }
        emit('update:modelValue', '')
    } catch {
        emit('update:modelValue', '')
    }
}

watch(() => props.modelValue, (newValue) => {
    if (!newValue) {
        region.value = props.defaultRegion as RegionCode
        phoneNumber.value = ''
        return
    }
    try {
        const parsed = phoneUtil.parse(newValue)
        region.value = phoneUtil.getRegionCodeForNumber(parsed) || (props.defaultRegion as RegionCode)
        phoneNumber.value = phoneUtil.format(parsed, PhoneNumberFormat.NATIONAL)
    } catch {
        region.value = props.defaultRegion as RegionCode
        phoneNumber.value = ''
    }
})
</script>

<style scoped lang="scss">
.phone-input {
    /* 国码选择器保持固定宽度：InputGroup 默认让成员等分剩余空间。
     * `[class]` 抬一档特异性，压过库内 `.caomei-input-group > :is(...)` 的宽度规则。 */
    &[class] :deep(.caomei-select__field) {
        flex: 0 0 7.5rem;
        width: auto;
        max-width: none;
    }
}
</style>
