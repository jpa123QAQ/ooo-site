# 星星也在 · The Stars Remain

oOo 品牌短片，41 秒。软件功能部分使用浅色版实机界面与合成对话，剪辑中使用局部放大和动效。没有使用用户的聊天、头像或联系人信息。月面组合与露珠、水纹为艺术化渲染。配乐和音效为本片独立合成。

## 素材

- [On the mountaintop](https://www.eso.org/public/videos/uhd-cm-vlt2014-2/) — ESO/C. Malin (christophmalin.com)。截取、变速、调色、反射及合成。
- [The Milky Way panorama](https://www.eso.org/public/images/eso0932a/) — ESO/S. Brunier。重新取景、调色与合成。
- 以上 ESO 作品按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 使用，详见 [ESO 使用说明](https://www.eso.org/public/copyright/)。后期采用 AI 辅助编写的渲染程序，不代表 ESO 认可或推荐本产品。
- [CGI Moon Kit](https://svs.gsfc.nasa.gov/4720/) — NASA/GSFC/Arizona State University。使用 LROC 月面颜色纹理，以自制着色器重新照明。
- [Leaf 001](https://ambientcg.com/view?id=Leaf001) — ambientCG，CC0。以原始纹理作为微距水滴的折射背景。

## 站点

首页短片入口同时提供 MP4 直链。播放器的分享地址为 /ooo-site/#film，浏览器只在交互或带有短片锚点时挂载媒体。默认不自动播放声音。英文版提供可切换的字幕。

网站播放文件位于 public/assets/echo-film.mp4，封面为 echo-film.webp，字幕为 echo-en.vtt。使用 node scripts/build.mjs --remote 构建并按 DEPLOYMENT.md 同步至 docs。修改视频时同步检查时长、字幕、署名和链接，保留 MP4 faststart。