import { h, type VNodeChild } from 'vue'
import { CaomeiTooltipText } from 'caomei-ui'

/**
 * 复刻 `CaomeiDataTable` 默认文本单元格（阶段 27 M4.1 修正）。
 *
 * 受控排序的中性 accessor 会接管默认单元格取值；展示列改用 `cell` 时必须沿用
 * 默认的 `CaomeiTooltipText` 包裹与文本盒类名 / 列宽上限，否则表格行高与文本样式会漂移。
 */
export function dataTableCellText(value: string, width?: string): VNodeChild {
    const absoluteWidth = width && /^\d+(?:\.\d+)?(?:px|rem|em)$/u.test(width) ? width : undefined
    return h(CaomeiTooltipText, {
        class: absoluteWidth
            ? ['caomei-data-table__text', 'caomei-data-table__text--truncate']
            : 'caomei-data-table__text',
        style: absoluteWidth
            ? { maxWidth: `max(1ch, calc(${absoluteWidth} - 2 * var(--caomei-data-table-cell-padding-inline, var(--caomei-space-3))))` }
            : undefined,
        mode: 'auto',
    }, () => value)
}
