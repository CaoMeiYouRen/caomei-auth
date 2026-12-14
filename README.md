<h1 align="center">
  <img src="https://raw.githubusercontent.com/CaoMeiYouRen/caomei-auth/master/public/logo.png" alt="Caomei Auth" width="120" height="120">
  <br>
  Caomei Auth
</h1>

<p align="center">
  <strong>统一登录平台 · OAuth2.0 · 多因子认证 · 社交登录</strong>
</p>

<p align="center">
  <strong>简体中文</strong> | <a href="https://github.com/CaoMeiYouRen/caomei-auth/blob/master/README.en-US.md">English</a>
</p>

<p align="center">
  <img alt="Version" src="https://img.shields.io/github/package-json/v/CaoMeiYouRen/caomei-auth.svg" />
  <a href="https://hub.docker.com/r/caomeiyouren/caomei-auth" target="_blank">
    <img alt="Docker Pulls" src="https://img.shields.io/docker/pulls/caomeiyouren/caomei-auth">
  </a>
    <a href="https://app.codecov.io/gh/CaoMeiYouRen/caomei-auth" target="_blank">
     <img alt="Codecov" src="https://img.shields.io/codecov/c/github/CaoMeiYouRen/caomei-auth">
  </a>
  <a href="https://github.com/CaoMeiYouRen/caomei-auth/actions?query=workflow%3ARelease" target="_blank">
    <img alt="GitHub Workflow Status" src="https://img.shields.io/github/actions/workflow/status/CaoMeiYouRen/caomei-auth/release.yml?branch=master">
  </a>
  <img src="https://img.shields.io/badge/node-%3E%3D22.22.3-blue.svg" />
  <a href="https://github.com/CaoMeiYouRen/caomei-auth#readme" target="_blank">
    <img alt="Documentation" src="https://img.shields.io/badge/documentation-yes-brightgreen.svg" />
  </a>
  <a href="https://github.com/CaoMeiYouRen/caomei-auth/graphs/commit-activity" target="_blank">
    <img alt="Maintenance" src="https://img.shields.io/badge/Maintained%3F-yes-green.svg" />
  </a>
  <a href="https://github.com/CaoMeiYouRen/caomei-auth/blob/master/LICENSE" target="_blank">
    <img alt="License: MIT" src="https://img.shields.io/github/license/CaoMeiYouRen/caomei-auth?color=yellow" />
  </a>
</p>

> 🍓 草梅 Auth 是一个基于 **Nuxt 4** 全栈框架的现代化统一登录平台。支持 **OAuth2.0** 协议，集成多种登录方式，为您的应用提供完整的身份认证解决方案。

## ✨ 特性

-   🔐 **OAuth2.0 协议** - 标准的授权协议，易于集成
-   🚀 **多种登录方式** - 邮箱、用户名、手机号、验证码、社交媒体登录
-   🛡️ **安全可靠** - 多因子认证、登录日志、设备管理
-   📱 **响应式设计** - 完美适配桌面端与移动端
-   ⚡ **高性能** - 基于 Nuxt 4 的 SSR 渲染
-   🎨 **现代化 UI** - 基于 caomei-ui 组件库，支持主题定制
-   🌍 **多种部署方式** - Node.js、Docker、Vercel（Cloudflare Workers 开发中）
-   📚 **完整文档** - 详细的 API 文档和集成指南

## 🚀 快速开始

