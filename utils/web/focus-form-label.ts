/**
 * 点击 FormItem 视觉标签时聚焦同组控件。
 *
 * caomei-ui 的 FormItem 标签是 `<span aria-labelledby>`，不是原生 `<label for>`；
 * 这里在应用层统一补一次点击转发，覆盖所有直接使用 FormItem 的页面与对话框。
 */
export function focusFormLabelControl(event: MouseEvent): boolean {
    const target = event.target as HTMLElement | null
    const label = target?.closest('.caomei-form-item__label')
    if (!label) {
        return false
    }

    const item = label.closest('.caomei-form-item')
    const control = item?.querySelector<HTMLElement>(
        'input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), [role="combobox"], [role="textbox"]',
    )
    if (!control) {
        return false
    }

    control.focus()
    return true
}
