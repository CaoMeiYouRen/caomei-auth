import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * 直接使用 CaomeiFormItem + CaomeiSelect / CaomeiMultiSelect / CaomeiTextarea 的必填字段
 * 必须消费插槽 `field.required` / `field['aria-required']`（阶段 41 M2.1）。
 *
 * 字段族 BaseInputV2 / BasePasswordV2 / BasePhoneInputV2 已自行转发；这里全仓扫描
 * components / pages / layouts 中绕过字段族、直接拼 CaomeiFormItem 的必填控件，
 * 避免只渲染视觉星号而缺少无障碍必填语义。
 */
const SCAN_DIRS = ['components', 'pages', 'layouts'] as const
const KNOWN_FILES = [
    'components/admin/sso/create-provider-dialog.vue',
    'components/admin/sso/saml-config-form.vue',
    'components/admin/oauth/create-application-dialog.vue',
] as const
/** 通用字段族包装器：自身接收 `required` 并直接给原生控件绑 `aria-required`，不消费 FormItem 插槽 */
const FIELD_WRAPPERS = new Set([
    'components/base/input-v2.vue',
    'components/base/password-v2.vue',
    'components/base/phone-input-v2.vue',
])

function read(file: string): string {
    return fs.readFileSync(path.join(process.cwd(), file), 'utf8')
}

function collectVueFiles(dir: string): string[] {
    const absolute = path.join(process.cwd(), dir)
    if (!fs.existsSync(absolute)) {
        return []
    }
    const files: string[] = []
    for (const entry of fs.readdirSync(absolute, { withFileTypes: true })) {
        const relative = path.join(dir, entry.name)
        if (entry.isDirectory()) {
            files.push(...collectVueFiles(relative))
        } else if (entry.isFile() && entry.name.endsWith('.vue')) {
            files.push(relative)
        }
    }
    return files
}

/** 匹配 `CaomeiFormItem` 开标签上的 `required` / `:required`，不把 `:aria-required` 当成必填声明 */
function hasRequiredProp(tag: string): boolean {
    return /(?:^|\s):?required(?=\s|=|\/?>)/u.test(tag)
}

function requiredBlocks(source: string): string[] {
    const blocks: string[] = []
    const opening = /<CaomeiFormItem\b[^>]*>/gu
    for (const match of source.matchAll(opening)) {
        if (!hasRequiredProp(match[0])) {
            continue
        }
        const start = match.index ?? 0
        const close = source.indexOf('</CaomeiFormItem>', start)
        blocks.push(close === -1 ? match[0] : source.slice(start, close + '</CaomeiFormItem>'.length))
    }
    return blocks
}

describe('直接 CaomeiFormItem 必填字段 a11y 接线', () => {
    const files = SCAN_DIRS.flatMap((dir) => collectVueFiles(dir))

    it('全仓扫描到的直接必填 CaomeiFormItem 均消费 aria-required（原生控件同时消费 required）', () => {
        const filesWithRequired: string[] = []
        for (const file of files) {
            if (FIELD_WRAPPERS.has(file)) {
                continue
            }
            const blocks = requiredBlocks(read(file))
            if (blocks.length === 0) {
                continue
            }
            filesWithRequired.push(file)
            for (const block of blocks) {
                if (/<CaomeiSelect\b/u.test(block)) {
                    /* 1.9.0 起 Select 由 required prop 输出 aria-required 并驱动隐藏原生 select 校验 */
                    expect(block, `${file} Select 所属 FormItem 缺少 name`).toMatch(/<CaomeiFormItem\b[^>]*\bname="[^"]+"/u)
                    expect(block, `${file} Select 必填字段缺少 required 接线`).toContain(':required="field.required"')
                    expect(block, `${file} Select 必填字段缺少 name 接线`).toContain(':name="field.name"')
                    expect(block, `${file} Select 必填字段缺少 invalid 接线`).toContain(':invalid="field.invalid"')
                    expect(block, `${file} Select 不应再单独透传 aria-required`).not.toContain(':aria-required=')
                    continue
                }
                expect(block, `${file} 必填字段缺少 aria-required 接线`).toContain(`:aria-required="field['aria-required']"`)
                if (/<Caomei(?:Textarea|MultiSelect)/u.test(block)) {
                    expect(block, `${file} 原生控件缺少 required 接线`).toContain(':required="field.required"')
                }
            }
        }
        expect(filesWithRequired).toEqual(expect.arrayContaining([...KNOWN_FILES]))
    })

    it('不把仅带 :aria-required 的开标签误判为必填块', () => {
        const source = '<CaomeiFormItem id="x" :aria-required="field[\'aria-required\']"><CaomeiSelect :aria-required="field[\'aria-required\']" /></CaomeiFormItem>'
        expect(requiredBlocks(source)).toEqual([])
    })
})
