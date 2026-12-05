const zh = {
  code: 'zh-CN',
  title: 'oOo · 微信聊天记录查看器',
  description: '以更自由、更直观的方式浏览、搜索、整理和回顾你拥有或获授权的微信聊天记录。Windows x64 桌面版。',
  tagline: '让每一段对话，都值得被留存。',
  nav: { home: '首页', features: '功能介绍', download: '下载中心', changelog: '更新日志', guide: '使用文档' },
  theme: { label: '外观', system: '跟随系统', light: '浅色', dark: '深色' },
  language: 'English',
  skip: '跳到正文', menu: '展开导航', close: '关闭',
  hero: {
    category: '微信聊天记录查看器', title: '对话不止于当下。',
    description: '以更自由、更直观的方式，重新浏览、整理与回顾你的聊天记录。',
    learn: '了解 oOo', caption: '软件实拍 · 使用合成数据',
    screenshot: 'oOo 夜航主题的实际聊天记录查看界面，左侧为联系人列表，右侧为合成对话。'
  },
  actions: { download: '免费下载', installer: '下载 Windows x64 安装包', source: '下载源码包',
    checksum: '下载校验文件', copy: '复制', copied: '已复制 SHA-256。', selectHash: '已选中校验值，可手动复制。',
    loading: '正在准备下载…', initiated: '已将下载交给浏览器，可在浏览器下载列表查看进度。',
    remote: '已打开 GitHub 下载入口，可在浏览器下载列表查看。',
    private: '此发行由私有仓库托管。请使用有访问权限的 GitHub 账号下载。',
    failed: '暂时无法取得文件，请重试或在发行页查看下载。',
    offline: '当前处于离线状态。联网后可以从 GitHub 下载。' },
  featureSection: { overline: '功能介绍', title: '顺着一段对话，找到更多。', description: '消息、时间、影像和统计都在桌面上，按你习惯的方式回看。' },
  featureCards: [
    { id: 'chat', icon: 'message', title: '聊天记录浏览', description: '在会话列表与对话之间轻松切换，回看已经导入的私聊与群聊消息。' },
    { id: 'search', icon: 'search', title: '全文搜索', description: '按关键词和会话范围查找历史消息，也可以快速定位联系人。' },
    { id: 'timeline', icon: 'calendar', title: '时间轴回溯', description: '按日期回看对话，查看消息在前后文中的位置。' },
    { id: 'media', icon: 'image', title: '媒体文件查看', description: '集中回看档案中的图片与视频，聊天界面也可显示已经缓存的表情。' },
    { id: 'insight', icon: 'chart', title: '统计与年度报告', description: '用聊天频率、消息数量和活跃时段回看交流的节奏。' },
    { id: 'export', icon: 'arrow-down', title: '聊天记录导出', description: '支持 Markdown、HTML、JSON、TXT、Excel 等格式。' },
    { id: 'privacy', icon: 'shield', title: '本地档案', description: '通过本地数据库浏览档案。使用在线功能时，由各模块说明相关网络请求。' }
  ],
  preview: { overline: '交互演示', title: '把记忆放回对话里。', description: '切换联系人、搜索或打开媒体。这里的对话全部虚构。', tabs: { chat: '对话', timeline: '时间轴', media: '媒体', insight: '统计' }, search: '搜索演示消息', contacts: '会话', detail: '对话统计', messages: '可浏览消息', active: '对话日期', media: '图片', empty: '没有符合条件的演示消息。', browse: '查看图片', label: 'oOo 界面交互演示', sample: '合成样本', photoCaption: 'oOo 软件界面实拍，使用合成数据', more: '查看更多软件实拍', report: '年度报告 · 合成数据', startup: '启动界面 · 浅色' },
  download: { overline: '下载中心', title: '在桌面上，开始回顾。', description: '选择已发布的安装包，打开 oOo 并按向导连接授权档案。', platform: '平台选择', recommended: '适用于你当前的设备', windows: 'Windows x64', unsupported: '暂未支持', requirements: '系统要求', windowsRequirements: 'Windows 10 或 11 · 64 位 x86', file: '文件格式', size: '文件大小', date: '候选版日期', checksum: 'SHA-256', history: '查看历史版本', release: 'GitHub 发行页', missing: '暂无可用的发行文件。', unsigned: '当前安装包未做 Windows 数字签名，下载后可用 SHA-256 核对完整性。', supportStatus: '正在显示此版本的平台支持情况。', unrecognized: '选择下方平台查看支持状态。', channel: '发布候选版', softwareDate: '候选版日期' },
  privacy: { overline: '隐私与安全', title: '你的对话，应该由你掌控。', description: '档案的查看、检索和本地导出在桌面端完成。oOo 官网用于介绍及下载软件。', points: [['本地读取', '仅在授权范围内连接本机档案。'], ['由你选择的联机功能', '在线媒体、公众号和已配置的 AI 服务会产生网络请求。'], ['官网所需信息', '官网只保存外观偏好，下载由站点或 GitHub 提供。'] ], policy: '阅读隐私政策', security: '查看安全说明' },
  logs: { overline: '更新日志', title: '每次更新，都有记录。', description: '查看版本的新增内容、修复与已知问题。', newest: '最新版本', expansion: '展开历史版本', dateUnknown: '日期待核实', now: '新增', better: '优化', fix: '修复', known: '已知问题', currentLink: '下载此版本', unavailable: '官网暂无该版本下载。', all: '完整更新日志' },
  releaseNotes: {
    '0.9.0-rc.25': { now: '独立官网、明暗启动界面与下载校验。', better: '升级 Electron 和归档、导出相关依赖。', fix: '附件保存兼容性、启动页异常处理和安装路径检查。', known: '安装包未数字签名。真实微信发送取决于客户端可提供的操作控件。', advisory: 'Excel 旧解压依赖有一项中危通告。' },
    '0.9.0-rc.24': { now: '设置中可显示或隐藏微信聊天发送入口。', better: '改进可自选位置的安装向导与图标清晰度。', fix: '聊天发送入口依照外观设置显示。', known: '微信后台发送取决于客户端所提供的控件。' },
    '0.9.0-rc.23': { better: '优先使用已核对输入框与发送按钮的无障碍操作。', fix: '修复部分微信窗口因焦点变化导致发送中断的问题。', known: '部分微信版本仅能检测到窗口。' },
    '0.9.0-rc.15': { now: 'AI 模拟可使用最早可读的本机私聊统计。', better: '置顶会话优先，列表按各组最后消息时间排序。', fix: '长文件名、窄窗口报错和导出期间的快照编辑得到修复。', known: '实测微信版本的后台发送控件不可核对。' },
    '0.9.0-rc.14': { now: '情感分析与具备双边气泡的 AI 模拟。', better: '改善根据对话给出的回复建议，以及模拟头像和主动续聊。', known: '旧版发行的兼容性细节见 GitHub 发行说明。' }
  },
  faq: { title: '常见问题', items: [
    ['oOo 是什么？', '一个基于 WeFlow 的第三方本地聊天档案查看器，提供检索、媒体回看、统计和导出。'],
    ['oOo 是微信官方软件吗？', 'oOo 是独立第三方软件，与腾讯及微信官方不存在隶属或授权关系。'],
    ['oOo 是否免费？', '当前 Windows x64 候选版可以免费下载，第三方 AI 服务可能依各自的规则计费。'],
    ['如何安装 oOo？', '下载 Windows x64 安装包，运行向导并选择安装目录。首次打开后按向导连接本地档案。'],
    ['支持哪些操作系统？', '当前提供 Windows x64 安装包。Windows ARM64、macOS 和 Linux 暂无此版本安装包。'],
    ['如何导入聊天记录？', '在首次启动向导或设置中，指定你拥有或已获授权的本地数据库目录与账号。具体步骤请见使用文档。'],
    ['软件是否会上传我的聊天数据？', '查看、搜索和本地导出使用本机数据。使用已配置的 AI 服务可能按授权发送选定内容。在线媒体补齐与公众号功能也会联网。'],
    ['如何验证安装包的完整性？', '在 PowerShell 中计算文件的 SHA-256，并与下载中心提供的完整校验值比较。'],
    ['遇到问题如何反馈？', '提供 oOo 版本、系统版本、复现步骤和脱敏错误提示。已配置反馈入口时，可以从页脚打开。']
  ] },
  docs: { title: '使用文档', intro: '从安装、连接到导出，按下面的步骤开始使用 oOo。', sections: [
    ['安装桌面版', '在下载中心保存 Windows x64 安装包。运行安装向导，选择目录与是否创建快捷方式。中文目录可用，路径过长时向导会提示调整。'],
    ['连接档案', '首次启动时跟随设置向导选择拥有或已获授权的本地微信数据目录与账号。确认连接通过后选择会话。数据库密钥仅在桌面软件中填写。'],
    ['查找与导出', '在聊天模块选定会话，通过搜索查找文字或按日期回看。在导出中心选择会话、范围和输出格式，保存到你选择的目录。'],
    ['核对 SHA-256', '打开 PowerShell，运行下面的命令，将输出的哈希与下载中心提供的数值逐字比较。'],
    ['反馈与兼容性', '报告问题时提交软件版本、系统版本、复现步骤和脱敏错误信息。聊天发送依赖微信客户端提供可操作的输入与发送控件。']
  ] },
  policy: { title: '隐私政策', intro: '这份说明涵盖 oOo 官网，以及下载后使用桌面版时与你数据有关的行为。', sections: [
    ['官网', '本站用于发布软件下载、文档和界面演示。主题偏好保存在当前浏览器中。本站不提供微信登录、凭证收集、聊天上传或自建访问统计。'],
    ['网站托管与外链', '网站托管方可能按其政策处理访问请求及服务器日志。点击 GitHub、第三方许可或安全通告链接后，相应服务适用各自的隐私条款。'],
    ['桌面档案', '桌面版读取你拥有或获得授权的本地档案。导出文件写到你选择的位置。请自行保护本地数据库、密钥和导出的副本。'],
    ['联机功能', '在线媒体补齐、公众号导出和你配置的 AI 服务需要网络。涉及 AI 的功能由各模块提示授权范围，发送给所配置服务的数据受服务提供方条款约束。'],
    ['安全说明', '可以用下载中心提供的 SHA-256 核对文件完整性。当前安装包未做 Windows 数字签名。发行说明记录已知依赖问题与测试边界。']
  ] },
  terms: { title: '使用条款', intro: '请在合法授权范围内安装、查看、导出或分享数据。', sections: [
    ['授权与责任', '仅处理你拥有或明确取得授权的聊天档案。在对外发送档案、导出件或 AI 结果前，关注数据中其他参与者的权益。'],
    ['第三方软件声明', 'oOo 是独立第三方软件，与腾讯及微信官方不存在隶属或授权关系。微信及相关名称和标识归其权利人所有。'],
    ['许可', '桌面应用基于 WeFlow，衍生部分依照随包提供的 CC BY-NC-SA 4.0 许可。第三方代码和组件各自适用其许可证。'],
    ['候选版', '候选版本用于试用和反馈。使用前请查看发行说明中的兼容性与已知问题，并妥善保存原始数据。']
  ] },
  footer: { description: '整理你拥有的聊天记录，回看值得留下的片段。', feedback: '问题反馈', privacy: '隐私政策', terms: '使用条款', independent: 'oOo 是独立第三方软件，与腾讯及微信官方不存在隶属或授权关系。请仅在合法授权范围内使用本软件。' },
  notFound: { title: '这个页面走丢了。', description: '你可以返回首页，或前往下载中心获取 oOo。', action: '返回首页' }
}

