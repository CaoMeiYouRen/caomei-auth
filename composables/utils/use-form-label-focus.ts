import { ref } from 'vue'

interface Focusable {
    focus: () => void
}

/**
 * 让 FormItem 的视觉标签可点击聚焦。
 *
 * caomei-ui 的 FormItem 标签是 `<span aria-labelledby>`，不是原生 `<label for>`；
 * 这里在项目封装层补一次点击转发，保持与原生 label 接近的行为，不修改组件库。
 */
export function useFormLabelFocus() {
    const inputRef = ref<Focusable | null>(null)

    function onFormItemClick(event: MouseEvent) {
        const target = event.target as HTMLElement | null
        if (target?.closest('.caomei-form-item__label')) {
            inputRef.value?.focus()
        }
    }

    return { inputRef, onFormItemClick }
}
