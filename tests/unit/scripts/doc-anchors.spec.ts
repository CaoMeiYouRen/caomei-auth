import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { extractHeadingSlugs, githubSlugify } from '../../../scripts/quality/doc-slug.mjs'
import { checkAnchors, checkEnglishNavLinks, checkFileLinks, checkLinks, checkNavLinks, extractLinkTargets, isServiceScopeTarget, resolveRouteSources, splitProseLines, LINK_CHECK_ROOTS } from '../../../scripts/quality/check-doc-anchors.mjs'

/**
 * 阶段 18 M3.2：文档锚点 slug 与引用校验。
 *
 * 关键不变量：站点 slug 与 GitHub 口径一致（数字开头不补 `_`、逐个空白转 `-` 不折叠），
 * 且失效引用必须被报告而不是静默通过。
 */
describe('scripts/quality/doc-slug', () => {
    it('数字开头不补下划线，与 GitHub 锚点一致', () => {
        expect(githubSlugify('7. 进度表')).toBe('7-进度表')
        expect(githubSlugify('7.3 提交规范 (Commit Convention)')).toBe('73-提交规范-commit-convention')
    })

    it('去掉标点后逐个空白转连字符，不折叠', () => {
        expect(githubSlugify('1.3 2FA 覆盖边界与账号恢复等级 (2FA Coverage & Recovery Levels)'))
            .toBe('13-2fa-覆盖边界与账号恢复等级-2fa-coverage--recovery-levels')
        expect(githubSlugify('5.1.4 漏洞研判与安全公告 (Vulnerability Triage & Security Advisory)'))
            .toBe('514-漏洞研判与安全公告-vulnerability-triage--security-advisory')
    })

    it('保留 CJK 与连字符', () => {
        expect(githubSlugify('备份码 / 恢复码`code`')).toBe('备份码--恢复码code')
    })

    it('提取标题 slug 时跳过代码块并处理重复标题', () => {
        const markdown = ['# 标题', '```', '# 代码里的标题', '```', '## 重复', '## 重复'].join('\n')
        expect(extractHeadingSlugs(markdown)).toEqual(['标题', '重复', '重复-1'])
    })
})

describe('scripts/quality/check-doc-anchors', () => {
    it('识别内联链接与引用式链接目标', () => {
        expect(extractLinkTargets('见 [a](./x.md#h) 与 [b](https://example.com/#h)')).toEqual(['./x.md#h', 'https://example.com/#h'])
        expect(extractLinkTargets('[ref]: ./y.md#k')).toEqual(['./y.md#k'])
    })

    it('报告失效锚点，通过有效锚点', () => {
        const root = mkdtempSync(join(tmpdir(), 'doc-anchors-'))
        mkdirSync(join(root, 'docs'), { recursive: true })
        writeFileSync(join(root, 'docs', 'target.md'), '# 目标页\n\n## 7. 进度表\n', 'utf8')
        writeFileSync(
            join(root, 'docs', 'source.md'),
            ['# 源页', '', '有效：[x](./target.md#7-进度表)', '失效：[y](./target.md#不存在的标题)'].join('\n'),
            'utf8',
        )

        const { problems } = checkAnchors(root, ['docs'])

        expect(problems).toHaveLength(1)
        expect(problems[0]).toMatchObject({ file: join('docs', 'source.md'), line: 4 })
        expect(problems[0]!.target).toBe('./target.md#不存在的标题')
    })

    it('外部链接与非 md 链接不参与判定', () => {
        const root = mkdtempSync(join(tmpdir(), 'doc-anchors-'))
        mkdirSync(join(root, 'docs'), { recursive: true })
        writeFileSync(join(root, 'docs', 'a.md'), '# A\n\n[外链](https://example.com/#x)\n', 'utf8')
        expect(checkAnchors(root, ['docs']).problems).toEqual([])
    })
})

/**
 * 阶段 32 M1.2 / D168：英文文档的文件级死链与英文导航 / 侧栏条目。
 *
 * 关键不变量：`docs/i18n/en-US/**` 与 `README.en-US.md` 里的相对链接必须落到真实文件；
 * `.vitepress/config.ts` 里 `/en-US/**` 的 nav / sidebar 条目必须有对应英文页面；
 * 站点绝对链接需经 `rewrites` 映射（`/security` → `SECURITY.md`、`/en-US/x` → `docs/i18n/en-US/x`）。
 */
