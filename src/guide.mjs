const upstream = 'https://github.com/hicccc77/WeFlow'
const license = 'https://creativecommons.org/licenses/by-nc-sa/4.0/'

const zh = {
  title: '使用指南',
  intro: '从核验安装包到整理与导出，从这里开始使用 oOo。',
  chaptersLabel: '指南章节', toc: '本页目录', back: '返回顶部', readMore: '查看指南',
  groups: [
    { label:'开始使用', ids:['start','install','connect','studio'] },
    { label:'整理档案', ids:['search','export','ai'] },
    { label:'帮助与关于', ids:['feedback','about'] }
  ],
  sections: [
    { id:'start', title:'快速开始', body:'oOo 是独立的第三方桌面工具。你可以在 Windows 上浏览、搜索与导出自有或获授权的微信聊天档案。', list:['确认电脑符合安装要求。{requirements}。','{releaseStep}','安装后打开 oOo，按向导连接本地档案，再到「聊天」查看会话。'] },
    { id:'install', title:'安装与校验', body:'从下载页打开当前发行，获取 Windows x64 安装包。下载后在文件所在的目录打开 PowerShell。',
      children:[
        { id:'checksum', title:'核对 SHA-256', body:'计算文件的 SHA-256，与下载中心公布的完整值逐字比较。两者一致表示文件与发布清单相符。校验值是完整性检查，不提供签名或安全认证。', commands:['Get-FileHash -Algorithm SHA256 -LiteralPath ".\\{installer}"'] },
        { id:'signature', title:'查看数字签名', body:'当前安装包的数字签名状态：{signature}。请按你所在环境的安全策略处理未知发布者或系统阻止提示。', commands:['Get-AuthenticodeSignature -LiteralPath ".\\{installer}" | Select-Object Status'] },
        { id:'installer', title:'完成安装向导', body:'选择程序目录和快捷方式。路径过长时，向导会在写入前要求换一个目录。完成后从开始菜单或所选快捷方式打开 oOo。', image:'installer' }
      ] },
    { id:'connect', title:'连接本地档案', body:'先准备你有权使用的本地微信数据。首次打开时进入设置向导，或从「设置」的数据库部分调整现有连接。', list:['选择数据目录并确认账号。以向导实际识别结果为准。','若桌面端提示需要数据库配置或密钥，只在桌面应用内填写。官网不会收集这些信息。','连接成功后在「聊天」打开会话。原始档案与本地快照、缓存或导出副本分别保存。'] },
    { id:'studio', title:'风格设计室', body:'在「设置 → 外观 → 自定义风格」选择「打开设计室」。回到当前页面后，用原有导航切换模块，调整会立即显示在实际界面上。', image:'studio',
      list:['选择「全局」统一外观，或点击模块名称单独调整。未修改的项目仍跟随全局。浅色和深色配色分开保存。','点击设计室标题收起面板，恢复完整页面宽度。窄窗口下可用双箭头换边。修改自动保存，点击「完成」退出。','从「方案管理与导入导出」新建、复制或导入下方的星河来信 JSON。导出默认不附带个人壁纸。','展开「模块壁纸」，为聊天、AI 克隆等页面分别选择图片或动态背景。选择「跟随全局壁纸」可单独恢复该模块的背景，保留配色。可修改风格名称和封面，分别调整聊天底色与背景的不透明度。动态背景支持本机可播放的 MP4 或 GIF，文件不超过 100 MB。动态文件不随风格导出，换电脑后请重新选择。'] },
    { id:'search', title:'搜索与回到时间轴', body:'在聊天页面输入关键词，选择当前会话或全局范围。点击一条搜索结果可以回到上下文。', list:['仅记得时间时，可在会话中按日期定位。','图片、视频和表情取决于可用的本地媒体或缓存。','可先在官网互动演示用虚构数据练习搜索、日期筛选和媒体预览。'], image:'chat', links:[['打开互动演示','home#preview']] },
    { id:'export', title:'导出与年度报告', body:'在导出中心选择会话、时间范围和位置。常用格式包括 Markdown、HTML、JSON、TXT 和 Excel。', list:['导出前检查是否需要包含媒体。导出的副本由你保管，分享前先检查个人信息。','在「年度报告」选择日期或年份，回看消息数量和交流活跃时段。统计以可读档案为准。'], image:'report' },
    { id:'ai', title:'AI 联机与授权', body:'情感分析展示对话节奏等统计。你主动请求 AI 回复建议时，软件可以将最多 16 条脱敏文字摘录与填写的重点发送给配置的模型。脱敏无法保证移除所有可识别信息。',
      children:[
        { id:'ai-simulation', title:'AI 模拟使用哪些数据', body:'AI 模拟按界面所选样本范围工作。选择「全部消息」并同意后，应用会分批向已配置的模型发送该私聊历史和模拟对话；媒体用文字描述。外部服务如何保留或使用数据，以该服务的条款为准。' },
        { id:'ai-limitations', title:'如何理解输出', body:'模拟回复是模型生成的文本。对话统计和建议不足以判断当事人的真实心理、意图或关系。使用前核对授权范围，并避免分享敏感记录。' }
      ] },
    { id:'feedback', title:'故障排查与反馈', body:'提交问题时请提供 oOo 版本、系统类型、复现步骤与脱敏报错。数据库、微信凭证、密钥、聊天截图和导出的原文应留在本机。',
      children:[
        { id:'download-help', title:'GitHub 显示 404 或无法下载', body:'{installHelp}' },
        { id:'connection-help', title:'连接失败或资料缺失', body:'先在数据库设置确认目录、账号和当前快照。换机器后检查访问权限和媒体存储位置。部分记录和媒体可能未保存在连接的档案。' },
        { id:'send-help', title:'微信消息发送受限', body:'桌面端发送依赖微信客户端提供可操作的输入框与发送控件。可阅读和导出的本地档案与微信发送状态相互独立。' }
      ], links:[['打开问题反馈','feedback'],['查看已知问题','changelog#known']] },
    { id:'about', title:'关于 oOo 与许可证', body:'oOo 基于 cc 及 WeFlow 贡献者的项目。感谢上游提供的档案读取与桌面工具基础。oOo 与腾讯及微信官方不存在隶属或授权关系。',
      children:[{ id:'licenses', title:'上游与第三方许可', body:'桌面应用衍生部分根据随包附带的 CC BY-NC-SA 4.0 分发。第三方依赖保留各自许可，桌面源码包的 NOTICE.md 和 resources/rebuild-licenses/ 提供出处。网站的 Inter 字体采用 SIL Open Font License 1.1。' }], links:[['WeFlow 上游仓库',upstream],['CC BY-NC-SA 4.0',license],['Inter 许可','asset:inter-license.txt'],['官网隐私政策','privacy']] }
  ],
  faq: [
    ['oOo 是什么？','快速开始中的档案工具可以在 Windows 上浏览、搜索和导出获授权的微信数据。','start'],
    ['oOo 是微信官方软件吗？','oOo 是独立第三方软件，与腾讯及微信官方不存在隶属或授权关系。','about'],
    ['候选版可以免费获取吗？','{faqFree}','download-help'],
    ['如何安装并验证文件？','获取 Windows x64 安装包，再核对 SHA-256 和数字签名状态，按桌面向导操作。','install'],
    ['哪些操作系统可用？','当前仅提供 Windows x64 安装包。其他平台的实际发布状态在下载区列出。','start'],
    ['如何连接聊天档案？','在首次运行向导或数据库设置选择你获准使用的目录和账号。','connect'],
    ['AI 功能会把什么发送给模型？','发送范围取决于所选 AI 功能、样本选项与授权。请核对第三方模型的保留规则。','ai'],
    ['软件会上传聊天记录吗？','浏览、搜索和本地导出使用本机档案。经授权的 AI 生成会按功能发送选定内容，在线媒体和公众号工具也需要联网。','ai'],
    ['为什么 GitHub 下载显示 404？','{installHelp}','download-help'],
    ['遇到问题如何反馈？','提供软件版本、系统类型、复现步骤与脱敏报错。反馈渠道见故障排查章节。','feedback']
  ]
}

