import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
    checkDocsFrontDoor,
    countLines,
    extractH2Headings,
    extractLinkTargets,
    extractNavBlock,
    firstFencedBlockLines,
    main,
    normalizeHeadingText,
} from '../../../scripts/quality/check-docs-front-door.mjs'

const README_VALID = `# Caomei Auth

## ✨ 特性

- 统一登录

## 🚀 快速开始

\`\`\`bash
pnpm dev
\`\`\`
`

const HOME_VALID = `# 文档

- [部署](./deployment/)
- [应用接入](./usage/getting-started.md)
- [登录配置](./login-config/)
- [选型参考](./usage/comparison.md)
`

const GETTING_STARTED_VALID = `# 快速开始：应用接入

\`\`\`bash
pnpm dev
\`\`\`
`

const CONFIG_VALID = `export default defineConfig({
    locales: {
        root: {
            nav: [
                { text: '使用文档', link: '/docs/usage/' },
                { text: '部署指南', link: '/docs/deployment/' },
                { text: '登录配置', link: '/docs/login-config/' },
                { text: '开发', items: [] },
                { text: '项目', items: [
                    { text: '待办事项', link: '/docs/plan/todo' },
                    { text: '路线图', link: '/docs/plan/roadmap' },
                    { text: '规范标准', link: '/docs/standards/development' },
                    { text: '设计治理', link: '/docs/design/governance/' },
                    { text: '历史归档', link: '/docs/archive/completed-work' },
                    { text: '贡献指南', link: '/contributing' },
                    { text: '安全政策', link: '/security' }
                ] },
                { text: 'GitHub', link: 'https://github.com/CaoMeiYouRen/caomei-auth' }
            ]
        }
    }
})
`

function createRoot(overrides = {}) {
    const root = mkdtempSync(join(tmpdir(), 'docs-front-door-'))
    const files = {
        'README.md': README_VALID,
        'README.en-US.md': README_VALID.replace('特性', 'Features').replace('快速开始', 'Quick start'),
        'docs/index.md': HOME_VALID,
        'docs/usage/getting-started.md': GETTING_STARTED_VALID,
        '.vitepress/config.ts': CONFIG_VALID,
        ...overrides,
    }
    for (const [relative, content] of Object.entries(files)) {
        const absolute = join(root, relative)
        mkdirSync(join(absolute, '..'), { recursive: true })
        writeFileSync(absolute, content)
    }
    return root
}

function codes(root) {
    return checkDocsFrontDoor(root).issues.map((issue) => issue.code)
}

