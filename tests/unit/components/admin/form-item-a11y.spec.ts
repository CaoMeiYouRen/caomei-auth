import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * 直接使用 CaomeiFormItem + CaomeiSelect / CaomeiMultiSelect / CaomeiTextarea 的必填字段
 * 必须消费插槽 `field.required` / `field['aria-required']`（阶段 41 M2.1）。
 *
 * 字段族 BaseInputV2 / BasePasswordV2 / BasePhoneInputV2 已自行转发；这里覆盖绕过字段族、
 * 直接拼 CaomeiFormItem 的必填控件，避免只渲染视觉星号而缺少无障碍必填语义。
 */
const FILES = [
    'components/admin/sso/create-provider-dialog.vue',
    'components/admin/sso/saml-config-form.vue',
    'components/admin/oauth/create-application-dialog.vue',
] as const

function read(file: string): string {
    return fs.readFileSync(path.join(process.cwd(), file), 'utf8')
}

function requiredBlocks(source: string): string[] {
    const blocks: string[] = []
    const pattern = /<CaomeiFormItem\b[^>]*\brequired\b[^>]*>[\s\S]*?<\/CaomeiFormItem>/gu
    for (const match of source.matchAll(pattern)) {
        blocks.push(match[0])
    }
    return blocks
}

describe('直接 CaomeiFormItem 必填字段 a11y 接线', () => {
    it.each(FILES)('%s 的必填字段消费 aria-required（原生控件同时消费 required）', (file) => {
        const blocks = requiredBlocks(read(file))
        expect(blocks.length, `${file} 应至少有一个必填 CaomeiFormItem`).toBeGreaterThan(0)
        for (const block of blocks) {
            expect(block, `${file} 必填字段缺少 aria-required 接线`).toContain(`:aria-required="field['aria-required']"`)
            if (/<Caomei(?:Textarea|MultiSelect)/u.test(block)) {
                expect(block, `${file} 原生控件缺少 required 接线`).toContain(':required="field.required"')
            }
        }
    })
})
