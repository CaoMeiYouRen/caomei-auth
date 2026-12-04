<template>
    <CaomeiFormItem
        :id="id"
        :label="label"
        :error="error"
        :hint="hint"
        :required="required"
        :name="name"
        @click="onFormItemClick"
    >
        <template #default="field">
            <div :class="{'code-row': $slots.append}">
                <CaomeiInput
                    :id="field.id"
                    ref="inputRef"
                    :name="field.name"
                    :model-value="modelValue"
                    :type="type"
                    :placeholder="placeholder"
                    :disabled="disabled"
                    :invalid="field.invalid"
                    :required="required"
                    :aria-required="required ? 'true' : undefined"
                    v-bind="$attrs"
                    :aria-labelledby="field['aria-labelledby']"
                    :aria-describedby="field['aria-describedby']"
                    @update:model-value="$emit('update:modelValue', $event)"
                />
                <slot name="append" />
            </div>
        </template>
    </CaomeiFormItem>
</template>

<script setup lang="ts">
import type { InputType } from 'caomei-ui'
import { useFormLabelFocus } from '@/composables/utils/use-form-label-focus'

defineOptions({
    inheritAttrs: false,
})

const { inputRef, onFormItemClick } = useFormLabelFocus()

withDefaults(defineProps<{
    id: string
    label?: string
    modelValue: string
    placeholder?: string
    error?: string
    hint?: string
    type?: InputType
    disabled?: boolean
    required?: boolean
    name?: string
}>(), {
    label: '',
    placeholder: '',
    error: '',
    hint: '',
    type: 'text',
    disabled: false,
    required: false,
    name: '',
})

defineEmits<{
    (e: 'update:modelValue', value: string): void
}>()
</script>

<style scoped lang="scss">
.code-row {
    display: flex;
    gap: 0.5rem;
    align-items: flex-start;

    :deep(.caomei-input) {
        /* 360 下输入框的默认 min-width: auto 会被占位文案撑开，把按钮挤出卡片 */
        flex: 1 1 0;
        min-width: 0;
    }
}
</style>
