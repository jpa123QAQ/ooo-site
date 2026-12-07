# 构建与部署

需要 Node.js 22 或更高版本。在项目根目录运行以下命令。

```powershell
node --test tests/*.test.mjs
node scripts/build.mjs --remote
node scripts/check-site.mjs
node scripts/preview.mjs --remote
```

打开 http://127.0.0.1:4173/ooo-site/ 。站点的生产发布源为官网仓库 main 分支的 docs 目录。经授权发布时，将 dist-remote 内的文件连同 .nojekyll 放入 docs，提交后等待 GitHub Pages 部署成功。在线核对中英文首页、原图、下载校验文件和深层 404。回退时恢复前一次发布的 docs 提交。

Windows 安装包从软件仓库的 Releases 分发。发行清单在 config/releases.json。