| 我想…… | 入口 |
| :--- | :--- |
| 部署草梅 Auth | [部署指南](https://auth-docs.cmyr.dev/docs/deployment/) |
| 把应用接入草梅 Auth | [应用接入](https://auth-docs.cmyr.dev/docs/usage/getting-started) |
| 配置邮箱、短信或社交登录 | [登录配置](https://auth-docs.cmyr.dev/docs/login-config/) |
| 查阅完整文档 | [文档站](https://auth-docs.cmyr.dev/) |

### 本地运行

环境要求：Node.js `^22.22.3` / `^24.15.0` / `>=26.0.0`，PostgreSQL / MySQL / SQLite，推荐使用 pnpm。

```bash
git clone https://github.com/CaoMeiYouRen/caomei-auth.git
cd caomei-auth
pnpm install
cp .env.example .env   # 配置数据库等环境变量
pnpm dev               # 访问 http://localhost:3000
```

生产构建与启动：`pnpm build` + `pnpm preview`。完整的技术栈与开发命令见 [开发指南](https://auth-docs.cmyr.dev/docs/development/)。

## 🏠 在线体验

-   **演示站点**: [https://auth-demo.cmyr.dev/](https://auth-demo.cmyr.dev/)（管理员 `demo_admin` / `Demo@123456`）
-   **正式站点**: [https://auth.cmyr.dev/](https://auth.cmyr.dev/)
-   **文档站点**: [https://auth-docs.cmyr.dev/](https://auth-docs.cmyr.dev/)
-   **问题反馈与交流群**: 见 [#114](https://github.com/CaoMeiYouRen/caomei-auth/issues/114)（QQ 群 / Discord）

基于草梅 Auth 的第三方登录示例：[afdian-linker](https://afdian.cmyr.dev/)

**页面截图**

![登录页](https://oss.cmyr.dev/images/20250720201256857.png)

![管理后台](https://oss.cmyr.dev/images/20250807233216397.png)

![个人中心](https://oss.cmyr.dev/images/20250803195112443.png)

## 🔄 部署

支持 Node.js、Docker、Vercel；Cloudflare Workers 仍在开发中。Docker 一行启动：

```bash
docker-compose up -d
```

数据库、环境变量、反向代理与 HTTPS 的完整步骤见 [部署指南](https://auth-docs.cmyr.dev/docs/deployment/)。

## 📖 文档

-   [完整文档](https://auth-docs.cmyr.dev/)
-   [应用接入（快速开始）](https://auth-docs.cmyr.dev/docs/usage/getting-started)
-   [方案对比](https://auth-docs.cmyr.dev/docs/usage/comparison)
-   [API 参考](https://auth-docs.cmyr.dev/docs/api/)
-   [开发指南](https://auth-docs.cmyr.dev/docs/development/)
-   [登录配置](https://auth-docs.cmyr.dev/docs/login-config/)

## 🤝 贡献

欢迎提交 Issue 与 Pull Request。贡献流程与代码规范见 [CONTRIBUTING.md](./CONTRIBUTING.md)。

## 📄 许可证

**本项目的 Logo 不在 License 协议范围内，图片版权由项目所有者 [CaoMeiYouRen](https://github.com/CaoMeiYouRen) 保留。如要进行商业化使用，需更换 Logo。非商业化使用的情况允许在不影响项目所有者权益的情况下使用。**

本项目采用 [MIT](https://github.com/CaoMeiYouRen/caomei-auth/blob/master/LICENSE) 许可证。

## 👤 作者

**CaoMeiYouRen**

-   🌐 Website: [https://blog.cmyr.ltd/](https://blog.cmyr.ltd/)
-   🐙 GitHub: [@CaoMeiYouRen](https://github.com/CaoMeiYouRen)

## 💰 支持作者

如果这个项目对你有帮助，请给一个 ⭐️，非常感谢！如需商业版支持、定制开发或赞助，请通过 [爱发电](https://afdian.com/a/CaoMeiYouRen) 联系（可直接下单）。

<a href="https://afdian.com/@CaoMeiYouRen">
  <img src="https://oss.cmyr.dev/images/202306192324870.png" width="312px" height="78px" alt="在爱发电支持我">
</a>

## 🌟 Star History

[![Star History Chart](https://api.star-history.com/svg?repos=CaoMeiYouRen/caomei-auth&type=Date)](https://star-history.com/#CaoMeiYouRen/caomei-auth&Date)

## 🏆 Contributors

感谢所有为这个项目做出贡献的开发者：

<a href="https://github.com/CaoMeiYouRen/caomei-auth/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=CaoMeiYouRen/caomei-auth" />
</a>

---

<p align="center">
  <strong>Made with ❤️ by <a href="https://github.com/CaoMeiYouRen">CaoMeiYouRen</a></strong>
</p>

<p align="center">
  <sub>
    如果你喜欢这个项目，请给它一个 ⭐️！<br>
    Copyright © 2025 <a href="https://github.com/CaoMeiYouRen">CaoMeiYouRen</a>
  </sub>
</p>
