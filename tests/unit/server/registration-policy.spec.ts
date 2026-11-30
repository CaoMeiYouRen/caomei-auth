import { describe, expect, it } from 'vitest'
import {
    evaluateRules,
    extractEmailDomain,
    isPlaceholderEmail,
    matchesDomain,
    normalizeRuleValue,
} from '@/server/utils/registration-policy'
import type { RegistrationRule } from '@/server/entities/registration-rule'

function rule(partial: Partial<RegistrationRule>): RegistrationRule {
    return {
        enabled: true,
        type: 'email-domain',
        mode: 'deny',
        value: 'blocked.test',
        note: null,
        ...partial,
    } as RegistrationRule
}

describe('server/utils/registration-policy', () => {
    it('规范化与提取', () => {
        expect(normalizeRuleValue(' Example.COM ')).toBe('example.com')
        expect(extractEmailDomain('User@Example.com')).toBe('example.com')
        expect(extractEmailDomain('bad')).toBeNull()
        expect(matchesDomain('.edu.cn', 'mail.edu.cn')).toBe(true)
        expect(matchesDomain('.edu.cn', 'edu.cn')).toBe(true)
        expect(matchesDomain('blocked.test', 'sub.blocked.test')).toBe(false)
    })

    it('黑名单命中即拒绝，allow 为空时默认放行', () => {
        const rules = [rule({})]
        expect(evaluateRules(rules, { email: 'a@blocked.test' }).allowed).toBe(false)
        expect(evaluateRules(rules, { email: 'a@other.com' }).allowed).toBe(true)
        expect(evaluateRules([], { email: 'a@blocked.test' }).allowed).toBe(true)
    })

    it('占位邮箱域名默认仍受域名规则约束（避免用户自填 example.com 绕过白名单）', () => {
        expect(isPlaceholderEmail('random@example.com')).toBe(true)
        expect(isPlaceholderEmail('random@anonymous.com')).toBe(true)
        expect(isPlaceholderEmail('random@company.com')).toBe(false)

        const denyRules = [rule({ value: 'example.com' }), rule({ value: 'anonymous.com' })]
        expect(evaluateRules(denyRules, { email: 'random@example.com' }).allowed).toBe(false)
        expect(evaluateRules(denyRules, { email: 'random@anonymous.com' }).allowed).toBe(false)

        const allowRules = [rule({ mode: 'allow', value: '.edu.cn' })]
        expect(evaluateRules(allowRules, { email: 'random@example.com' }).allowed).toBe(false)
    })

    it('仅系统生成占位邮箱的流程可跳过域名规则', () => {
        const rules = [rule({ value: 'example.com' }), rule({ value: 'anonymous.com' })]
        expect(evaluateRules(rules, { email: 'random@example.com', allowPlaceholderEmail: true }).allowed).toBe(true)
        expect(evaluateRules(rules, { email: 'random@anonymous.com', allowPlaceholderEmail: true }).allowed).toBe(true)
        expect(evaluateRules([rule({ mode: 'allow', value: '.edu.cn' })], {
            email: 'random@example.com',
            allowPlaceholderEmail: true,
        }).allowed).toBe(true)
    })

    it('白名单非空时仅放行命中项', () => {
        const rules = [rule({ mode: 'allow', value: '.edu.cn' })]
        expect(evaluateRules(rules, { email: 'a@mail.edu.cn' }).allowed).toBe(true)
        expect(evaluateRules(rules, { email: 'a@gmail.com' }).allowed).toBe(false)
    })

    it('忽略停用规则，并按国家码拒绝手机号', () => {
        expect(evaluateRules([rule({ enabled: false })], { email: 'a@blocked.test' }).allowed).toBe(true)
        const rules = [rule({ type: 'phone-country', mode: 'deny', value: '+86' })]
        expect(evaluateRules(rules, { phone: '+8613800000000' })).toEqual({ allowed: false, reason: 'phone-country' })
        expect(evaluateRules(rules, { phone: '+14155550000' }).allowed).toBe(true)
    })
})
