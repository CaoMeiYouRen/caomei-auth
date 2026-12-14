# 草梅 Auth 文档

草梅 Auth 是基于 Nuxt 4 的统一登录平台，支持 OAuth2.0 / OIDC、多因子认证与社交登录。本页按任务给出入口；维护者文档（规划、规范、设计与治理）在顶部「项目」下拉。

## 从哪开始

-   **部署草梅 Auth**：[部署指南](./deployment/)——Node.js、Docker、Vercel 与 Cloudflare Workers（开发中），含数据库、环境变量、反向代理与 HTTPS。
-   **把应用接进来**：[应用接入](./usage/getting-started.md)——创建应用、授权码流程、换取令牌；完整示例见 [应用集成](./usage/app-integration.md)。
-   **配置登录方式**：[登录配置](./login-config/)——邮箱、短信、匿名登录与社交登录。
-   **选型参考**：[方案对比](./usage/comparison.md)——与 Auth0 / Firebase、Keycloak 与自建方案的差异。

## 接口与开发

-   [API 参考](./api/)：认证、用户、OAuth 与管理员接口。
-   [开发指南](./development/)：本地开发、项目结构与扩展方式。

## 遇到问题

-   先查 [常见问题](./usage/faq.md) 与 [故障排除](./usage/troubleshooting.md)。
-   仍未解决：[提交 Issue](https://github.com/CaoMeiYouRen/caomei-auth/issues)，或参考 [#114](https://github.com/CaoMeiYouRen/caomei-auth/issues/114) 的交流渠道。