describe('scripts/quality/check-doc-anchors 英文链接门禁', () => {
    const writeConfig = (root: string) => {
        mkdirSync(join(root, '.vitepress'), { recursive: true })
        writeFileSync(join(root, '.vitepress', 'config.ts'), [
            'export default {',
            '    rewrites: {',
            '        \'SECURITY.md\': \'security.md\',',
            '        \'docs/i18n/en-US/:path*\': \'en-US/:path*\'',
            '    },',
            '    themeConfig: {',
            '        nav: [{ text: \'Home\', link: \'/en-US/\' }]',
            '    }',
            '}',
            '',
        ].join('\n'), 'utf8')
    }

    it('站点绝对链接按 rewrites 映射到源文件', () => {
        const root = mkdtempSync(join(tmpdir(), 'doc-links-'))
        writeConfig(root)
        mkdirSync(join(root, 'docs', 'i18n', 'en-US', 'deployment'), { recursive: true })
        writeFileSync(join(root, 'docs', 'i18n', 'en-US', 'index.md'), '# Home\n', 'utf8')
        writeFileSync(join(root, 'docs', 'i18n', 'en-US', 'deployment', 'index.md'), '# Deployment\n', 'utf8')
        writeFileSync(join(root, 'SECURITY.md'), '# Security\n', 'utf8')

        expect(resolveRouteSources(root, '/security')).toContain('SECURITY.md')
        expect(resolveRouteSources(root, '/en-US/deployment/')).toContain('docs/i18n/en-US/deployment/index.md')
        expect(resolveRouteSources(root, '/')).toContain('index.md')
    })

    it('报告英文文档里的相对死链，通过有效链接', () => {
        const root = mkdtempSync(join(tmpdir(), 'doc-links-'))
        writeConfig(root)
        mkdirSync(join(root, 'docs', 'i18n', 'en-US', 'usage'), { recursive: true })
        writeFileSync(join(root, 'docs', 'i18n', 'en-US', 'usage', 'index.md'), '# Usage\n', 'utf8')
        writeFileSync(join(root, 'SECURITY.md'), '# Security\n', 'utf8')
        writeFileSync(
            join(root, 'docs', 'i18n', 'en-US', 'index.md'),
            ['# Home', '', '有效：[u](./usage/)', '有效：[s](/security)', '失效：[x](./missing.md)'].join('\n'),
            'utf8',
        )

        const problems = checkFileLinks(root, join(root, 'docs', 'i18n', 'en-US', 'index.md'))

        expect(problems).toHaveLength(1)
        expect(problems[0]).toMatchObject({ line: 5 })
        expect(problems[0]!.target).toBe('./missing.md')
    })

    it('报告没有对应英文页面的 nav / sidebar 条目', () => {
        const root = mkdtempSync(join(tmpdir(), 'doc-links-'))
        mkdirSync(join(root, 'docs', 'i18n', 'en-US'), { recursive: true })
        writeFileSync(join(root, 'docs', 'i18n', 'en-US', 'index.md'), '# Home\n', 'utf8')
        mkdirSync(join(root, '.vitepress'), { recursive: true })
        writeFileSync(join(root, '.vitepress', 'config.ts'), [
            'export default {',
            '    rewrites: {',
            '        \'docs/i18n/en-US/:path*\': \'en-US/:path*\'',
            '    },',
            '    themeConfig: {',
            '        sidebar: {',
            '            \'/en-US/\': [',
            '                { text: \'Home\', link: \'/en-US/\' },',
            '                { text: \'Missing\', link: \'/en-US/missing\' }',
            '            ]',
            '        }',
            '    }',
            '}',
            '',
        ].join('\n'), 'utf8')

        const problems = checkEnglishNavLinks(root)

        expect(problems).toHaveLength(1)
        expect(problems[0]).toMatchObject({ line: 9, target: '/en-US/missing' })
    })

    it('报告站点绝对路径死链与 HTML href 死链', () => {
        const root = mkdtempSync(join(tmpdir(), 'doc-links-'))
        writeConfig(root)
        mkdirSync(join(root, 'docs', 'i18n', 'en-US'), { recursive: true })
        writeFileSync(join(root, 'docs', 'i18n', 'en-US', 'index.md'), '# Home\n', 'utf8')
        writeFileSync(join(root, 'SECURITY.md'), '# Security\n', 'utf8')
        writeFileSync(join(root, 'README.md'), '# 中文\n', 'utf8')
        writeFileSync(
            join(root, 'README.en-US.md'),
            ['<a href="./README.md">English</a>', '', '绝对路径死链：[x](/en-US/missing)', '有效：[s](/security)'].join('\n'),
            'utf8',
        )

        const problems = checkFileLinks(root, join(root, 'README.en-US.md'))

        expect(problems.map((problem) => problem.target)).toEqual(['/en-US/missing'])
    })

    it('无扩展名的 cleanUrls 链接也校验锚点', () => {
        const root = mkdtempSync(join(tmpdir(), 'doc-anchors-'))
        mkdirSync(join(root, 'docs'), { recursive: true })
        writeFileSync(join(root, 'docs', 'b.md'), '# B\n\n## 2. Configure\n', 'utf8')
        writeFileSync(
            join(root, 'docs', 'a.md'),
            ['# A', '', '有效：[x](./b#2-configure)', '失效：[y](./b#configure)'].join('\n'),
            'utf8',
        )

        const problems = checkAnchors(root, ['docs']).problems

        expect(problems).toHaveLength(1)
        expect(problems[0]).toMatchObject({ line: 4, target: './b#configure' })
    })
})

