import { defineConfig } from 'vitepress'
import { githubSlugify } from '../scripts/quality/doc-slug.mjs'
import { loadPageMap } from './i18n-page-map-node.mjs'

/* 中英按页映射的唯一事实源是 docs/i18n/translation.md（阶段 35 D189）：
 * 语言切换器读 `themeConfig.pageMap`，无映射时回退目标语言首页。 */
const i18nPageMap = loadPageMap()

// https://vitepress.dev/reference/site-config
export default defineConfig({
    title: "草梅 Auth 文档",
    description: "草梅 Auth 是一个基于 Nuxt 全栈框架的统一登录平台。支持 OAuth2.0 协议，集成邮箱、用户名、手机号、验证码、社交媒体等多种登录注册方式。",
    lang: 'zh-CN',
    // 显示最后更新时间
    lastUpdated: true,
    // 删除 .html 后缀
    cleanUrls: true,
    /* 站点级死链检查已收窄为阻断（阶段 34 M1.4b）：`ignoreDeadLinks` 不再放行任何链接。
     * 站点只认「能生成页面的 md」——`./LICENSE`、`database/postgres/*.sql`、`.github/` 与 `.ai/`
     * 下的点目录文件、`http://localhost:3000` 这类目标都会被判死，文档里改为 GitHub 外链或行内代码文本。
     * 中文存量死链已在 M1.1–M1.4a 清零；`pnpm docs:anchors` 覆盖 `docs/`、`AGENTS.md`、`CLAUDE.md`
     * 与两份 README，CI 双保险。 */
    /* artifacts/ 是本地审查记录（gitignored），不参与文档站构建：
     * 其中的尖括号占位（如 `<commit>`）会被当成 Vue 模板标签导致构建失败 */
    srcExclude: ['artifacts/**'],
    // Markdown 配置
    markdown: {
        lineNumbers: true,
        /* 锚点与 GitHub 同口径（阶段 18 D67）：不补 `_` 前缀，仓库内交叉引用在站点同样可用 */
        anchor: {
            slugify: githubSlugify,
        },
        config: (md) => {
            // 修复不支持的语言标识符
            const fence = md.renderer.rules.fence!
            md.renderer.rules.fence = (...args) => {
                const [tokens, idx] = args
                const token = tokens[idx]
                // 将不支持的语言标识符映射到支持的语言
                const langMap: Record<string, string> = {
                    'env': 'bash',
                    'dns': 'text'
                }
                if (token.info && langMap[token.info]) {
                    token.info = langMap[token.info]
                }
                return fence(...args)
            }
        }
    },
    // 重定向路由
    rewrites: {
        'README.md': 'index.md',
        'CHANGELOG.md': 'changelog.md',
        'CONTRIBUTING.md': 'contributing.md',
        'SECURITY.md': 'security.md',
        'CODE_OF_CONDUCT.md': 'code-of-conduct.md',
        /* 英文站源文件放 docs/i18n/en-US/**（阶段 35 D184），路由前缀对齐应用 locale：/en-US/** */
        'docs/i18n/en-US/:path*': 'en-US/:path*'
    },
    /* 双语站点：root = 简体中文，en-US = 英文（阶段 35 与应用 locale 对齐）。
     * 英文只收录已翻译页面，未翻译页面不得进入英文导航 / 侧栏 */
    locales: {
        root: {
            label: '简体中文',
            lang: 'zh-CN',
            themeConfig: {
                langMenuLabel: '切换语言',

                nav: [
                    { text: '使用文档', link: '/docs/usage/' },
                    { text: '部署指南', link: '/docs/deployment/' },
                    { text: '登录配置', link: '/docs/login-config/' },
                    {
                        text: '开发',
                        items: [
                            { text: '开发指南', link: '/docs/development/' },
                            { text: 'API 参考', link: '/docs/api/' },
                            { text: '架构设计', link: '/docs/design/architecture' },
                            { text: '数据库设计', link: '/docs/design/database' },
                            { text: 'UI/UX 设计', link: '/docs/design/ui-ux' }
                        ]
                    },
                    {
                        text: '项目',
                        items: [
                            { text: '待办事项', link: '/docs/plan/todo' },
                            { text: '路线图', link: '/docs/plan/roadmap' },
                            { text: '规范标准', link: '/docs/standards/development' },
                            { text: '设计治理', link: '/docs/design/governance/' },
                            { text: '历史归档', link: '/docs/archive/completed-work' },
                            { text: '贡献指南', link: '/contributing' },
                            { text: '安全政策', link: '/security' }
                        ]
                    },
                    { text: 'GitHub', link: 'https://github.com/CaoMeiYouRen/caomei-auth' }
                ],

                sidebar: {
                    '/docs/deployment/': [
                        {
                            text: '部署指南',
                            items: [
                                { text: '部署概览', link: '/docs/deployment/' },
                                { text: '数据库配置', link: '/docs/deployment/database.md' },
                                { text: 'Node.js 部署', link: '/docs/deployment/nodejs' },
                                { text: 'Docker 部署', link: '/docs/deployment/docker' },
                                { text: 'Vercel 部署', link: '/docs/deployment/vercel' },
                                { text: 'Cloudflare Workers 部署', link: '/docs/deployment/cloudflare' },
                                { text: '本地 HTTPS 联调', link: '/docs/deployment/local-https' }
                            ]
                        },
                        {
                            text: '第三方集成',
                            items: [
                                { text: '集成概览', link: '/docs/deployment/integrations/' },
                                { text: 'Microsoft Clarity', link: '/docs/deployment/integrations/clarity' },
                                { text: 'Sentry', link: '/docs/deployment/integrations/sentry' },
                                { text: 'Google Analytics', link: '/docs/deployment/integrations/google-analytics' },
                                { text: '百度统计', link: '/docs/deployment/integrations/baidu-analytics' },
                            ]
                        }
                    ],
                    '/docs/usage/': [
                        {
                            text: '使用文档',
                            items: [
                                { text: '使用概览', link: '/docs/usage/' },
                                { text: '方案对比', link: '/docs/usage/comparison' },
                                { text: '快速开始', link: '/docs/usage/getting-started' },
                                { text: '用户管理', link: '/docs/usage/user-management' },
                                { text: '应用集成', link: '/docs/usage/app-integration' },
                                { text: '演示模式使用', link: '/docs/usage/demo' },
                                { text: '常见问题', link: '/docs/usage/faq' },
                                { text: '故障排除', link: '/docs/usage/troubleshooting' }
                            ]
                        }
                    ],
                    '/docs/login-config/': [
                        {
                            text: '登录配置',
                            items: [
                                { text: '配置概览', link: '/docs/login-config/' },
                                { text: '邮箱登录配置', link: '/docs/login-config/email-login' },
                                { text: '短信登录配置', link: '/docs/login-config/sms-login' },
                                { text: '匿名登录配置', link: '/docs/login-config/anonymous-login' }
                            ]
                        },
                        {
                            text: '社交媒体登录',
                            items: [
                                { text: 'GitHub', link: '/docs/login-config/social/github' },
                                { text: 'Google', link: '/docs/login-config/social/google' },
                                { text: 'Microsoft', link: '/docs/login-config/social/microsoft' },
                                { text: 'Apple', link: '/docs/login-config/social/apple' },
                                { text: 'Twitter', link: '/docs/login-config/social/twitter' },
                                { text: 'Discord', link: '/docs/login-config/social/discord' },
                            ]
                        },
                        {
                            text: '区域社交媒体登录',
                            items: [
                                { text: '微信', link: '/docs/login-config/social/wechat' },
                                { text: 'QQ', link: '/docs/login-config/social/qq' },
                                { text: '抖音', link: '/docs/login-config/social/douyin' },
                                { text: '微博', link: '/docs/login-config/social/weibo' },
                            ]
                        }
                    ],
                    '/docs/development/': [
                        {
                            text: '开发指南',
                            items: [
                                { text: '开发概览', link: '/docs/development/' },
                                { text: '管理员角色', link: '/docs/development/admin-role-sync' },
                                { text: '用户管理分页', link: '/docs/development/user-management-sorting' },
                                { text: '最佳实践', link: '/docs/development/best-practices' },
                                { text: '无障碍适配', link: '/docs/development/accessibility' },
                                { text: '调试构建', link: '/docs/development/debug-build' }
                            ]
                        }
                    ],
                    '/docs/design/': [
                        {
                            text: '项目设计',
                            items: [
                                { text: '设计概览', link: '/docs/design/' },
                                { text: '架构设计', link: '/docs/design/architecture' },
                                { text: '数据库设计', link: '/docs/design/database' },
                                { text: 'UI/UX 设计', link: '/docs/design/ui-ux' },
                                { text: 'Demo 模式设计', link: '/docs/design/demo-mode' }
                            ]
                        }
                    ],
                    '/docs/standards/': [
                        {
                            text: '规范标准',
                            items: [
                                { text: '开发规范', link: '/docs/standards/development' },
                                { text: '测试规范', link: '/docs/standards/testing' },
                                { text: '文档规范', link: '/docs/standards/documentation' },
                                { text: '国际化指南', link: '/docs/standards/i18n' }
                            ]
                        }
                    ],
                    '/docs/plan/': [
                        {
                            text: '项目计划',
                            items: [
                                { text: '待办事项 (Todo)', link: '/docs/plan/todo' },
                                { text: '阶段归档 (Todo Archive)', link: '/docs/plan/todo-archive' },
                                { text: '路线图 (Roadmap)', link: '/docs/plan/roadmap' },
                                { text: '候选池 (Backlog)', link: '/docs/plan/backlog' }
                            ]
                        }
                    ],
                    '/docs/api/': [
                        {
                            text: 'API 文档',
                            items: [
                                { text: 'API 概览', link: '/docs/api/' },
                                { text: '认证 API', link: '/docs/api/authentication' },
                                { text: 'OAuth API', link: '/docs/api/oauth' },
                                { text: '用户管理 API', link: '/docs/api/users' },
                                { text: '管理员 API', link: '/docs/api/admin' },
                                { text: '文件上传 API', link: '/docs/api/file' }
                            ]
                        }
                    ],
                    '/docs/archive/': [
                        {
                            text: '历史归档',
                            items: [
                                { text: '已完成工作', link: '/docs/archive/completed-work' },
                                { text: '重构总结', link: '/docs/archive/refactor' },
                                { text: 'Zod 迁移记录', link: '/docs/archive/zod-migration' }
                            ]
                        }
                    ],
                    '/docs/': [
                        {
                            text: '项目文档',
                            items: [
                                { text: '文档首页', link: '/docs/' }
                            ]
                        }
                    ]
                },

                editLink: {
                    pattern: 'https://github.com/CaoMeiYouRen/caomei-auth/edit/master/:path',
                    text: '在 GitHub 上编辑此页'
                },

                lastUpdatedText: '最后更新时间',

                docFooter: {
                    prev: '上一页',
                    next: '下一页'
                },

                outline: {
                    label: '页面导航',
                    level: [2, 3]
                },

                footer: {
                    message: '基于 MIT 许可发布',
                    copyright: 'Copyright © 2025 CaoMeiYouRen'
                }
            }
        },
        'en-US': {
            label: 'English',
            lang: 'en-US',
            link: '/en-US/',
            title: 'Caomei Auth Docs',
            description: 'Caomei Auth is a unified login platform built on the Nuxt full-stack framework, supporting OAuth 2.0, email, username, phone, verification code and social login.',
            themeConfig: {
                nav: [
                    { text: 'Home', link: '/en-US/' },
                    { text: 'Deployment', link: '/en-US/deployment/' },
                    { text: 'Usage', link: '/en-US/usage/' },
                    { text: 'Login configuration', link: '/en-US/login-config/' },
                    { text: 'API', link: '/en-US/api/' },
                    { text: 'GitHub', link: 'https://github.com/CaoMeiYouRen/caomei-auth' }
                ],

                /* 英文侧栏只列已翻译页面：未翻译页面不得出现在此处（阶段 32 M1.1 验收标准） */
                sidebar: {
                    '/en-US/': [
                        {
                            text: 'Documentation',
                            items: [
                                { text: 'Documentation Home', link: '/en-US/' }
                            ]
                        },
                        {
                            text: 'Usage',
                            items: [
                                { text: 'Usage overview', link: '/en-US/usage/' },
                                { text: 'Comparison', link: '/en-US/usage/comparison' },
                                { text: 'Quick start', link: '/en-US/usage/getting-started' },
                                { text: 'User management', link: '/en-US/usage/user-management' },
                                { text: 'Application integration', link: '/en-US/usage/app-integration' },
                                { text: 'Demo mode', link: '/en-US/usage/demo' },
                                { text: 'Frequently asked questions', link: '/en-US/usage/faq' },
                                { text: 'Troubleshooting', link: '/en-US/usage/troubleshooting' }
                            ]
                        },
                        {
                            text: 'Deployment',
                            items: [
                                { text: 'Deployment overview', link: '/en-US/deployment/' },
                                { text: 'Database configuration', link: '/en-US/deployment/database' },
                                { text: 'Node.js deployment', link: '/en-US/deployment/nodejs' },
                                { text: 'Docker deployment', link: '/en-US/deployment/docker' },
                                { text: 'Vercel deployment', link: '/en-US/deployment/vercel' },
                                { text: 'Cloudflare Workers deployment', link: '/en-US/deployment/cloudflare' },
                                { text: 'Local HTTPS debugging', link: '/en-US/deployment/local-https' }
                            ]
                        },
                        {
                            text: 'Login configuration',
                            items: [
                                { text: 'Configuration overview', link: '/en-US/login-config/' },
                                { text: 'Email login', link: '/en-US/login-config/email-login' },
                                { text: 'SMS login', link: '/en-US/login-config/sms-login' },
                                { text: 'Anonymous login', link: '/en-US/login-config/anonymous-login' }
                            ]
                        },
                        {
                            text: 'Social login',
                            items: [
                                { text: 'GitHub', link: '/en-US/login-config/social/github' },
                                { text: 'Google', link: '/en-US/login-config/social/google' },
                                { text: 'Microsoft', link: '/en-US/login-config/social/microsoft' },
                                { text: 'Apple', link: '/en-US/login-config/social/apple' },
                                { text: 'Twitter', link: '/en-US/login-config/social/twitter' },
                                { text: 'Discord', link: '/en-US/login-config/social/discord' },
                                { text: 'Facebook', link: '/en-US/login-config/social/facebook' },
                                { text: 'Weibo', link: '/en-US/login-config/social/weibo' },
                                { text: 'QQ', link: '/en-US/login-config/social/qq' },
                                { text: 'WeChat', link: '/en-US/login-config/social/wechat' },
                                { text: 'Douyin', link: '/en-US/login-config/social/douyin' }
                            ]
                        },
                        {
                            text: 'API',
                            items: [
                                { text: 'API overview', link: '/en-US/api/' },
                                { text: 'Authentication API', link: '/en-US/api/authentication' },
                                { text: 'OAuth API', link: '/en-US/api/oauth' },
                                { text: 'User management API', link: '/en-US/api/users' },
                                { text: 'Administrator API', link: '/en-US/api/admin' },
                                { text: 'File upload API', link: '/en-US/api/file' }
                            ]
                        }
                    ]
                },

                editLink: {
                    pattern: 'https://github.com/CaoMeiYouRen/caomei-auth/edit/master/:path',
                    text: 'Edit this page on GitHub'
                },

                lastUpdatedText: 'Last updated',

                docFooter: {
                    prev: 'Previous page',
                    next: 'Next page'
                },

                outline: {
                    label: 'On this page',
                    level: [2, 3]
                },

                footer: {
                    message: 'Released under the MIT License',
                    copyright: 'Copyright © 2025 CaoMeiYouRen'
                }
            }
        }
    },
    themeConfig: {
        socialLinks: [
            { icon: 'github', link: 'https://github.com/CaoMeiYouRen/caomei-auth' }
        ],

        search: {
            provider: 'local'
        },

        /* 英文页与中文页目录结构不同（`/docs/**` vs `/en-US/**`），VitePress 默认的「当前路径换前缀」
         * 会生成 `/en-US/docs/deployment/` 这类不存在的地址（阶段 32 M1.1 审计 W1）。
         * 关闭内置换页后由 `.vitepress/theme` 的切换器按 `pageMap` 跳转，无映射回退语言首页。 */
        i18nRouting: false,

        /* 由 docs/i18n/translation.md 的页面映射表生成（阶段 35） */
        pageMap: i18nPageMap
    }
})
