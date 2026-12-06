# 网站验收复现

## 静态构建和链接

```powershell
node --test tests/*.test.mjs
node scripts/build.mjs --remote
node scripts/check-site.mjs
```

链接检查覆盖两个语言版本的路由、资源、片段、SEO 地址和校验清单。外部链接单独在浏览器或 HTTP 请求中核验。

## 真实浏览器与 Lighthouse

浏览器工具集中在 `qa/`。需要本机 Chrome 或 Chromium。可用 `OOO_CHROME_PATH` 指向非默认安装位置。用 `OOO_QA_OUTPUT` 指定图片和原始报告输出目录。浏览器套件会校验实际本地安装包，需要另行构建 `dist`，见 README。

```powershell
npm install --prefix qa
$env:OOO_CHROME_PATH = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
$env:OOO_QA_OUTPUT = Join-Path (Get-Location) 'qa-results'
node scripts/build.mjs
node qa/browser.mjs
node qa/lab.mjs
```

`browser.mjs` 对 320、375、430、768、1024、1440、1920px 两种主题的 12 个页面执行布局、图片、路径和控制台检查。单独验证搜索、日期、统计、预览、主题、语言、导航、校验复制、错误状态和真实本地安装包。外部故障使用明确标识的测试响应，真实 GitHub 附件状态应单独核验。

`lab.mjs` 生成 1440×1000 与 375×812 深浅主题截图，并保存桌面和移动 Lighthouse 的 HTML 与 JSON。要检测文档和日志，可加 `--subpages`。设置 `OOO_QA_BASELINE_DIST` 为原版构建目录后，用 `--before` 在相同环境生成基线。仅补截图时使用 `--capture-only`。

## 人工验收

- 检查中英导航、主题、焦点可见性、Tab 顺序、展开与 Esc。验证相同路由和锚点上的语言切换。
- 检查 Windows x64 主卡与其他平台状态。分别核对候选、正式或预览渠道的实际可用性，确认安装包真实内容、大小、SHA-256 和签名状态。
- 检查 FAQ、故障排查、AI 授权范围、开源许可和独立声明。演示内容应保持合成数据。
- 检查 Lighthouse 性能、无障碍和 SEO。LCP、CLS 为实验室测量。真实用户的 INP 需要部署后的现场数据。