/**
 * 阶段 34 M1.4：中文域纳入死链阻断 + 围栏代码块豁免。
 *
 * 关键不变量：`docs/**` 的相对链接必须可解析（中文存量死链已清零）；
 * 围栏代码块里的示例链接（如分析集成示例里的 `<a href="/download">`）不是站点链接，不得判死链。
 */
describe('scripts/quality/check-doc-anchors 中文链接门禁', () => {
    it('门禁入口覆盖中文 docs、两份 README 与 AGENTS/CLAUDE', () => {
        expect(LINK_CHECK_ROOTS).toEqual(['docs', 'AGENTS.md', 'CLAUDE.md', 'README.md', 'README.en-US.md'])
    })

    it('报告中文文档里的相对死链，通过有效链接', () => {
        const root = mkdtempSync(join(tmpdir(), 'doc-links-'))
        mkdirSync(join(root, 'docs', 'design', 'governance'), { recursive: true })
        mkdirSync(join(root, 'docs', 'plan'), { recursive: true })
        writeFileSync(join(root, 'docs', 'plan', 'backlog.md'), '# 候选池\n', 'utf8')
        writeFileSync(
            join(root, 'docs', 'design', 'governance', 'a.md'),
            [
                '# A',
                '',
                '有效：[b](../../plan/backlog.md)',
                '失效：[b](../plan/backlog.md)',
            ].join('\n'),
            'utf8',
        )

        const problems = checkFileLinks(root, join(root, 'docs', 'design', 'governance', 'a.md'))

        expect(problems).toHaveLength(1)
        expect(problems[0]).toMatchObject({ line: 4, target: '../plan/backlog.md' })
    })

    it('围栏代码块里的链接不参与判定，代码块外的链接照常校验', () => {
        const root = mkdtempSync(join(tmpdir(), 'doc-links-'))
        mkdirSync(join(root, 'docs'), { recursive: true })
        writeFileSync(join(root, 'docs', 'index.md'), '# 首页\n', 'utf8')
        writeFileSync(
            join(root, 'docs', 'a.md'),
            [
                '# A',
                '',
                '```vue',
                '<a href="/download">下载</a>',
                '```',
                '',
                '~~~html',
                '[x](./missing-in-tilde.md)',
                '~~~',
                '',
                '正文死链：[y](./really-missing.md)',
            ].join('\n'),
            'utf8',
        )

        const problems = checkFileLinks(root, join(root, 'docs', 'a.md'))

        expect(problems.map((problem) => problem.target)).toEqual(['./really-missing.md'])
        expect(problems[0]).toMatchObject({ line: 11 })
    })

    it('未闭合围栏回退为正文校验，把静默漏报转成显式误报', () => {
        const root = mkdtempSync(join(tmpdir(), 'doc-links-'))
        mkdirSync(join(root, 'docs'), { recursive: true })
        writeFileSync(join(root, 'docs', 'a.md'), ['```md', '', '正文死链：[y](./really-missing.md)'].join('\n'), 'utf8')

        const problems = checkFileLinks(root, join(root, 'docs', 'a.md'))

        expect(problems.map((problem) => problem.target)).toEqual(['./really-missing.md'])
    })

    it('孤立的缩进围栏不会把后续正文静默当成代码', () => {
        const root = mkdtempSync(join(tmpdir(), 'doc-links-'))
        mkdirSync(join(root, 'docs'), { recursive: true })
        writeFileSync(
            join(root, 'docs', 'a.md'),
            ['孤立缩进行：', '', '    ```', '', '正文死链：[y](./prose6-missing.md)'].join('\n'),
            'utf8',
        )

        const problems = checkFileLinks(root, join(root, 'docs', 'a.md'))

        expect(problems.map((problem) => problem.target)).toEqual(['./prose6-missing.md'])
    })

    it('引用块内未闭合的围栏不会吞掉块外正文', () => {
        const root = mkdtempSync(join(tmpdir(), 'doc-links-'))
        mkdirSync(join(root, 'docs'), { recursive: true })
        writeFileSync(
            join(root, 'docs', 'a.md'),
            ['> ```js', '> const a = 1', '', '块外死链：[y](./outside-quote-missing.md)'].join('\n'),
            'utf8',
        )

        const problems = checkFileLinks(root, join(root, 'docs', 'a.md'))

        expect(problems.map((problem) => problem.target)).toEqual(['./outside-quote-missing.md'])
    })

    it('反引号串长度不同不配对，同行真实链接照常校验', () => {
        const root = mkdtempSync(join(tmpdir(), 'doc-links-'))
        mkdirSync(join(root, 'docs'), { recursive: true })
        writeFileSync(
            join(root, 'docs', 'a.md'),
            ['写法示例：``a`b`` 与 [`code`](./inline-ok.md)，正文死链：[y](./prose5-missing.md)'].join('\n'),
            'utf8',
        )

        const problems = checkFileLinks(root, join(root, 'docs', 'a.md'))

        expect(problems.map((problem) => problem.target)).toEqual(['./inline-ok.md', './prose5-missing.md'])
    })

    it('列表缩进与引用块里的围栏同样是代码块', () => {
        const root = mkdtempSync(join(tmpdir(), 'doc-links-'))
        mkdirSync(join(root, 'docs'), { recursive: true })
        writeFileSync(
            join(root, 'docs', 'a.md'),
            [
                '1. 步骤',
                '',
                '    ```js',
                '    // [x](./indented-missing.md)',
                '    ```',
                '',
                '> ```js',
                '> // [y](./quote-missing.md)',
                '> ```',
                '',
                '正文死链：[z](./prose-missing.md)',
            ].join('\n'),
            'utf8',
        )

        const problems = checkFileLinks(root, join(root, 'docs', 'a.md'))

        expect(problems.map((problem) => problem.target)).toEqual(['./prose-missing.md'])
    })

    it('info string 含反引号的行不是围栏，后续正文照常校验', () => {
        const root = mkdtempSync(join(tmpdir(), 'doc-links-'))
        mkdirSync(join(root, 'docs'), { recursive: true })
        writeFileSync(
            join(root, 'docs', 'a.md'),
            ['``` foo`bar', '', '正文死链：[y](./prose-missing.md)'].join('\n'),
            'utf8',
        )

        const problems = checkFileLinks(root, join(root, 'docs', 'a.md'))

        expect(problems.map((problem) => problem.target)).toEqual(['./prose-missing.md'])
    })

    it('四个反引号开启的围栏不能被三个反引号关闭', () => {
        const root = mkdtempSync(join(tmpdir(), 'doc-links-'))
        mkdirSync(join(root, 'docs'), { recursive: true })
        writeFileSync(
            join(root, 'docs', 'a.md'),
            ['````md', '```', '正文死链：[y](./prose-missing.md)', '````', '', '正文死链：[z](./real-missing.md)'].join('\n'),
            'utf8',
        )

        const problems = checkFileLinks(root, join(root, 'docs', 'a.md'))

        expect(problems.map((problem) => problem.target)).toEqual(['./real-missing.md'])
    })

    it('行内代码里的链接不参与判定', () => {
        const root = mkdtempSync(join(tmpdir(), 'doc-links-'))
        mkdirSync(join(root, 'docs'), { recursive: true })
        writeFileSync(
            join(root, 'docs', 'a.md'),
            ['写法示例：`[x](./inline-missing.md)`', '', '正文死链：[y](./prose-missing.md)'].join('\n'),
            'utf8',
        )

        const problems = checkFileLinks(root, join(root, 'docs', 'a.md'))

        expect(problems.map((problem) => problem.target)).toEqual(['./prose-missing.md'])
    })

    it('目录式链接缺少尾斜杠时判死链（与 cleanUrls 站点一致）', () => {
        const root = mkdtempSync(join(tmpdir(), 'doc-links-'))
        mkdirSync(join(root, 'docs', 'design', 'governance'), { recursive: true })
        writeFileSync(join(root, 'docs', 'design', 'governance', 'index.md'), '# 治理\n', 'utf8')
        writeFileSync(
            join(root, 'docs', 'design', 'index.md'),
            ['# 设计', '', '有效：[g](./governance/)', '失效：[g](./governance)'].join('\n'),
            'utf8',
        )

        const problems = checkFileLinks(root, join(root, 'docs', 'design', 'index.md'))

        expect(problems.map((problem) => problem.target)).toEqual(['./governance'])
    })

    it('链接门禁入口缺失时直接抛错，不静默空转', () => {
        const root = mkdtempSync(join(tmpdir(), 'doc-links-'))
        mkdirSync(join(root, 'docs'), { recursive: true })
        writeFileSync(join(root, 'docs', 'a.md'), '# A\n', 'utf8')

        expect(() => checkLinks(root, ['docs', 'missing-entry.md'])).toThrow('链接门禁入口不存在')
    })

    it('splitProseLines 保留原始行号并跳过围栏内容', () => {
        const content = ['# 标题', '```js', 'const a = 1', '```', '正文'].join('\n')

        expect(splitProseLines(content)).toEqual([[0, '# 标题'], [4, '正文']])
    })
})