const en = {
  code: 'en',
  title: 'oOo · A desktop viewer for WeChat archives',
  description: 'Browse, search, organize, and revisit authorized WeChat chat archives on Windows x64.',
  tagline: 'Every conversation deserves to be remembered.',
  nav: { home: 'Home', features: 'Features', download: 'Download', changelog: 'Changelog', guide: 'Guide' },
  theme: { label: 'Appearance', system: 'System', light: 'Light', dark: 'Dark' },
  language: '简体中文',
  skip: 'Skip to content', menu: 'Open navigation', close: 'Close',
  hero: { category: 'A desktop viewer for WeChat archives', title: 'Conversations outlive the moment.', description: 'Find a clearer, more flexible way to browse, organize, and revisit your chat archives.', learn: 'Explore oOo', caption: 'App screenshot · synthetic data', screenshot: 'The real oOo conversation viewer in the Nocturne theme, with a contact list and synthetic messages.' },
  actions: { download: 'Download free', installer: 'Download for Windows x64', source: 'Download source', checksum: 'Download checksums', copy: 'Copy', copied: 'SHA-256 copied.', selectHash: 'The checksum is selected and ready to copy.', loading: 'Getting your download ready…', initiated: 'The file was handed to your browser. Check your downloads for progress.', remote: 'The GitHub download opened. Check your browser downloads.', private: 'GitHub hosts this release in a private repository. Sign in with an account that has access to download.', failed: 'This file is unavailable. Retry or open the release on GitHub.', offline: 'You’re offline. Reconnect to download from GitHub.' },
  featureSection: { overline: 'Features', title: 'Follow a conversation a little further.', description: 'Browse your messages, dates, media, and statistics in one desktop workspace.' },
  featureCards: [
    { id: 'chat', icon: 'message', title: 'Conversation viewer', description: 'Move between chats and revisit imported direct messages and group conversations.' },
    { id: 'search', icon: 'search', title: 'Full-text search', description: 'Find past messages by keyword and conversation, or go straight to a contact.' },
    { id: 'timeline', icon: 'calendar', title: 'Browse by date', description: 'Revisit a conversation by date and place a message in its original context.' },
    { id: 'media', icon: 'image', title: 'Media library', description: 'Browse archived images and videos, and see cached stickers in their conversations.' },
    { id: 'insight', icon: 'chart', title: 'Insights and year in review', description: 'Explore the rhythm of a conversation through message counts, frequency, and active hours.' },
    { id: 'export', icon: 'arrow-down', title: 'Export conversations', description: 'Save archives in formats including Markdown, HTML, JSON, TXT, and Excel.' },
    { id: 'privacy', icon: 'shield', title: 'Local archives', description: 'Browse a local database. Online tools explain how they use the network.' }
  ],
  preview: { overline: 'Interactive demo', title: 'One message leads to another memory.', description: 'Pick a chat, search for a word, or open the timeline and media library. All demo conversations are fictional.', tabs: { chat: 'Chat', timeline: 'Timeline', media: 'Media', insight: 'Insights' }, search: 'Search demo messages', contacts: 'Chats', detail: 'Conversation details', messages: 'Messages', active: 'Active dates', media: 'Images', empty: 'No demo messages match your search.', browse: 'Open image', label: 'Interactive oOo interface demo', sample: 'Fictional demo', photoCaption: 'Real oOo screenshot using synthetic data', more: 'See more app screenshots', report: 'Year in review · synthetic data', startup: 'Startup screen · light mode' },
  download: { overline: 'Download', title: 'Start on your desktop.', description: 'Download an available build, then connect an archive you are authorized to use.', platform: 'Choose a platform', recommended: 'Matches your device', windows: 'Windows x64', unsupported: 'Unavailable', requirements: 'Requirements', windowsRequirements: 'Windows 10 or 11 · 64-bit x86', file: 'File format', size: 'File size', date: 'Build date', checksum: 'SHA-256', history: 'View earlier versions', release: 'GitHub release', missing: 'A release file is not available here.', unsigned: 'This installer is unsigned. Verify the file against its SHA-256 checksum after downloading.', supportStatus: 'Showing platform availability for this release.', unrecognized: 'Select a platform below to check availability.', channel: 'Release candidate', softwareDate: 'Build date' },
  privacy: { overline: 'Privacy and security', title: 'Your conversations belong to you.', description: 'Viewing, searching, and local export run in the desktop app. This website presents and distributes oOo.', points: [['Local access', 'Connect to local archives you are authorized to use.'], ['Online when you choose', 'Media retrieval, public articles, and configured AI services use the network.'], ['Website data', 'The site saves your appearance preference. Files are served by the website or GitHub.']], policy: 'Privacy policy', security: 'Security notes' },
  logs: { overline: 'Changelog', title: 'A record of every update.', description: 'Explore new features, improvements, fixes, and known issues.', newest: 'Latest release', expansion: 'Show earlier versions', dateUnknown: 'Date unverified', now: 'New', better: 'Improved', fix: 'Fixed', known: 'Known issues', currentLink: 'Download this version', unavailable: 'This build has no website download.', all: 'Full changelog' },
  releaseNotes: {
    '0.9.0-rc.25': { now: 'Product website, themed startup screen, and file checksums.', better: 'Updated Electron, archive tools, and export dependencies.', fix: 'Attachment saving, startup screen failure recovery, and installation path validation.', known: 'The installer is unsigned. WeChat sending depends on the controls exposed by the desktop client.', advisory: 'A moderate advisory remains in a legacy Excel extraction dependency.' },
    '0.9.0-rc.24': { now: 'Appearance setting to show or hide WeChat sending in the chat viewer.', better: 'Improved installer, adjustable installation location, and sharper icons.', fix: 'The composer respects the appearance setting.', known: 'Background sending depends on the controls exposed by WeChat.' },
    '0.9.0-rc.23': { better: 'Verified input and send controls now take priority for accessibility actions.', fix: 'Fixed focus changes that interrupted sending in some WeChat windows.', known: 'Some WeChat builds expose only the window to oOo.' },
    '0.9.0-rc.15': { now: 'AI simulation uses statistics from the earliest readable local chats.', better: 'Pinned conversations appear first, with each group sorted by recent activity.', fix: 'Fixed long filenames, error layouts in narrow windows, and snapshot editing during exports.', known: 'The tested WeChat build had no verifiable background send control.' },
    '0.9.0-rc.14': { now: 'Relationship insights and AI simulations with a two-person chat layout.', better: 'Conversation-based reply suggestions, simulated avatars, and proactive follow-ups.', known: 'See the GitHub release notes for older compatibility details.' }
  },
  faq: { title: 'Frequently asked questions', items: [
    ['What is oOo?', 'A WeFlow-based desktop archive viewer for search, media, conversation statistics, and exports.'],
    ['Is oOo an official WeChat app?', 'oOo is independent third-party software. It is unaffiliated with and unauthorized by Tencent or WeChat.'],
    ['Is oOo free?', 'The current Windows x64 candidate is free to download. Third-party AI providers may charge for usage under their own terms.'],
    ['How do I install it?', 'Download the Windows x64 installer, run it, and choose an installation folder. Use the setup guide to connect an archive.'],
    ['Which operating systems are supported?', 'This release provides a Windows x64 installer. Windows ARM64, macOS, and Linux installers are currently unavailable.'],
    ['How do I import chat records?', 'In setup or Settings, select a WeChat database folder and account you own or are authorized to use. See the installation guide for details.'],
    ['Does oOo upload my chats?', 'Viewing, searching, and local exports use your computer. An AI feature may send the selected content to a configured provider after you authorize it. Online media and public article features also make network requests.'],
    ['How do I verify the installer?', 'Use PowerShell to compute the SHA-256 file hash and compare it with the full value shown in Download.'],
    ['How do I report an issue?', 'Include the app and OS versions, steps to reproduce, and a redacted error message. A feedback link appears in the footer when available.']
  ] },
  docs: { title: 'User guide', intro: 'Install oOo, connect an archive, and export a conversation.', sections: [
    ['Install the desktop app', 'Download the Windows x64 installer. Choose a folder and whether to create a shortcut. If the path is too long, setup asks you to pick a shorter one.'],
    ['Connect an archive', 'Follow the first-run guide to select a local WeChat database folder and account you are authorized to use. Enter any database keys in the desktop app.'],
    ['Find and export records', 'Choose a chat, search for a message, or browse by date. Open Export to select the conversations, time range, format, and output location.'],
    ['Verify SHA-256', 'Open PowerShell and run the following command. Compare the resulting hash with the value in the download card.'],
    ['Feedback and compatibility', 'Include the app and OS versions, steps to reproduce, and a redacted error message. WeChat sending depends on usable input and send controls in the desktop client.']
  ] },
  policy: { title: 'Privacy policy', intro: 'This notice describes the oOo website and how the desktop app interacts with your data.', sections: [
    ['Website', 'This site distributes the app, documentation, and demos. It stores your appearance selection in your browser. The website has no WeChat login, credential collection, chat upload, or site-run analytics.'],
    ['Hosting and links', 'The hosting provider may process requests and server logs under its policy. GitHub, license sites, and security advisory links follow their own privacy terms.'],
    ['Desktop archives', 'The app reads local archives you own or have permission to use. Exports are saved to the location you choose. Keep your databases, keys, and files secure.'],
    ['Online features', 'Online media retrieval, public article export, and configured AI services use the network. AI tools describe the scope of consent. Data sent to a selected service is subject to its terms.'],
    ['Security', 'Check the SHA-256 value in Downloads to verify the file. The current Windows installer is unsigned. The changelog describes known dependency issues and release limitations.']
  ] },
  terms: { title: 'Terms of use', intro: 'Use oOo to install, view, export, and share data within the scope of your authorization.', sections: [
    ['Permission', 'Process archives you own or have permission to use. Consider the rights of other participants before sharing archives, exports, or AI results.'],
    ['Third-party app', 'oOo is independent third-party software, unaffiliated with and unauthorized by Tencent or WeChat. Their trademarks belong to their respective owners.'],
    ['Licenses', 'The desktop app derives from WeFlow under the supplied CC BY-NC-SA 4.0 license. Third-party components retain their own licenses.'],
    ['Release candidates', 'Candidate builds are available for trial and feedback. Review compatibility and known issues in the changelog and keep your source data backed up.']
  ] },
  footer: { description: 'Organize the conversations you own and revisit the moments you kept.', feedback: 'Feedback', privacy: 'Privacy', terms: 'Terms', independent: 'oOo is independent third-party software, unaffiliated with and unauthorized by Tencent or WeChat. Use it only with data you are authorized to access.' },
  notFound: { title: 'This page is out of reach.', description: 'Head back home or open Downloads to get oOo.', action: 'Back to home' }
}

export const locales = { zh, en }

export const platforms = [
  { id: 'windows-x64', label: 'Windows x64', icon: 'windows' },
  { id: 'windows-arm64', label: 'Windows ARM64', icon: 'windows' },
  { id: 'macos-arm64', label: 'macOS Apple Silicon', icon: 'apple' },
  { id: 'macos-x64', label: 'macOS Intel', icon: 'apple' },
  { id: 'linux', label: 'Linux', icon: 'terminal' }
]