const en = {
  title: 'User guide',
  intro: 'Verify your installer, connect an archive, and find and export your conversations.',
  chaptersLabel: 'Guide chapters', toc: 'On this page', back: 'Back to top', readMore: 'Read the guide',
  groups: [
    { label:'Getting started', ids:['start','install','connect','studio'] },
    { label:'Work with archives', ids:['search','export','ai'] },
    { label:'Help and about', ids:['feedback','about'] }
  ],
  sections: [
    { id:'start', title:'Quick start', body:'oOo is an independent desktop tool for browsing, searching, and exporting WeChat archives you own or have permission to access.', list:['Check the installer requirements. {requirements}.','{releaseStep}','Open oOo after installing. Follow setup to connect a local archive, then choose a conversation in Chat.'] },
    { id:'install', title:'Install and verify', body:'Open the current release from Downloads and save the Windows x64 installer. Open PowerShell in the folder that contains it.',
      children:[
        { id:'checksum', title:'Compare SHA-256', body:'Compute the SHA-256 value. Compare the complete value with Downloads. A match verifies the file against the published manifest. A checksum does not provide code signing or a security certification.', commands:['Get-FileHash -Algorithm SHA256 -LiteralPath ".\\{installer}"'] },
        { id:'signature', title:'Check the digital signature', body:'The current installer’s signature status is {signature}. Follow the security policy for your device if Windows shows an unknown publisher or blocks installation.', commands:['Get-AuthenticodeSignature -LiteralPath ".\\{installer}" | Select-Object Status'] },
        { id:'installer', title:'Finish setup', body:'Choose a folder and your shortcut preferences. Setup will ask for a shorter path if needed. Open oOo from Start or from a shortcut after installation.', image:'installer' }
      ] },
    { id:'connect', title:'Connect a local archive', body:'Prepare the local WeChat data you have permission to use. Open the first-run wizard or the database section in Settings.', list:['Select the data directory and confirm the account indicated by the wizard.','If oOo asks for database settings or a key, enter it in the desktop app. The website does not collect it.','Open a conversation in Chat after connecting. The source archive, local snapshots, cache, and export files are stored separately.'] },
    { id:'studio', title:'Style Studio', body:'Open Settings → Appearance → Custom style → Open studio. Use the usual sidebar to change pages. Edits appear directly on the page you are using.', image:'studio',
      list:['Edit the global style or select the current module to override individual settings. Light and dark colors are stored separately.','Collapse the panel to restore full width, or use the arrows to switch sides. Changes save automatically. Select Done to exit.','Use style management to create, duplicate or import styles, including the Star Letter JSON below. Exports omit personal wallpaper by default.','Expand Module wallpapers to give each page its own image or motion background. Follow the global wallpaper to reset just that module’s background and keep its colors. Rename a style, set its cover and adjust chat and wallpaper opacity separately. For motion, choose a locally playable MP4 or GIF up to 100 MB. Motion files stay on this device. Select them again after moving a style.'] },
    { id:'search', title:'Search and revisit a date', body:'Enter a keyword in Chat and choose the active conversation or the global search range. Select a result to return to its context.', list:['To browse by time, use the date controls in a conversation.','Images, videos, and stickers depend on available media and cache.','The website demo lets you try search, dates, and media with fictional records.'], image:'chat', links:[['Open the interactive demo','home#preview']] },
    { id:'export', title:'Export and year in review', body:'Choose the conversations, date range, and destination in Export. Formats include Markdown, HTML, JSON, TXT, and Excel.', list:['Choose whether to include media. Review exports before sharing and keep local copies safe.','In Year in Review, choose the reporting period to see counts and active hours based on readable records.'], image:'report' },
    { id:'ai', title:'AI, network use, and consent', body:'Relationship Insights presents interaction patterns. If you request AI suggestions, the app can send up to 16 redacted text excerpts and your focus to the model you configured. Redaction cannot remove every identifying detail.',
      children:[
        { id:'ai-simulation', title:'What AI simulation uses', body:'The simulation follows the sample scope shown in the app. If you approve all messages, it sends the private-chat history in batches and sends the simulated conversation to the selected model. Media is described in text. The provider’s terms govern retention and use.' },
        { id:'ai-limitations', title:'Interpreting results', body:'Simulated replies are model-generated text. Statistics and suggestions do not establish a person’s feelings, intentions, or relationship. Review the consent scope and keep sensitive records out of external services.' }
      ] },
    { id:'feedback', title:'Troubleshooting and feedback', body:'Include the app version, system type, steps to reproduce, and redacted errors. Keep databases, credentials, keys, chat screenshots, and exports on your device.',
      children:[
        { id:'download-help', title:'GitHub shows 404 or the file is missing', body:'{installHelp}' },
        { id:'connection-help', title:'Archive connection issues', body:'Check the directory, account, and snapshot in Settings. After moving to another device, check file permissions and where media is stored. Your archive may lack some records or media.' },
        { id:'send-help', title:'WeChat sending limitations', body:'Sending relies on usable input and send controls in the WeChat desktop client. Local archive browsing and export work independently of sending.' }
      ], links:[['Open issue feedback','feedback'],['See known issues','changelog#known']] },
    { id:'about', title:'About oOo and licenses', body:'oOo builds on the work of cc and the WeFlow contributors. Their project provides the foundation for the archive tools. oOo is unaffiliated with and unauthorized by Tencent or WeChat.',
      children:[{ id:'licenses', title:'Upstream and third-party licenses', body:'The desktop app’s derivative work is distributed under its supplied CC BY-NC-SA 4.0 license. Third-party dependencies retain their own licenses. See NOTICE.md and resources/rebuild-licenses/ in the desktop source archive. This site hosts Inter under the SIL Open Font License 1.1.' }], links:[['WeFlow upstream repository',upstream],['CC BY-NC-SA 4.0',license],['Inter license','asset:inter-license.txt'],['Website privacy policy','privacy']] }
  ],
  faq: [
    ['What is oOo?','oOo is a Windows desktop viewer for browsing, searching, and exporting authorized WeChat archives.','start'],
    ['Is it an official WeChat app?','oOo is independent third-party software, unaffiliated with and unauthorized by Tencent or WeChat.','about'],
    ['Is the candidate free to download?','{faqFree}','download-help'],
    ['How do I install and verify it?','Download the Windows x64 installer, check the SHA-256 and signature status, then follow the desktop wizard.','install'],
    ['Which systems are supported?','The website currently offers a Windows x64 installer. See Downloads for availability on other platforms.','start'],
    ['How do I connect a chat archive?','Select the authorized folder and account in first-run setup or database settings.','connect'],
    ['What can AI features send to my model?','The data depends on the AI feature, sample choices, and your consent. Review the provider’s retention terms.','ai'],
    ['Does oOo upload my conversations?','Viewing, search, and local exports use your archive. AI generation sends selected data when authorized. Online media and public article tools also need the network.','ai'],
    ['Why does GitHub display 404 when I download?','{installHelp}','download-help'],
    ['How do I report an issue?','Include the oOo version, system type, steps to reproduce, and redacted errors. See Troubleshooting for the feedback channel.','feedback']
  ]
}

export const guides = { zh, en }

export function resolveGuideText(text, { t, v, latest }) {
  const artifact = latest.artifacts['windows-x64']
  const scope = artifact?.access === 'repository' ? 'Private' : 'Public'
  const values = {
    requirements: artifact?.requirements?.[t.code] ?? t.logs.dateUnknown,
    releaseStep: v['releaseStep'+scope],
    signature: v.signatures[artifact?.signatureStatus ?? 'unknown'],
    installHelp: v['installHelp'+scope],
    faqFree: v['faqFree'+scope]
  }
  return text.replace(/\{(\w+)\}/gu,(placeholder,key) => values[key] ?? placeholder)
}
