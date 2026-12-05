import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { homedir } from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const PROJECT_ROOT = path.resolve(__dirname, '..', '..')
export const SKILLS = ['security-guardian', 'ui-validator']
export const DEFAULT_UPSTREAM_REPO = process.env.CMYR_SKILLS_REPO || path.resolve(PROJECT_ROOT, '..', 'cmyr-skills-agents')
export const DEFAULT_CANDIDATE_DIRS = [
    { label: 'GitHub Copilot', path: path.join(homedir(), '.copilot', 'skills') },
    { label: 'Claude Code', path: path.join(homedir(), '.claude', 'skills') },
    { label: 'OpenCode', path: path.join(homedir(), '.config', 'opencode', 'skills') },
]

function formatHint(upstreamRepo) {
    if (existsSync(path.join(upstreamRepo, 'scripts', 'sync-skills.mjs'))) {
        return [
            '全局技能缺失或漂移。确认需要安装 / 覆盖后，由用户授权执行：',
            `  node ${path.join(upstreamRepo, 'scripts', 'sync-skills.mjs')} --all-targets --skill ${SKILLS.join(',')} --force`,
        ].join('\n')
    }

    return [
        '未找到上游 cmyr-skills-agents 仓库，无法自动比对。可先克隆：',
        '  git clone https://github.com/CaoMeiYouRen/cmyr-skills-agents.git ../cmyr-skills-agents',
        '然后重新运行：pnpm setup:ai:check-global',
    ].join('\n')
}

function checkWithUpstream({ upstreamRepo, execFile }) {
    const checker = path.join(upstreamRepo, 'scripts', 'check-global-skills.mjs')

    if (!existsSync(checker)) {
        return null
    }

    try {
        const output = execFile(process.execPath, [checker, '--json', '--skill', SKILLS.join(',')], {
            cwd: upstreamRepo,
            encoding: 'utf8',
            stdio: ['ignore', 'pipe', 'pipe'],
        })

        return { mode: 'upstream', ok: true, output: JSON.parse(output) }
    } catch (error) {
        const stdout = typeof error.stdout === 'string' ? error.stdout : ''

        try {
            return { mode: 'upstream', ok: false, output: JSON.parse(stdout) }
        } catch {
            return { mode: 'upstream', ok: false, output: null, error: error.message }
        }
    }
}

function checkExistingDirs({ candidateDirs }) {
    const results = []

    for (const target of candidateDirs) {
        if (!existsSync(target.path)) {
            continue
        }

        for (const skill of SKILLS) {
            const skillFile = path.join(target.path, skill, 'SKILL.md')
            results.push({
                target: target.path,
                label: target.label,
                skill,
                status: existsSync(skillFile) ? 'ok' : 'missing',
            })
        }
    }

    return results
}

/**
 * 检查全局 canonical 技能。优先调用上游 check-global-skills.mjs 做逐文件漂移比对；
 * 上游仓库不可用时退化为“目录 + SKILL.md 是否存在”的安装检查。
 */
export function checkGlobalSkills({
    upstreamRepo = DEFAULT_UPSTREAM_REPO,
    candidateDirs = DEFAULT_CANDIDATE_DIRS,
    execFile = execFileSync,
} = {}) {
    const upstream = checkWithUpstream({ upstreamRepo, execFile })

    if (upstream) {
        return {
            ok: upstream.ok,
            mode: upstream.mode,
            output: upstream.output,
            error: upstream.error ?? null,
            results: upstream.output?.results ?? [],
            upstreamRepo,
        }
    }

    const results = checkExistingDirs({ candidateDirs })

    return {
        ok: results.length > 0 && results.every((result) => result.status === 'ok'),
        mode: 'fallback',
        output: null,
        error: results.length === 0 ? 'no-global-target' : null,
        results,
        upstreamRepo,
    }
}

function printResults(results) {
    for (const result of results) {
        const icon = result.status === 'ok' || result.status === 'installed' ? '✓' : '✗'
        console.info(`${icon} ${result.skill} @ ${result.target} — ${result.status}`)

        for (const file of result.changedFiles ?? []) {
            console.info(`    ${file.reason}: ${file.path}`)
        }
    }
}

export function main(options = {}) {
    const result = checkGlobalSkills(options)

    if (result.ok) {
        console.info(result.mode === 'upstream'
            ? '全局 canonical 技能检查通过：'
            : '全局 canonical 技能存在；未找到上游仓库，未做逐文件漂移比对。')
        printResults(result.results)
        return 0
    }

    console.error('全局 canonical 技能检查未通过：')

    if (result.mode === 'upstream') {
        if (result.results.length > 0) {
            printResults(result.results)
        } else if (result.error) {
            console.error(result.error)
        }
    } else if (result.results.length > 0) {
        printResults(result.results)
    } else {
        console.error('未找到全局技能目录。候选：')

        for (const candidate of options.candidateDirs ?? DEFAULT_CANDIDATE_DIRS) {
            console.error(`  - ${candidate.label}: ${candidate.path}`)
        }
    }

    console.error(`\n${formatHint(result.upstreamRepo)}`)
    return 1
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    process.exitCode = main()
}