describe('scripts/quality/check-docs-front-door', () => {
    it('接受符合合同的前门', () => {
        expect(codes(createRoot())).toEqual([])
    })

    it('README 超行数 / 禁用章节 / 快速开始过晚都会提示', () => {
        const longReadme = `${Array.from({ length: 201 }, (_, index) => `行 ${index + 1}`).join('\n')}\n`
        const forbidden = README_VALID.replace('## ✨ 特性', '## 🛠️ Tech Stack')
        const lateQuickStart = `${Array.from({ length: 90 }, () => '正文').join('\n')}\n## 🚀 快速开始\n`
        const root = createRoot({
            'README.md': longReadme,
            'README.en-US.md': forbidden,
            '.vitepress/config.ts': CONFIG_VALID,
        })
        expect(codes(root)).toEqual(expect.arrayContaining(['readme-length', 'readme-forbidden-section']))
        const lateRoot = createRoot({ 'README.md': lateQuickStart })
        expect(codes(lateRoot)).toContain('readme-quick-start-late')
        const composite = createRoot({ 'README.md': README_VALID.replace('## ✨ 特性', '## 🛠️ 技术栈与工具链') })
        expect(codes(composite)).toContain('readme-forbidden-section')
    })

    it('README 特性亮点超过 12 条会提示', () => {
        const readme = `# t\n\n## 特性亮点\n\n${Array.from({ length: 13 }, (_, index) => `${index + 1}. 特性 ${index + 1}`).join('\n')}\n\n## 🚀 快速开始\n`
        expect(codes(createRoot({ 'README.md': readme }))).toContain('readme-features-count')
    })

    it('首页缺少入口或直链内部目录都会提示', () => {
        const root = createRoot({
            'docs/index.md': `# 文档\n\n- [部署](./deployment/)\n- [路线图](./plan/roadmap.md)\n`,
        })
        const result = codes(root)
        expect(result).toContain('home-entry-missing')
        expect(result).toContain('home-forbidden-link')
        const githubRoot = createRoot({
            'docs/index.md': `# 文档\n\n- [部署](./deployment/)\n- [应用接入](./usage/getting-started.md)\n- [登录配置](./login-config/)\n- [选型参考](./usage/comparison.md)\n- [路线图](https://github.com/CaoMeiYouRen/caomei-auth/blob/master/docs/plan/roadmap.md)\n`,
        })
        expect(codes(githubRoot)).toContain('home-forbidden-link')
    })

    it('不把 ./planets 误判为内部目录', () => {
        const root = createRoot({
            'docs/index.md': `# 文档\n\n- [部署](./deployment/)\n- [应用接入](./usage/getting-started.md)\n- [登录配置](./login-config/)\n- [选型参考](./usage/comparison.md)\n- [其他](./planets/)\n`,
        })
        expect(codes(root)).not.toContain('home-forbidden-link')
    })

    it('getting-started 超行数与首个代码块过长都会提示', () => {
        const longPage = `# 快速开始：应用接入\n\n\`\`\`bash\n${Array.from({ length: 30 }, () => 'echo hi').join('\n')}\n\`\`\`\n`
        const root = createRoot({ 'docs/usage/getting-started.md': longPage })
        const result = codes(root)
        expect(result).toContain('getting-started-code-block')
        expect(result).not.toContain('getting-started-length')
    })

    it('导航缺项、禁用项与项目链接缺失都会提示', () => {
        const badConfig = CONFIG_VALID
            .replace('{ text: \'使用文档\', link: \'/docs/usage/\' },', '{ text: \'首页\', link: \'/\' },')
            .replace('                    { text: \'安全政策\', link: \'/security\' }\n', '')
        const root = createRoot({ '.vitepress/config.ts': badConfig })
        const result = codes(root)
        expect(result).toContain('nav-label-missing')
        expect(result).toContain('nav-label-forbidden')
        expect(result).toContain('nav-project-link-missing')
    })

    it('无法解析导航块时给出提示', () => {
        const root = createRoot({ '.vitepress/config.ts': 'export default defineConfig({})' })
        expect(codes(root)).toContain('nav-parse')
    })

    it('默认 warning-only 返回 0，strict 发现问题返回 1', () => {
        const root = createRoot({ 'README.md': '正文\n'.repeat(201) })
        expect(main([], root)).toBe(0)
        expect(main(['--strict'], root)).toBe(1)
    })
})

describe('check-docs-front-door 工具函数', () => {
    it('countLines 与 wc -l 对齐', () => {
        expect(countLines('a\nb\n')).toBe(2)
        expect(countLines('a\nb')).toBe(2)
    })

    it('extractH2Headings 跳过围栏代码块', () => {
        const text = '## 真实\n\n```\n## 不是标题\n```\n\n## 也是\n'
        expect(extractH2Headings(text).map((heading) => heading.text)).toEqual(['真实', '也是'])
    })

    it('normalizeHeadingText 去掉 emoji 前缀', () => {
        expect(normalizeHeadingText('🛠️ 技术栈')).toBe('技术栈')
        expect(normalizeHeadingText('Tech stack')).toBe('Tech stack')
    })

    it('firstFencedBlockLines 统计首个代码块内容行数', () => {
        const text = '# t\n\n```bash\na\nb\n```\n\n```js\nc\n```\n'
        expect(firstFencedBlockLines(text)).toBe(2)
        expect(firstFencedBlockLines('没有代码块')).toBeNull()
    })

    it('extractLinkTargets 忽略行内代码里的示例链接', () => {
        const text = '- [真实](./a.md)\n- `[示例](./b.md)`\n'
        expect(extractLinkTargets(text)).toEqual(['./a.md'])
    })

    it('extractNavBlock 返回平衡括号区间', () => {
        const source = 'nav: [\n  { text: \'a\', link: \'/\' }\n],\nnext: []'
        expect(extractNavBlock(source)).toBe('[\n  { text: \'a\', link: \'/\' }\n]')
        expect(extractNavBlock('没有导航')).toBeNull()
    })
})
