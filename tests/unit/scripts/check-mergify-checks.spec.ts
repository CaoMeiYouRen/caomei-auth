import { describe, expect, it } from 'vitest'
import {
    CHECK_KEY_PATTERN,
    collectRequiredChecks,
    collectWorkflowJobs,
    evaluateMergifyChecks,
} from '../../../scripts/quality/check-mergify-checks.mjs'

/**
 * Mergify 必备 check 名守卫（阶段 24 M6.1）。
 *
 * 不变量：`check-success=<name>` 引用的名字必须能在某个 workflow 的 job id 或 job `name`
 * 里找到——Mergify 不校验这个字符串，job 改名会让自动合并静默停摆或 fail-open。
 */

const testWorkflow = `name: Test
on:
  push:
jobs:
  test:
    name: Test
    runs-on: ubuntu-latest
    steps:
      - run: echo test
  visual:
    name: Visual Regression
    runs-on: ubuntu-latest
    steps:
      - run: echo visual
`

const mergify = `pull_request_rules:
  - name: automatic merge
    conditions:
      - check-success=Test
      - check-success=Visual Regression
      - label=dependencies
    actions:
      merge:
        method: rebase
`

describe('collectWorkflowJobs', () => {
    it('解析 job id 与显示名，并忽略 steps 内的 name', () => {
        expect(collectWorkflowJobs(testWorkflow)).toEqual([
            { id: 'test', name: 'Test' },
            { id: 'visual', name: 'Visual Regression' },
        ])
    })

    it('没有 name 时回落到 job id', () => {
        const content = 'jobs:\n  unit-test:\n    runs-on: ubuntu-latest\n'
        expect(collectWorkflowJobs(content)).toEqual([{ id: 'unit-test', name: 'unit-test' }])
    })

    it('带引号的显示名去掉引号', () => {
        const content = 'jobs:\n  a:\n    name: "Test (node 24)"\n'
        expect(collectWorkflowJobs(content)[0]!.name).toBe('Test (node 24)')
    })

    it('jobs 段之后的顶层键不当作 job', () => {
        const content = 'jobs:\n  a:\n    runs-on: ubuntu-latest\nenv:\n  b:\n'
        expect(collectWorkflowJobs(content)).toEqual([{ id: 'a', name: 'a' }])
    })

    it('注释掉的 job 不计入', () => {
        const content = 'jobs:\n  # b:\n  a:\n    runs-on: ubuntu-latest\n'
        expect(collectWorkflowJobs(content)).toEqual([{ id: 'a', name: 'a' }])
    })
})

describe('collectRequiredChecks', () => {
    it('收集 = 与 : 两种写法', () => {
        const content = 'conditions:\n  - check-success=Test\n  - check-success: Visual Regression\n'
        expect(collectRequiredChecks(content)).toEqual([
            { line: 2, key: 'check-success', name: 'Test' },
            { line: 3, key: 'check-success', name: 'Visual Regression' },
        ])
    })

    it('支持行内列表', () => {
        const content = 'conditions:\n  - check-success: [Test, Visual Regression]\n'
        expect(collectRequiredChecks(content).map((check) => check.name)).toEqual(['Test', 'Visual Regression'])
    })

    it('正则条件不算具体 check 名', () => {
        const content = 'conditions:\n  - check-success~=^Test\n'
        expect(collectRequiredChecks(content)).toEqual([])
    })

    it('未知键与注释不计入', () => {
        const content = 'conditions:\n  # - check-success=Gone\n  - label=dependencies\n  - -draft\n'
        expect(collectRequiredChecks(content)).toEqual([])
    })

    it('CHECK_KEY_PATTERN 只接受三类 check 键', () => {
        expect(CHECK_KEY_PATTERN.test('check-success')).toBe(true)
        expect(CHECK_KEY_PATTERN.test('check-failure')).toBe(true)
        expect(CHECK_KEY_PATTERN.test('check-neutral')).toBe(true)
        expect(CHECK_KEY_PATTERN.test('check-pending')).toBe(false)
        expect(CHECK_KEY_PATTERN.test('status-success')).toBe(false)
    })
})

describe('evaluateMergifyChecks', () => {
    const workflows = [{ path: '.github/workflows/test.yml', content: testWorkflow }]

    it('check 名与 job 名一致时通过', () => {
        expect(evaluateMergifyChecks({ mergify, workflows })).toEqual([])
    })

    it('job 改名后失败并列出可用 check 名', () => {
        const renamed = [{ path: '.github/workflows/test.yml', content: testWorkflow.replace('    name: Test\n', '    name: Unit Tests\n') }]
        const errors = evaluateMergifyChecks({ mergify, workflows: renamed })

        expect(errors).toHaveLength(1)
        expect(errors[0]).toContain('mergify.yml:4')
        expect(errors[0]).toContain('「Test」')
        expect(errors[0]).toContain('Unit Tests')
    })

    it('没有 check-success 条件时失败（规则存在但门禁为空）', () => {
        const noChecks = 'pull_request_rules:\n  - conditions:\n      - label=dependencies\n'
        const errors = evaluateMergifyChecks({ mergify: noChecks, workflows })

        expect(errors).toHaveLength(1)
        expect(errors[0]).toContain('没有任何具体 check 条件')
    })

    it('只有正则条件时同样失败（不把正则当门禁存在）', () => {
        const regexOnly = 'conditions:\n  - check-success~=Test\n'
        expect(evaluateMergifyChecks({ mergify: regexOnly, workflows })).toHaveLength(1)
    })

    it('解析不到任何 job 时失败（fail closed）', () => {
        const errors = evaluateMergifyChecks({ mergify, workflows: [{ path: 'a.yml', content: 'name: no jobs\n' }] })

        expect(errors).toHaveLength(1)
        expect(errors[0]).toContain('没有解析到任何 job')
    })

    it('按 job id 匹配也成立（显示名与 id 不同时）', () => {
        const single = [{ path: 'a.yml', content: 'jobs:\n  visual:\n    name: Visual Regression\n' }]
        expect(evaluateMergifyChecks({ mergify: 'conditions:\n  - check-success=visual\n', workflows: single })).toEqual([])
    })
})
