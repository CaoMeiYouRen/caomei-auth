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
            <CaomeiPassword
                :id="field.id"
                ref="inputRef"
                :name="field.name"
                :model-value="modelValue"
                :placeholder="placeholder"
                :disabled="disabled"
                :feedback="feedback"
                :invalid="field.invalid"
                :required="required"
                :aria-required="required ? 'true' : undefined"
                v-bind="$attrs"
                :aria-labelledby="field['aria-labelledby']"
                :aria-describedby="field['aria-describedby']"
                @update:model-value="$emit('update:modelValue', $event)"
            />
            <slot name="append" />
        </template>
    </CaomeiFormItem>
</template>

<script setup lang="ts">
import { useFormLabelFocus } from '@/composables/utils/use-form-label-focus'

const { inputRef, onFormItemClick } = useFormLabelFocus()

defineOptions({
    inheritAttrs: false,
})

withDefaults(defineProps<{
    id: string
    label?: string
    modelValue: string
    placeholder?: string
    error?: string
    disabled?: boolean
    feedback?: boolean
    required?: boolean
    name?: string
}>(), {
    label: '',
    placeholder: '',
    error: '',
    disabled: false,
    feedback: false,
    required: false,
    name: '',
})

defineEmits<{
    (e: 'update:modelValue', value: string): void
}>()
</script>