describe('scripts/quality/check-doc-anchors 站点可服务范围与导航泛化（阶段 41 M1.2）', () => {
    it('只把 docs/、public/ 与根级 md 页面视为可服务目标', () => {
        const root = mkdtempSync(join(tmpdir(), 'doc-service-scope-'))
        expect(isServiceScopeTarget(root, join(root, 'docs', 'index.md'))).toBe(true)
        expect(isServiceScopeTarget(root, join(root, 'public', 'logo.png'))).toBe(true)
        expect(isServiceScopeTarget(root, join(root, 'README.md'))).toBe(true)
        expect(isServiceScopeTarget(root, join(root, 'tests', 'foo.ts'))).toBe(false)
        expect(isServiceScopeTarget(root, join(root, '.github', 'workflows', 'test.yml'))).toBe(false)
        expect(isServiceScopeTarget(root, join(root, 'i18n', 'config', 'locale-registry.ts'))).toBe(false)
        expect(isServiceScopeTarget(root, join(root, 'LICENSE'))).toBe(false)
    })

    it('拒绝仓库内存在但不在站点可服务范围的相对链接', () => {
        const root = mkdtempSync(join(tmpdir(), 'doc-service-links-'))
        mkdirSync(join(root, 'docs'), { recursive: true })
        mkdirSync(join(root, 'tests'), { recursive: true })
        mkdirSync(join(root, '.github'), { recursive: true })
        mkdirSync(join(root, 'public'), { recursive: true })
        writeFileSync(join(root, 'tests', 'foo.ts'), 'export {}\n', 'utf8')
        writeFileSync(join(root, '.github', 'x.json'), '{}\n', 'utf8')
        writeFileSync(join(root, 'public', 'logo.png'), 'png', 'utf8')
        writeFileSync(join(root, 'README.md'), '# Readme\n', 'utf8')
        writeFileSync(
            join(root, 'docs', 'a.md'),
            [
                '# A',
                '',
                '允许：[public](../public/logo.png)',
                '允许：[readme](../README.md)',
                '越界：[tests](../tests/foo.ts)',
                '越界：[github](../.github/x.json)',
            ].join('\n'),
            'utf8',
        )

        const problems = checkFileLinks(root, join(root, 'docs', 'a.md'))
        expect(problems).toHaveLength(2)
        expect(problems.map((problem) => problem.target)).toEqual(['../tests/foo.ts', '../.github/x.json'])
        expect(problems[0]?.reason).toContain('不在站点可服务范围')
    })

    it('报告中文 nav / sidebar 缺失或越界的站点链接', () => {
        const root = mkdtempSync(join(tmpdir(), 'doc-nav-links-'))
        mkdirSync(join(root, '.vitepress'), { recursive: true })
        mkdirSync(join(root, 'docs', 'plan'), { recursive: true })
        writeFileSync(join(root, 'docs', 'plan', 'todo.md'), '# Todo\n', 'utf8')
        writeFileSync(join(root, '.vitepress', 'config.ts'), [
            'export default {',
            '    themeConfig: {',
            '        nav: [{ text: \'待办\', link: \'/docs/plan/todo\' }, { text: \'缺失\', link: \'/docs/missing\' }, { text: \'English\', link: \'/en-US/docs/missing\' }],',
            '        sidebar: { \'/docs/\': [{ text: \'源码\', link: \'/tests/foo.ts\' }] }',
            '    }',
            '}',
            '',
        ].join('\n'), 'utf8')

        const problems = checkNavLinks(root)
        expect(problems).toHaveLength(2)
        expect(problems.map((problem) => problem.target)).toEqual(['/docs/missing', '/tests/foo.ts'])
    })
})
