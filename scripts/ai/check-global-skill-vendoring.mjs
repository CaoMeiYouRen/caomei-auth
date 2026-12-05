import { existsSync } from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(__dirname, '..', '..')

/** 这些技能只在上游维护；项目只保留 .ai/overrides/skills/<name>.md。 */
export const GLOBAL_CANONICAL_SKILLS = ['security-guardian', 'ui-validator']

/**
 * 检查项目是否重新 vendor 了全局 canonical 技能，以及 override 是否存在。
 * 只做仓库侧静态检查，不依赖本机全局技能目录，因此可以在 CI 中运行。
 */
export function checkGlobalSkillVendoring({ rootDir = projectRoot } = {}) {
    const issues = []

    for (const skillName of GLOBAL_CANONICAL_SKILLS) {
        const vendoredPath = path.join(rootDir, '.github', 'skills', skillName)
        const overridePath = path.join(rootDir, '.ai', 'overrides', 'skills', `${skillName}.md`)

        if (existsSync(vendoredPath)) {
            issues.push({
                type: 'vendored-global-skill',
                path: `.github/skills/${skillName}`,
                message: `全局 canonical 技能不得在项目内 vendor：${skillName}；项目差异写入 .ai/overrides/skills/${skillName}.md`,
            })
        }

        if (!existsSync(overridePath)) {
            issues.push({
                type: 'missing-skill-override',
                path: `.ai/overrides/skills/${skillName}.md`,
                message: `缺少全局技能的项目覆盖文件：.ai/overrides/skills/${skillName}.md`,
            })
        }
    }

    return { ok: issues.length === 0, issues }
}

function main() {
    const result = checkGlobalSkillVendoring()

    if (result.ok) {
        console.info('Global skill vendoring check passed.')
        return 0
    }

    console.error('Global skill vendoring check failed:')

    for (const issue of result.issues) {
        console.error(`- [${issue.type}] ${issue.path}: ${issue.message}`)
    }

    return 1
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    process.exitCode = main()
}
