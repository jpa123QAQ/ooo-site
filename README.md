# oOo 官网站点

**让每一段对话，都值得被留存。**

oOo 的简体中文与英文官网。采用静态生成和原生交互，使用本地托管的字体、品牌素材和合成测试账号的真实软件截图。各页面可直接访问，交互演示无需服务器接口。

## 本地运行

需要 Node.js 22 或更新版本，无需安装网站运行依赖。站点目录默认与经过校验的安装包及源码压缩包位于同一级。文件放在其他目录时，可以设置 `OOO_ARTIFACT_DIR`。

```powershell
node --test tests/*.test.mjs
node scripts/build.mjs
node scripts/preview.mjs
```

浏览器打开 `http://127.0.0.1:4173`，也可直接打开 `dist/index.html`。本地构建会核对待下载文件的字节数和 SHA-256。`node scripts/build.mjs --html-only` 只供缺少大文件时调整视觉稿。

## 文件位置

| 位置 | 内容 |
| --- | --- |
| `src/content.mjs` | 双语内容、功能与更新日志 |
| `src/render.mjs` | 首页、文档、版本记录、政策及 404 的生成组件 |
| `src/icons.mjs` | 界面图标 |
| `public/` | 样式、主题、搜索演示、媒体与下载交互 |
| `public/assets/` | oOo Logo、网站图标、社交分享封面与合成数据预览 |
| `config/releases.json` | 软件版本、平台、文件大小、SHA-256、可验证的下载地址 |
| `.github/workflows/pages.yml` | GitHub Pages 流程 |

## GitHub Pages 部署

1. 将本站源代码放入拥有发布权限的 GitHub 仓库。仓库目前的可见性由所有者决定。
2. 在 GitHub Releases 创建经确认的候选版。用发行附件上传安装包、桌面源码压缩包、校验文件和测试说明。当前版本的安装包超出普通 Git 文件大小限制。
3. 从发行页读取真实附件地址、大小和日期，填写 `config/releases.json`。填写带尾部 `/` 的实际 Pages 地址；私有发行使用 `github.privateDownloads: true` 标明访问权限。没有公开源码时将 `github.publicSource` 设为 `false`。没有反馈地址时保留 `feedbackUrl: null`，页脚会指向反馈说明。
4. 在仓库 **Settings → Pages** 选择 **GitHub Actions**，然后在 **Actions → Deploy oOo website** 手动运行流程。部署产物在 `dist-remote/`，安装文件留在 GitHub Releases。
5. 在 Pages 地址核对中英首页、404、版本和附件链接。若下载需要登录，用有仓库读取权限的 GitHub 账号核对附件大小与 SHA-256。

也可使用 Pages 的 **Deploy from a branch** 部署。将 `node scripts/build.mjs --remote` 生成的内容放到主分支 `docs/`，选用该目录作为发布源。`docs/` 包含 `.nojekyll`，分支部署可直接发布这个目录中的静态文件。

仓库套餐必须支持对应可见性的 GitHub Pages。私有仓库的 Pages 网站在允许发布时仍可能对互联网可见。私有仓库的发行附件依然受仓库读取权限约束。[GitHub Pages 配置](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [GitHub Releases 附件限制](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases)

## 验收范围

[官网验收清单](QA.md)

- 桌面、平板和移动宽度均可阅读和导航，主题跟随系统或手动切换。
- 中文和英文页面均提供下载、使用文档、更新日志、隐私、条款及 404。
- 演示可切换联系人、搜索、查看时间轴、查看媒体和统计。数据为虚构内容。
- 当前唯一发布机型为 Windows x64。其他平台会显示「暂未支持」。
- 本地安装包及源码能够下载，链接与 SHA-256 可以核对。远端发布使用实际发行附件链接，发布模式会拦截缺失的地址。
- 未核实的历史发布日期保持空值，页面会标明。尚未配置的部署地址、公开仓库和反馈地址保持空值。

Inter 以 SIL Open Font License 1.1 分发，全文位于 `public/assets/inter-license.txt`。[Inter](https://rsms.me/inter/)
