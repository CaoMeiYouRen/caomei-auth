import { focusFormLabelControl } from '@/utils/web/focus-form-label'

/**
 * 全局 FormItem 标签点击聚焦。
 *
 * 用捕获阶段一次性覆盖页面、对话框与第三方表单组件，避免在每个直接使用
 * `CaomeiFormItem` 的组件里重复补 `@click`。模块级标记防止 HMR 重复注册。
 */
let installed = false

export default defineNuxtPlugin(() => {
    if (installed) {
        return
    }
    installed = true
    document.addEventListener('click', focusFormLabelControl, true)
})
