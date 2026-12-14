<h1 align="center">
  <img src="https://raw.githubusercontent.com/CaoMeiYouRen/caomei-auth/master/public/logo.png" alt="Caomei Auth" width="120" height="120">
  <br>
  Caomei Auth
</h1>

<!-- zh-source: README.md -->

<p align="center">
  <strong>Unified login platform · OAuth 2.0 · Multi-factor authentication · Social login</strong>
</p>

<p align="center">
  <a href="https://github.com/CaoMeiYouRen/caomei-auth/blob/master/README.md">简体中文</a> | <strong>English</strong>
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

> 🍓 Caomei Auth is a modern unified login platform built on the **Nuxt 4** full-stack framework. It implements the **OAuth 2.0** protocol and integrates multiple login methods to provide a complete identity and authentication solution for your applications.

## ✨ Features

-   🔐 **OAuth 2.0** - Standard authorization protocol, easy to integrate
-   🚀 **Multiple login methods** - Email, username, phone number, verification code and social login
-   🛡️ **Secure** - Multi-factor authentication, login logs, device management
-   📱 **Responsive design** - Works on desktop and mobile
-   ⚡ **High performance** - SSR rendering on Nuxt 4
-   🎨 **Modern UI** - Based on the caomei-ui component library, with theme customization
-   🌍 **Multiple deployment options** - Node.js, Docker, Vercel (Cloudflare Workers in progress)
-   📚 **Complete documentation** - Detailed API reference and integration guides

## 🚀 Quick start

| Goal | Entry point |
| :--- | :--- |
| Deploy Caomei Auth | [Deployment guide](https://auth-docs.cmyr.dev/en-US/deployment/) |
| Connect my app | [App integration](https://auth-docs.cmyr.dev/en-US/usage/getting-started) |
| Configure email, SMS or social login | [Login configuration](https://auth-docs.cmyr.dev/docs/login-config/) (Chinese) |
| Browse all docs | [Documentation site](https://auth-docs.cmyr.dev/en-US/) |

### Run locally

Requirements: Node.js `^22.22.3` / `^24.15.0` / `>=26.0.0`, PostgreSQL / MySQL / SQLite, pnpm recommended.

```bash
git clone https://github.com/CaoMeiYouRen/caomei-auth.git
cd caomei-auth
pnpm install
cp .env.example .env   # set the database and other environment variables
pnpm dev               # open http://localhost:3000
```

Production build and start: `pnpm build` + `pnpm preview`. See the [development guide](https://auth-docs.cmyr.dev/docs/development/) (Chinese) for the full tech stack and development commands.

## 🏠 Live demos

-   **Demo site**: [https://auth-demo.cmyr.dev/](https://auth-demo.cmyr.dev/) (administrator `demo_admin` / `Demo@123456`)
-   **Production site**: [https://auth.cmyr.dev/](https://auth.cmyr.dev/)
-   **Documentation site**: [https://auth-docs.cmyr.dev/](https://auth-docs.cmyr.dev/)
-   **Feedback and community**: see [#114](https://github.com/CaoMeiYouRen/caomei-auth/issues/114) for the current channels (QQ group / Discord)

A third-party login example built on Caomei Auth: [afdian-linker](https://afdian.cmyr.dev/)

**Screenshots**

![Login](https://oss.cmyr.dev/images/20250720201256857.png)

![Admin console](https://oss.cmyr.dev/images/20250807233216397.png)

![Profile](https://oss.cmyr.dev/images/20250803195112443.png)

## 🔄 Deployment

Node.js, Docker and Vercel are supported; Cloudflare Workers is still in progress. Start with Docker:

```bash
docker-compose up -d
```

For the database, environment variables, reverse proxy and HTTPS, see the [deployment guide](https://auth-docs.cmyr.dev/en-US/deployment/).

## 📖 Documentation

-   [Full documentation](https://auth-docs.cmyr.dev/en-US/)
-   [App integration (quick start)](https://auth-docs.cmyr.dev/en-US/usage/getting-started)
-   [Comparison](https://auth-docs.cmyr.dev/en-US/usage/comparison)
-   [API reference](https://auth-docs.cmyr.dev/docs/api/) (Chinese)
-   [Development guide](https://auth-docs.cmyr.dev/docs/development/) (Chinese)
-   [Login configuration](https://auth-docs.cmyr.dev/docs/login-config/) (Chinese)

## 🤝 Contributing

Issues and pull requests are welcome. See [CONTRIBUTING.md](./CONTRIBUTING.md) for the contribution flow and code standards (Chinese).

## 📄 License

**The project logo is not covered by the License. Image copyright is reserved by the project owner [CaoMeiYouRen](https://github.com/CaoMeiYouRen). Commercial use requires replacing the logo. Non-commercial use is allowed as long as it does not affect the owner's rights.**

This project is licensed under the [MIT](https://github.com/CaoMeiYouRen/caomei-auth/blob/master/LICENSE) license.

## 👤 Author

**CaoMeiYouRen**

-   🌐 Website: [https://blog.cmyr.ltd/](https://blog.cmyr.ltd/)
-   🐙 GitHub: [@CaoMeiYouRen](https://github.com/CaoMeiYouRen)

## 💰 Support

If this project helps you, please give it a ⭐️. Thank you! For commercial support, custom development or sponsorship, contact the author via [Afdian](https://afdian.com/a/CaoMeiYouRen) (orders accepted directly).

<a href="https://afdian.com/@CaoMeiYouRen">
  <img src="https://oss.cmyr.dev/images/202306192324870.png" width="312px" height="78px" alt="Support me on Afdian">
</a>

## 🌟 Star History

[![Star History Chart](https://api.star-history.com/svg?repos=CaoMeiYouRen/caomei-auth&type=Date)](https://star-history.com/#CaoMeiYouRen/caomei-auth&Date)

## 🏆 Contributors

Thanks to everyone who has contributed to this project:

<a href="https://github.com/CaoMeiYouRen/caomei-auth/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=CaoMeiYouRen/caomei-auth" />
</a>

---

<p align="center">
  <strong>Made with ❤️ by <a href="https://github.com/CaoMeiYouRen">CaoMeiYouRen</a></strong>
</p>

<p align="center">
  <sub>
    If you like this project, please give it a ⭐️!<br>
    Copyright © 2025 <a href="https://github.com/CaoMeiYouRen">CaoMeiYouRen</a>
  </sub>
</p>
