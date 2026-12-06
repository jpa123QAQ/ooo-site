# oOo 官网 V3.0 · 时间的回响

**对话不止于当下。**

oOo 的双语产品官网。站点沿用原项目的 Node 静态构建与原生前端，支持 GitHub Pages 子路径。截图来自 oOo 的合成数据测试。一组虚构会话为搜索、时间轴、统计和媒体演示提供数据。

## 在本地打开

需要 Node.js 22 或更新版本。构建和站点运行无需安装 npm 包。

```powershell
node --test tests/*.test.mjs
node scripts/build.mjs --remote
node scripts/check-site.mjs
node scripts/preview.mjs --remote
```

访问 `http://127.0.0.1:4173/ooo-site/`。这个模式复现 Pages 路径，下载指向真实 GitHub 发行。开发样式时也可直接打开 `dist-remote/index.html`，使用本地服务器可同时验证深层 404、路由和下载行为。

若已有安装包和源码包，可生成包含本地下载文件的离线构建。默认从站点目录的上一级读取；文件另存时设置 `OOO_ARTIFACT_DIR`。构建会核对字节数和 SHA-256。

```powershell
$env:OOO_ARTIFACT_DIR = 'D:\Downloads\oOo-artifacts'
node scripts/build.mjs
node scripts/preview.mjs
```

## 修改页面和发行信息

| 文件 | 用途 |
| --- | --- |
| `src/render.mjs`、`src/markup.mjs` | 共享导航、页脚、SEO、相对链接和图片组件 |
| `src/home.mjs`、`src/articles.mjs` | 首页、下载、更新日志、指南和声明的页面组件 |
| `src/brand.mjs`、`design/` | 首屏、实拍窗口、可复用标识、视觉规范与参考网站调研 |
| `src/content.mjs`、`src/v21.mjs`、`src/guide.mjs` | 双语文案、指南章节与共享 FAQ |
| `public/styles.css`、`public/theme.js` | 深浅主题、版式、响应式样式与外观偏好 |
| `public/site.js`、`public/demo.js`、`public/platform.js` | 筛选、搜索、图片预览、文件操作及平台识别 |
| `src/images.json`、`public/assets/` | WebP 截图规格、品牌资源、分享封面和本地字体 |
| `config/releases.json`、`scripts/config.mjs` | 发行清单、时间、权限、版本说明和配置验证 |
| `tests/`、`qa/`、`scripts/check-site.mjs` | 单元测试、真实浏览器脚本、Lighthouse 和静态链接检查 |

将最新的桌面发行记录放在 `releases` 的第一项。其余版本按项目发布顺序排列。使用 GitHub `published_at` 的 UTC 字符串；历史日期未核实时填 `null`。构建按北京时间展示日期。渠道使用 `stable`、`candidate` 或 `preview`。大文件的 `bytes` 和 `sha256` 均使用实测值，`signatureStatus` 使用 `unsigned`、`signed` 或 `unknown`。

`url` 从正式发行附件复制，`access` 使用 `public` 或 `repository`。没有可核实的附件时将其链接留空。`localFile: false` 表示离线构建也保留该附件的发行链接。`github.publicSource` 控制源码仓库入口。`github.privateDownloads` 是清单中未单独填写 `access` 的默认值。站点只使用 GitHub 公开入口或 GitHub 自己的权限检查，前端配置不需要令牌。

## 部署到 GitHub Pages

当前 Pages 项目使用 `jpa123QAQ/ooo-site` 的 `main` 分支 `/docs`。拿到网站发布授权后，可沿用当前发布源。

1. 运行 `node --test tests/*.test.mjs`、`node scripts/build.mjs --remote` 和 `node scripts/check-site.mjs`。
2. 把 `dist-remote` 的**内容**放入网站仓库的 `docs/`，保留 `.nojekyll`。也可以使用交付的 Pages 压缩包。
3. 提交网站仓库中的 `docs/`，等待 Pages 构建完成。以未登录浏览器检查首页、英文页、深层 404、校验文件和发行附件。
4. 如需回退网页，从上一可用提交恢复 `docs/` 并重新发布。桌面附件独立由软件仓库的 Releases 管理。

若将 Pages 的发布源改为 **GitHub Actions**，先将 `deployment/pages-workflow.yml` 放到 `.github/workflows/`，再在 **Actions → Deploy oOo website** 手动触发。流程会运行测试、构建和内部链接检查。保持 `siteUrl` 为实际网站地址并保留尾斜线。站点的 `sitemap.xml` 可提交给搜索引擎；项目型 Pages 的 `robots.txt` 位于子路径下，爬虫控制仍由主机根路径规则决定。 [Pages 配置说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 验收和许可证

[复现验收步骤](QA.md) · [改动清单](CHANGELOG-WEBSITE.md) · [视觉规范](design/SYSTEM.md) · [参考网站调研](design/REFERENCES.md)

网站字体 Inter 采用 SIL Open Font License 1.1，许可全文位于 `public/assets/inter-license.txt`。桌面应用的上游与第三方许可见「使用指南 → 关于 oOo 与许可证」。 [Inter 字体](https://rsms.me/inter/) · [WeFlow 上游](https://github.com/hicccc77/WeFlow)
