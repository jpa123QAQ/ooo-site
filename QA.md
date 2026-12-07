# 验收与复测

在项目根目录运行。页面构建仅需 Node.js。浏览器验收另用 Chrome、Node.js 22.19 或更高版本，以及 `qa/package.json` 中固定版本的测试工具。

```powershell
node --test tests/*.test.mjs
node scripts/build.mjs --remote
node scripts/check-site.mjs
npm install --prefix qa
node qa/check-external.mjs
node qa/quality.mjs lighthouse
node qa/quality.mjs accessibility
node qa/quality.mjs interaction
```

若 Chrome 安装在其他位置，设置 `OOO_CHROME_PATH` 为浏览器可执行文件。Lighthouse 依次运行桌面和移动配置，输出原始 JSON 与可在浏览器打开的 HTML。请单独运行性能测试，避免其他浏览器测试同时占用 CPU。无障碍扫描在 390px 与 1440px、深浅主题、中英 12 个页面上运行 WCAG A/AA 自动规则。屏幕阅读器的实际体验仍需人工检查。

交互延迟测量使用 Chrome Event Timing，依次操作菜单、产品窗口、示例搜索和时间轴。移动端启用触屏模拟与四倍 CPU 限速。报告保留已上报事件，并注明 16ms 采样阈值；真实访问者的 INP 需单独测量。

## 浏览器交互和本地下载

将发行清单中标记为本地附件的文件放入同一个目录。构建阶段会逐项核验大小与 SHA-256，再执行端到端验证。

```powershell
$env:OOO_ARTIFACT_DIR = 'D:\Downloads\oOo-artifacts'
node scripts/build.mjs
node qa/browser.mjs
```

浏览器脚本会自行启动本机预览服务器。它检查九种宽度、两套主题、中英六条路由、所有图片的解码和控制台错误。独立用例覆盖键盘操作、菜单、复制、演示搜索、会话筛选、图表、截图查看器、文档和版本筛选、404 恢复、下载失败与权限提示。安装包用例通过浏览器实际接收完整文件并校验散列。

`OOO_QA_OUTPUT` 可指定浏览器与性能报告目录；`OOO_RELEASE_AUDIT` 可指定外链 JSON 文件名。测试工具已独立安装时，`OOO_QA_PACKAGE` 可指向其 package.json。公开附件检查使用匿名请求和 GitHub Release API，以附件字节数、摘要及响应状态核对发行清单。

## 视觉与手动复查

- 在 320、375、390、768、1024、1280、1440、1920、2560px 打开首页、文档、日志和声明，分别检查深浅模式。用 Tab、Enter、方向键及 Escape 操作菜单、交互演示和图片查看器。
- 对比首屏两行标题、完整下载按钮及下方产品画面的可见部分。打开手机菜单，切换到英文，检查当前位置、焦点和菜单顺序。
- 在首页点击示例关键词，打开命中消息的上下文，再切换日期、清空筛选并打开媒体原图。
- 在下载中心核对 CPU 架构、候选状态、签名状态、校验值和平台提示。实际安装验证属于桌面发行流程。
- Lighthouse 来自本机冷启动测量。线上真实用户 INP 另需有授权的现场数据来源。

跨浏览器矩阵入口为 qa/engines.mjs。安装 qa 依赖和 Playwright 对应的 Firefox 后运行 node qa/engines.mjs，Chrome 和 Edge 使用本机安装版。测试结果和截图随项目交付包提供。

