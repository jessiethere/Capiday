// What's new: the update notes shown inside the app (a card on Home after an
// update, and the full list in Settings). Newest first. Add one entry for
// every published update (see AGENTS.md); these are interface texts in both
// languages, not user content.
export const UPDATES = [
  {
    version: "10.138",
    date: "2026-12-09",
    zh: {
      title: "工作室里的 1:1 页面也照新规则分页",
      items: [
        "「在工作室继续创作」：只有照片或视频的 1:1 页面，也和「收进手帐」一样分页，照片不缩小、字不变小、不会超出纸面。",
        "工作室「接到下一页」：第一页不会只留一行；接到下一页的部分太少时，会从前面挪一两句过去。",
      ],
    },
    en: {
      title: "1:1 pages in the Studio follow the new page-break rule too",
      items: [
        "Continue in the Studio: 1:1 pages with only a photo or a video are split like Save to journal — the photo and text keep their size, nothing runs off the paper.",
        "Studio Continue on next page: the first page never keeps a single line; when too little would move on, a sentence or two moves with it.",
      ],
    },
  },
  {
    version: "10.137",
    date: "2026-12-09",
    zh: {
      title: "1:1 页面分页再改进；备份失败的提示说清楚什么时候再试",
      items: [
        "1:1 的今日灵感和随手写：第一页不会只留一行或半行回答（包括只有照片、只有视频、几张照片加录音的页面），回答也不会压到日期上。",
        "备份没成功时，提示写清楚：自动备份大约一天一次，离上一份成功的备份满 20 小时后才会再试；想马上再试，点「现在备份」。",
      ],
    },
    en: {
      title: "Better page breaks on 1:1 pages; a failed backup says when it will try again",
      items: [
        "1:1 prompt and quick pages: the first page never keeps just one line or half a line of the answer (photo only, video only, several photos with a voice note too), and the answer never runs into the date.",
        "When a backup doesn't go through, the message says what really happens: automatic backup runs about once a day, 20 hours after the last one that went through; to try now, tap Back up now.",
      ],
    },
  },
  {
    version: "10.136",
    date: "2026-12-09",
    zh: {
      title: "恢复后照常备份；这一版不自动删除任何 iCloud 备份；1:1 页面分页更好读",
      items: [
        "恢复手帐以后，即使 App 一时确认不了，iCloud 自动备份也照常做，只是这些备份不会被整理掉。",
        "这一版的 iPhone App 不会自动删除 iCloud 里的任何备份，要删可以在「管理 iCloud 备份」里自己删。",
        "备份没成功时，提示会说清楚下次什么时候再试（开着自动备份时，下次打开或回到 App）。",
        "1:1 的今日灵感页：照片、录音和回答放不下一页时，照片不缩小、字不变小，整段回答移到下一页；不会只在第一页留一行。",
      ],
    },
    en: {
      title: "Backups keep going after a restore; this version deletes no iCloud backup by itself; easier-to-read 1:1 pages",
      items: [
        "After you restore a journal, automatic iCloud backups keep going even if the app can't confirm the change yet; those backups are simply never tidied away.",
        "This version of the iPhone app never deletes a backup in iCloud by itself; you can delete ones you don't need in Manage iCloud backups.",
        "When a backup doesn't go through, the message says when it will try again (with automatic backup on: the next time you open or return to the app).",
        "1:1 pages with a prompt: when the photo, voice note and answer don't fit on one page, the photo and text are not shrunk; the whole answer moves to the next page, never just one line left on the first.",
      ],
    },
  },
  {
    version: "10.135",
    date: "2026-12-09",
    zh: {
      title: "iCloud 备份更稳：缺照片的备份不会挤掉完整备份；上传失败会说明",
      items: [
        "如果这台 iPhone 上缺了一些照片、视频或声音，这次的自动备份照样保存，但不会被当成「最新的完整备份」，也不会因为它让之前完整的备份被整理掉。",
        "恢复手帐以后，即使中途 App 被关掉，之前的备份也不会再被自动整理。",
        "备份没能上传到 iCloud（常见是 iCloud 空间不够）时，设置里会说明，并显示 iCloud 里最近一份已上传备份的时间；iPhone 本身存储空间不够时也会直接这样说。",
        "「最新完整备份」指的是已经上传到 iCloud 的最新一份；删除它要确认两次。",
      ],
    },
    en: {
      title: "Steadier iCloud backups: a backup with missing photos never pushes complete ones out; upload problems are explained",
      items: [
        "If some photos, videos or sounds are missing on this iPhone, the automatic backup is still saved, but it never counts as the newest complete backup and never causes earlier complete backups to be tidied away.",
        "After you restore a journal, earlier backups are no longer tidied automatically, even if the app was closed part-way.",
        "When a backup could not be uploaded to iCloud (often because iCloud is full), Settings says so and shows when the newest uploaded backup in iCloud was made; when the iPhone itself is out of storage, it says that instead.",
        "\"Newest complete backup\" now means the newest one already uploaded to iCloud; deleting it asks twice.",
      ],
    },
  },
  {
    version: "10.134",
    date: "2026-12-09",
    zh: {
      title: "iCloud 备份只整理这台 iPhone 自己的自动备份；删除最新完整备份要确认两次",
      items: [
        "iPhone App 会重新整理 iCloud 里的自动备份，但只整理这台 iPhone 自己做的，保留最新 3 份和最近 6 个月每月最新 1 份。别的设备做的、以前安装时做的、恢复手帐之前做的和你手动保存的备份，都不会被自动删除。",
        "在「管理 iCloud 备份」里删除标着「最新完整备份」的那一份时，会再问一次，并说明删除后的风险。",
        "iCloud 空间不够时，会说明这次备份没有成功、没有删除任何旧备份，并显示最近一次已验证备份的时间。",
      ],
    },
    en: {
      title: "iCloud backups: only this iPhone's own automatic backups are tidied; deleting the newest complete backup asks twice",
      items: [
        "The iPhone app tidies automatic backups in iCloud again, but only the ones this iPhone made: it keeps the 3 newest and the newest of each of the last 6 months. Backups from other devices, from an earlier install, from before a restore, or saved by hand are never deleted automatically.",
        "In Manage iCloud backups, deleting the one marked newest complete backup asks a second time and says what you could lose.",
        "When iCloud is full, the app says this backup did not go through, that no older backup was deleted, and when the last verified backup was made.",
      ],
    },
  },
  {
    version: "10.133",
    date: "2026-12-09",
    zh: {
      title: "工作室「接到下一页」不再在词中间分开；最后一页不再只剩几个字",
      items: [
        "在工作室里点「接到下一页」时，没有标点的长句会在词和词之间分开，不再出现「吃 / 了一碗」这样的拆法。",
        "回答分成几页时，最后一页不再只剩「明天。」这样几个字：前一页会匀几句（没有标点时匀几个词）过来。",
        "更正 V10.131 的说明：1:1 页面配照片和录音时，三行的回答仍会分到下一页（页面放不下），现在在逗号或句号处分开。",
      ],
    },
    en: {
      title: "Continue on next page no longer splits Chinese words; no last page with only a few characters",
      items: [
        "Continue on next page in the Studio now splits a long Chinese sentence with no punctuation between words, never inside one.",
        "When an answer runs over several pages, the last page no longer holds only a word or two: the page before passes some sentences (or, with no punctuation, some words) on to it.",
        "Correction to V10.131: on 1:1 pages with a photo and a voice note, a three-line answer still goes on to the next page (it does not fit); it is now split at a comma or full stop.",
      ],
    },
  },
  {
    version: "10.132",
    date: "2026-12-08",
    zh: {
      title: "备份和导入的提示更准确",
      items: [
        "设置里不再说「完整备份的媒体上限 100 MB」：照片和视频都会完整备份，超过 100 MB 时存成 .capiday 文件。",
        "在工作室里导入超过 50 MB 的视频，会直接告诉你上限，不再出现看不懂的错误代码和点了也没用的「重试」。",
        "「撤销上次恢复」在小屏幕上不再挤成一列；恢复前的对比表里，媒体大小带上了单位。",
      ],
    },
    en: {
      title: "Clearer backup and import messages",
      items: [
        "Settings no longer says full backups hold up to 100 MB of media: all photos and videos are backed up in full, as a .capiday file when they come to more than 100 MB.",
        "Importing a video over 50 MB in the Studio now tells you the limit right away, instead of showing an error code and a Retry that couldn't work.",
        "Undo the last restore no longer squeezes into a narrow column on small screens, and the restore comparison shows media sizes with their unit.",
      ],
    },
  },
  {
    version: "10.131",
    date: "2026-12-08",
    zh: {
      title: "短回答和照片留在同一页；中文不再在词中间分页",
      items: [
        "今日灵感、随手写配照片和录音时，4:5 和 9:16 页面上两三行的回答、1:1 页面上两行的回答会完整留在同一页：照片会小一点，字也会小一级，不再把一句话拆到下一页。",
        "回答太长、必须接到下一页时，中文会在逗号、顿号、分号或句号处分开，不会再出现「黄 / 了」这样把一个词拆开的情况，下一页也不会以标点开头。",
      ],
    },
    en: {
      title: "Short answers stay on the page with their photo; Chinese is no longer split mid-word",
      items: [
        "On Daily Reflection and Just write pages with a photo and a voice note, an answer of two or three lines on 4:5 and 9:16 pages, or two lines on 1:1 pages, stays whole on its page: the photo gets a little smaller and the text one size smaller, instead of a sentence going on to the next page.",
        "When an answer is too long and must continue on the next page, Chinese text is now split at a comma, enumeration comma, semicolon or full stop, never inside a word, and the next page never starts with punctuation.",
      ],
    },
  },
  {
    version: "10.130",
    date: "2026-12-08",
    zh: {
      title: "大视频也能完整备份和恢复；iCloud 备份不再自动删除",
      items: [
        "多日导入里 50 MB 以上（最大 200 MB）的视频，现在能完整备份，也能在新手机或重装后完整恢复，每个字节都会核对。以前这样的备份会被拒绝恢复。",
        "备份要先通过和恢复时一样的检查才算成功；检查不过会直接告诉你，不会留下一份恢复不了的备份。",
        "iCloud 自动备份不再自动删除旧备份，换了新手机也不会把旧手机的备份挤掉。新的自动备份文件名以 Capiday-Backup-Auto 开头。",
        "设置里新增「管理 iCloud 备份」：可以看到每份备份的日期、大小和内容，自己决定删除哪一份（会先确认）。",
        "新装开铺手帐时，如果 iCloud 里已经有备份，会问你要恢复、暂时跳过，还是开始新的手帐；已有的备份不会被自动删除。",
      ],
    },
    en: {
      title: "Large videos back up and restore whole; iCloud backups are no longer deleted automatically",
      items: [
        "Videos over 50 MB (up to 200 MB) from Multi-day Import now back up completely and restore completely on a new phone or after reinstalling, checked byte for byte. Such backups used to be refused on restore.",
        "A backup only counts as done once it passes the same check a restore uses; if it doesn't, you're told right away instead of being left with a backup that can't be restored.",
        "iCloud automatic backups no longer delete older backups, so a new phone can't push out your old phone's backups. New automatic backups are named Capiday-Backup-Auto-….",
        "New in Settings: Manage iCloud backups shows each backup's date, size and contents, and lets you choose which to delete (you confirm first).",
        "When you install Capiday fresh and iCloud already has backups, it asks whether to restore, skip for now, or start a new journal; existing backups are never deleted automatically.",
      ],
    },
  },
  {
    version: "10.129",
    date: "2026-12-08",
    zh: {
      title: "短回答不再被拆到两页",
      items: [
        "今日灵感 / 随手写的回答只有两三行、又带照片和录音时，整段留在同一页（照片会小一点），不会再把最后几个字或一句话单独放到下一页。",
        "点「在工作室继续创作」时，放不下的字会和「收进手帐」一样接到下一页，录音卡不会再压到日期上。",
      ],
    },
    en: {
      title: "Short answers stay on one page",
      items: [
        "A prompt answer or quick note of two or three lines with a photo and a voice note stays whole on its page (the photo a little smaller), instead of leaving the last few words or one sentence on a page of their own.",
        "Continue in Studio now carries words that don't fit on to the next page, just like Save to Journal, so the voice card no longer covers the date.",
      ],
    },
  },
  {
    version: "10.128",
    date: "2026-12-08",
    zh: {
      title: "分页更聪明，空格和缩进都保留",
      items: [
        "文字接到下一页时（自动分页或点「接到下一页」），你打的缩进、空格、空行一个都不会少，新的一页也从缩进开始。",
        "今日灵感 / 随手写放不下时，照片优先保持够大，多出来的字接到下一页，两页的字数更平均，不会只剩最后一句。",
        "以前版本做的快速记录页，整本改成 9:16 时整页等比放进去，字号、时间、贴纸都保留；可以撤销，改回原比例完全还原。",
        "纯语音页在 4:5 和方形页上的播放器更大；导出的图片里录音卡用麦克风图标，不再像能点的播放键。",
        "「背景与纸张」在小屏幕和英文界面下不会再超出屏幕。",
        "首页卡片里，随手写和今日灵感的文字按原来的换行显示，最多 5 行。",
        "导出这一页时如果上一个文件还在做，会提示稍等；导出失败可以直接再试。",
        "从相册导入做新手帐时，先在预览里看一遍、改书名，点「创建这本手帐」才真正建好；中途离开会存成草稿，下次在「多日导入」里继续或删除。草稿只存在这台手机上，不在备份里。",
        "深色纸张（如墨夜蓝）上的深色文字会自动变浅，导出的图片也一样。",
        "「背景与纸张」打开时停在这一页正在用的那一类；整本书 PDF 完成的提示写对页数。",
      ],
    },
    en: {
      title: "Smarter page breaks that keep your spaces",
      items: [
        "When words carry on to the next page (on their own or with Continue on next page), every indent, space and blank line you typed is kept, and the new page starts with its indent.",
        "When a prompt answer or quick note doesn't fit, the photo stays large and the extra words go on to the next page, shared more evenly, never just the last sentence.",
        "Quick pages made in earlier versions keep their look when a journal changes to 9:16: the whole page is scaled in, with its size, time line and stickers. Undo or the old shape gives it back exactly.",
        "On 4:5 and square voice-only pages the player is larger; in exported pictures the voice card shows a microphone, not a play button.",
        "Background & paper no longer runs past the screen on small phones or in English.",
        "On Home, quick notes and prompt answers keep their line breaks, up to 5 lines.",
        "Exporting a page while the last file is still being made now says so, and a failed export can simply be tried again.",
        "A new journal from imported photos is made only when you tap Create This Journal after looking over the preview and its title; leave midway and it is kept as a draft to continue or delete in Multi-day Import. The draft stays on this phone and is not in backups.",
        "Dark words on dark papers (such as Ink blue) turn light, in exported pictures too.",
        "Background & paper opens on the group the page uses now; the whole-book PDF message counts its pages correctly.",
      ],
    },
  },
  {
    version: "10.127",
    date: "2026-12-08",
    zh: {
      title: "首页更清楚，背景分好了类",
      items: [
        "首页「今天的故事」只放今天的一张卡，按这一页的内容显示（文字、照片、声音、视频、今日灵感），旁边「查看全部」看当天所有页面。",
        "卡片下面四个快捷方式：写一句、录一段、拍一张、更多；手绘、视频、补记昨天都在「更多」里。",
        "「背景与纸张」分成原创纸品、基础纸张、纯色、渐变、图片五类，打开时停在这一页现在用的那一类；新增 6 个纯色。",
        "所有页面上的录音都是一条跟着播放走的进度条；纯语音页的播放器更大；播放器不再压到日期。",
        "导出的图片不会把英文单词拆开，「，」也不会出现在一行开头。",
        "选「不显示」品牌标识时，文件名用手帐名或日期；整本书 PDF 的页数包含封面；阅读器里「整本书做成 PDF」会直接选好 PDF。",
        "导入到已有手帐前，可以逐页补一句，或者让某一页这次不导入。",
      ],
    },
    en: {
      title: "A clearer Home, and backgrounds in groups",
      items: [
        "Today's Story on Home is one card for today, drawn for what the page holds (words, photos, voice, video, a prompt), with View all beside it for every page of the day.",
        "Four quick ways under it: Write, Record, Photo and More; drawing, video and yesterday are in More.",
        "Background & paper is grouped into Originals, Paper, Solid Colors, Gradients and Images, opening on the group of the page's current background; six new solid colors.",
        "Every voice note shows one bar that follows playback; the player on voice-only pages is larger and no longer sits on the date.",
        "Exported pictures never split an English word, and a comma never starts a line.",
        "With the share mark off, files are named after the journal or the date; a whole-book PDF counts its cover; “The whole book as a PDF” in the reader opens with PDF chosen.",
        "Before importing into an existing journal, you can add a line to each page or leave a page out.",
      ],
    },
  },
  {
    version: "10.126",
    date: "2026-12-08",
    zh: {
      title: "开铺原创纸品：12 张免费的原创纸",
      items: [
        "「背景与纸张」最前面多了「原创纸品」：品牌经典、Captain 陪伴、四季小记三组，共 12 张，全部免费。",
        "点一下缩略图就能看到这页换上的样子，选中的那张有勾；点「应用」才会换。",
        "App 自动排的页面会避开 Captain、印章和角落的花草，日期也一起挪到空白处；字放不下时，页面会提示「接到下一页」。",
        "你自己摆过的页面换纸时一样都不会动；有内容压到图案时会告诉你。",
        "导出的图片、PDF 和阅读里看到的是同一张纸；分享时的品牌标识会避开纸上的图案。",
        "原来的纸和背景、以前的手帐都和之前一模一样；备份恢复后纸也还在。",
      ],
    },
    en: {
      title: "Capiday Originals: 12 original papers, free",
      items: [
        "Background & paper now starts with Capiday Originals: Signature, Captain's Company and Little Seasons, 12 papers in all, all free.",
        "Tap a thumbnail to see the page on it at once; the chosen one has a check. Apply changes the page.",
        "Pages the app laid out stay clear of Captain, the stamps and the corner art, and the date moves into the clear space too. If the words no longer fit, the page offers “Next page”.",
        "A page you arranged yourself never moves when you change its paper; you're told if something is over the art.",
        "Exported pictures and PDFs show the same paper as the reader, and the share mark stays clear of the paper's art.",
        "Older papers, backgrounds and journals look exactly as before, and a backup keeps the paper.",
      ],
    },
  },
  {
    version: "10.125",
    date: "2026-12-08",
    zh: {
      title: "分享和导出时可以选品牌标识",
      items: [
        "分享和导出时可以选「品牌标识」：仅 Logo（默认）、Logo + Capiday、Logo + 开铺手帐，或者不显示。都免费，会记住你上次的选择；选了不显示，下次也不会自己打开。",
        "标识很小，只放在图片底部的空白处，不会盖住你的字、照片、视频、录音播放器和日期；空白处放不下字时只放 Logo，什么都放不下时就不加，并告诉你。",
        "选的时候可以看到预览，导出的就是预览里的这张图。",
        "整本书 PDF 只在最后一页加标识，回忆影片只在片尾加，不会每一页都加，也不会多一页空白。",
        "标识只加在导出的图片上，手帐本身、照片、视频和录音都不会改；分享到 Story 选不显示时，也不再写「made with Capiday」。",
      ],
    },
    en: {
      title: "Choose a brand mark when you share or export",
      items: [
        "When you share or export, choose a brand mark: Logo only (the default), Logo + Capiday, Logo + 开铺手帐, or None. All are free; your last choice is remembered, and None stays None.",
        "The mark is small and sits in an empty spot at the bottom of the picture, never over your words, photos, videos, voice players or date. If the words don't fit, only the logo is added; if nothing fits, no mark is added, and you're told.",
        "A preview shows the choice; the exported picture is exactly the preview.",
        "A whole-journal PDF carries the mark on its last page only, and a film on its closing card only: not on every page, and no blank page is added.",
        "The mark is only on the exported picture; your journal, photos, videos and recordings are never changed. With None, Share to Story no longer adds “made with Capiday” either.",
      ],
    },
  },
  {
    version: "10.124",
    date: "2026-12-08",
    zh: {
      title: "随手写、录一段音自动排版；今日灵感可以换版式",
      items: [
        "随手写按字数自动排：字少的放大居中，中等的整块居中、左对齐，字多的用正常阅读字号，放不下自动接到下一页；你写的字、标点和换行原样保留。日期在页面最下面，可以隐藏。",
        "只录了一段音的页面，播放器就是这一页的主角，按页面比例放大；有播放/暂停、可以拖动的进度条和时间，按钮都够大好点。进度条是普通进度条，不画假的声波。",
        "同一时间只播放一段声音；翻页、离开阅读、切到别的 App 都会停下。",
        "写一句和今日灵感里可以加一段视频，放进手帐时和文字一起排好。视频总是完整显示，不会被裁掉或拉变形（只有你自己选的圆形、拱形、心形会裁）。",
        "今日灵感页的排版里可以选「均衡」「照片为主」「文字为主」，问题一直在最上面，日期在最下面。",
        "整本书改页面比例时，三个选择会先告诉你各自的结果：「自动优化排版」放不下的字接到后面几页，不再缩小到看不清；你自己加的文字不会被压到照片上。应用后可以撤销这一次。",
        "接到下一页的几页不再多出时间行或首页没有的贴纸。",
        "创建新手帐时，没有拍摄日期的照片和视频会先问你放在哪一天。",
        "今日灵感的回答一页放不下时，先试着整段放在这一页；真的要接到下一页，每一页都是同样的阅读字号、左对齐，不会一半大一半小。",
        "有文字或照片的页上，录音也用同一个播放器（进度条和时间），不再画假的声波、不重复日期；在阅读里拖动进度条不会翻页。",
      ],
    },
    en: {
      title: "Quick notes and voice notes lay themselves out; Daily Reflection layouts",
      items: [
        "A quick note is laid out by length: a few words large and centred, more words as a centred block aligned left, and long writing at a normal reading size, continuing on the next page. Your words, punctuation and line breaks are kept exactly. The date sits at the bottom and can be hidden.",
        "On a page that's only a voice note, the player is the page's subject, larger on taller pages, with play/pause, a bar you can drag, and the time; every control is easy to tap. The bar is a plain progress bar, not a drawn waveform.",
        "Only one sound plays at a time; turning the page, leaving the reader or switching to another app stops it.",
        "Quick notes and Daily Reflection can include a video, laid out with your words. Videos are always shown whole, never cropped or stretched (only a circle, arch or heart you choose crops them).",
        "Daily Reflection pages offer Balanced, Photos first and Words first layouts; the question stays at the top and the date at the bottom.",
        "When changing a whole journal's page shape, each of the three choices says what it will do first. Auto-optimise moves words that don't fit onto the pages after instead of shrinking them; your own text boxes are never pushed onto a photo. You can undo the change.",
        "Pages that continue your words no longer get an extra time line or stickers the first page doesn't have.",
        "When creating a new journal, photos and videos without a capture date are asked about first.",
        "A Daily Reflection answer first tries to fit on its own page; when it must go on, every part is at the same reading size, aligned left, never half large and half small.",
        "Voice notes on pages with words or photos use the same player (a progress bar and the time): no drawn waveform, no repeated date. Dragging the bar in the reader no longer turns the page.",
      ],
    },
  },
  {
    version: "10.123",
    date: "2026-12-08",
    zh: {
      title: "多日导入：一次记录好多天的生活",
      items: [
        "首页的回忆书卡片改成「多日导入」：一次选择多天的照片和视频，自动按拍摄日期分组、排版，加入已有手帐或生成一本新的回忆书。点「开始导入」先问「导入到哪里？」——「创建新手帐」或「导入已有手帐」，选好以后才选照片和视频。原来的大段介绍和三步说明去掉了；还没做完的导入可以在这里「继续上次未完成的导入」。",
        "手帐自己的页面多了「多日导入」，直接导入到这本手帐，不用再选。",
        "导入已有手帐前先预览：写明导入到哪本手帐、日期范围和预计新增几页；点「确认导入」以后才放进去，之前这本手帐一页都不会变。可以「换一本」。",
        "没有拍摄日期的照片和视频单独放在一组，不会自动放到今天：可以放在和前后照片同一天、自己选日期，或者这次不导入；选好以前不能确认导入。",
        "已经在这本手帐里的照片和视频（文件名和拍摄时间都一样）会提醒你，默认跳过，也可以「仍然导入」。跳过的和这次不导入的，不会留在设备上。",
      ],
    },
    en: {
      title: "Multi-day Import: many days at once",
      items: [
        "The memory book card on Home is now Multi-day Import: choose photos and videos from many days at once — they're grouped by the day they were taken and laid out, then added to a journal you have or made into a new memory book. Start Import first asks where they should go — Create a New Journal or Import into an Existing Journal — before any photo is chosen. The long introduction and the three steps are gone; an unfinished import can be continued from here.",
        "A journal's own page has Multi-day Import too: it imports straight into that journal, no question.",
        "Before importing into a journal you see where they go, the dates and how many new pages; nothing goes in until Confirm Import, and the journal doesn't change before that. You can Change the journal.",
        "Photos and videos with no capture date wait in a group of their own and are never put on today: place them with the photos around them, choose a date, or leave them out — Confirm Import waits for that choice.",
        "Photos and videos already in the journal (same file name and capture time) are pointed out and skipped by default, or you can Import anyway. Whatever is skipped or left out doesn't stay on the device.",
      ],
    },
  },
  {
    version: "10.122",
    date: "2026-12-07",
    zh: {
      title: "改页面比例时按手机上的实际字号提醒；接到下一页更省页",
      items: [
        "手帐里还没有你自己的内容时，点「立即备份到 iCloud」不会再存一份空备份，会告诉你原来的 iCloud 备份都还在。",
        "改整本书的页面比例时，按字在手机上实际显示的大小判断：16 pt 以上直接改；12–16 pt 提示字会小一点；10–12 pt 提醒读起来会吃力一些（照改）；不到 10 pt 明确警告，先保持原排版，可以选「保持原排版」「自动优化排版」或「手动调整」；字会超出纸面或小到看不见时强提醒，不会直接缩放。你手动调过的页，不经你选择不会被改。",
        "把字放大（A+）以后再点「接到下一页」，每一页都会排满再接到下一页，不再生出好几张大半空白的页；第 1 页的字也不会压到日期上。",
        "「接到下一页」之后点撤销，会回到原来那一页，而不是封面；在别的页点「完成」时，如果还有一页的字超出纸面，也会先问你要不要接到下一页。",
        "英文界面：「超出纸面」的提示条不再被截断；第 1 页的英文正文从日期下面开始，不再空出一大块。",
        "新回答的今日灵感页换了样子：问题居中、字小一点颜色淡一点，下面一条细线，回答是这一页的主角——短回答字大、长回答字号适中行距宽松，用系统黑体；9:16 页面不再挤在上面。页底默认印上这一天的日期（跟着界面语言），在这一页的「日期」里可以隐藏。以前答过的页保持原样。",
        "今日灵感页带照片、视频或语音时也换成新样子：照片和视频按各自的比例排在问题下面（不裁切、不压扁，几张会排成整齐的一行或两行），回答和语音在下面；字太多时先让照片小一点再接到下一页，英文不会从单词中间断开。视频可以在编辑页加入后在「排版」里选「自动」（9:16）或切换一次日期显示来重新排。窄的视频，播放和全屏按钮不再叠在一起；很小的视频只留一个圆按钮，点一下就全屏播放。全屏按钮恢复成圆形。",
        "回忆工坊可以「把回忆加进已有的手帐」：先选一本手帐，再选照片和视频，看过新页确认以后才加进去；确认前这本手帐一页都不会变，点「不要了」或中途关掉 App，导入的照片和视频会清掉。按日期排的手帐，新页放在各自的日期；自己排过顺序的手帐，新页放在最后。",
        "改整本书比例时，长回答（接成好几页的今日灵感、写一句）放不进新比例就不再被截掉，也不会压住页底的日期：字会太小的页先保持原排版并提醒你；回答的字也算进字号提醒；在编辑页拖动过回答的页算作「自己排过」，改比例不会把它重新排掉。把回忆加进已有手帐时，如果刚导入的照片在另一个窗口被清理了，不会加进去半截，会提醒你重新选。",
      ],
    },
    en: {
      title: "Changing a page shape now warns by the size words really show at; Continue on next page uses fewer pages",
      items: [
        "With nothing of your own in the journal yet, Back up to iCloud now no longer saves an empty backup — it tells you the backups already in iCloud are all kept.",
        "Changing a journal's page shape now judges words by the size they really show at on the phone: 16 pt and up changes as it is; 12–16 pt says the words get a little smaller; 10–12 pt says they will be harder work (still changed); under 10 pt is a clear warning and the page keeps its layout for now — Keep layout, Lay out anew or Adjust by hand; words that would leave the paper or become too small to see get a strong warning and are never just scaled. Pages you adjusted yourself are never changed without your choice.",
        "After making words bigger (A+), Continue on next page fills each page before going on — no more several mostly empty pages — and page 1's words no longer sit on the date.",
        "Undo right after Continue on next page goes back to that page, not the cover; and Done on another page asks first when a page's words still run past the paper.",
        "In English, the note about words past the paper is no longer cut off, and page 1's words start right under the date instead of far below it.",
        "New Daily Reflection pages have a new look: the question centred, a little smaller and softer, a thin line under it, and your answer as the page's subject — short answers large, long ones at a comfortable size with roomy line spacing, in the system sans-serif; 9:16 pages no longer crowd at the top. The day is printed at the bottom by default (in the app's language) and can be hidden in that page's Date. Pages answered before stay as they were.",
        "Daily Reflection pages with photos, a video or a voice note get the new look too: pictures under the question, each in its own shape (never cropped or squashed; several sit in one or two neat rows), the answer and voice note under them. When the words run long the pictures get a little smaller first, then the words go on to the next page — English is never split inside a word. A video added in the editor is laid out with Layout → Automatic (9:16) or by turning the page's date off and on. On a narrow video the play and full-screen buttons no longer sit on top of each other; a very small video shows one round button that plays it full screen. The full-screen button is round again.",
        "Memory Studio can now Add memories to a journal you have: choose the journal, then the photos and videos, look at the new pages and confirm — nothing in the journal changes before that; Don't add them (or closing the app) removes what was just imported. In a journal by date each page goes to its own date; in a journal in your own order they go at the end.",
        "Changing a journal's page shape no longer cuts a long answer (a Daily Reflection or Jot that runs over several pages) or lays it over the date at the foot: a page whose words would get too small keeps its layout and you are told; the answer's own words now count for the size warnings; and a page where you dragged the answer in the editor counts as arranged by you, so a new shape won't lay it out again. Adding memories to a journal: if the photos just imported were tidied away in another window, nothing half-done is added — you're asked to choose them again.",
      ],
    },
  },
  {
    version: "10.121",
    date: "2026-12-07",
    zh: {
      title: "「每日一问」改名「今日灵感」：答完还在，想写几题都可以",
      items: [
        "「每日一问」现在叫「今日灵感」。它是帮你想起要写什么的小入口，不是每天要完成的任务。",
        "回答以后，首页的今日灵感不会消失：换成下一个问题，可以「再答一题」或「换一题」，次数不限；每次回答都是单独的一页，不会覆盖之前的回答，也不会自动打开下一题。",
        "回答时照样先问放进哪本手帐。",
        "首页标题从「今天已经记下来了」改为「今天留下了 N 个小瞬间」——今天还可以接着记。",
        "「自己写」里推荐的问题旁边也有「换一题」，不会一直是同一题。",
        "今日灵感的回答页按内容排版：问题留在页顶当小字，短回答放大、居中在页面中间，录音卡紧跟在回答下面，只有录音时放在中间；长回答和带照片的页照旧。只在生成那一刻排，以前的页和你手动调过的页不会被重新排。",
      ],
    },
    en: {
      title: "Daily prompt is now Daily Reflection: it stays after you answer, and you can answer as many as you like",
      items: [
        "The daily prompt is now called Daily Reflection — a small way into writing, not a task to finish each day.",
        "After you answer, Daily Reflection stays on Home with the next question: Answer another or Another one, as often as you like. Each answer is its own page, never overwriting an earlier one, and no editor opens by itself.",
        "You are still asked which journal the answer goes into.",
        "Home's heading now says how many little moments you kept today instead of \"You've already captured today\" — there is always room for more.",
        "In Write freely, the suggested question has Another one beside it too.",
        "A Daily Reflection answer page is laid out for what it holds: the question stays as the small line at the top, a short answer is larger and centred in the middle of the page, a voice note sits right under it (or in the middle on its own); long answers and pages with photos keep the usual layout. This happens only when the page is made — earlier pages and pages you adjusted are never re-arranged.",
      ],
    },
  },
  {
    version: "10.120",
    date: "2026-12-07",
    zh: {
      title: "待验收测试版：大的备份一段一段写进手机、写完先检查，书页按钮不再被挡",
      items: [
        "在 iPhone App 里，照片、视频和声音加起来超过 32 MB 时，备份文件一段一段直接写进手机，不再整份放在内存里，几 GB 的手帐也能备份；写完会从头到尾检查一遍（每个文件都核对），通过了才算备份。",
        "备份时可以随时「停止备份」。停止、空间不够、写入出错或检查没通过时，写到一半的文件会被删掉，不会被当成备份；你的手帐没有任何改动，之前存好的备份也不会被删。",
        "从 iCloud 里的自动备份恢复时，也是一段一段读，不再把整份备份读进内存。",
        "刚装好、还什么都没写的 App 不再自动往 iCloud 存一份空的备份（以前它会排在恢复列表最前面，还占掉一个保留位置）；备份中途关掉 App，下次打开时设置里不会一直显示「正在备份」。",
        "整本书改比例：字变小但仍然清楚（比如 30 号标题变成大约 17 号）时只说明会变小，不再当成警告；小到看不清时才明确提示。",
        "小屏 iPhone（如 SE）的书页上，「继续翻阅」不再被「记录新的一页 / 分享」那一行挡住；首页每日一问的两个按钮和 Captain 卡片上的按钮更容易点中。",
        "一大段字（几百字以上）在工作室里点「接到下一页」，现在一次接好，每页都在纸内；以前会说「已经放得下」却什么都没变。在很长的文字框里打完字后，页面也不会再错位。",
        "这是待验收的测试版本，不是稳定版；请先备份，再从 TestFlight 更新（不要删除旧 App）。",
      ],
    },
    en: {
      title: "Build for checking: large backups are written to the phone piece by piece and checked, and a book page's buttons no longer hide each other",
      items: [
        "In the iPhone App, when photos, videos and sounds add up to more than 32 MB, the backup file is written to the phone piece by piece instead of being held in memory whole, so journals of several GB can be backed up; when it is written, the whole file is checked (every file in it) and only then counts as a backup.",
        "You can stop a backup at any time. If it is stopped, space runs out, writing fails or the check doesn't pass, the half-written file is deleted and never counted as a backup; nothing in your journal changes, and backups you already have are not deleted.",
        "Restoring from an automatic backup in iCloud also reads it piece by piece instead of reading the whole backup into memory.",
        "A freshly installed App with nothing written yet no longer saves an empty automatic backup to iCloud (it used to top the restore list and take one of the kept places); if the App is closed during a backup, Settings no longer keeps saying it is backing up.",
        "Changing a whole book's page shape: words that get smaller but still read well (say a 30 pt title ending at about 17 pt) are just mentioned, not warned about; you're warned when they would be too small to read.",
        "On small iPhones (such as SE), a journal page's Continue reading is no longer covered by the New page / Share row; Home's daily prompt buttons and the Captain card's button are easier to hit.",
        "A long piece of words (several hundred characters) now goes on to the next pages in one tap of Continue on next page, every page inside the paper; before, it said the words already fit and nothing changed. After typing in a very long text box, the page no longer stays shifted.",
        "This is a build for checking, not a stable release: back up first, then update from TestFlight (don't delete the old App).",
      ],
    },
  },
  {
    version: "10.119",
    date: "2026-12-07",
    zh: {
      title: "待验收测试版：超过 4000 字先问你，改比例看最后的字有多大，按钮更好点",
      items: [
        "粘贴或打字会超过 4000 字时，先问你：只放进能放下的前面那部分，还是先不放。选「先不放」就什么都没放进去；已经写满时再打的字不会进来，并告诉你可以在新的一页接着写。",
        "整本书改比例时，按改完以后字实际有多大来判断：分两次改（比如 9:16 → 4:5 → 1:1）也会先提示；本来就很小的字（比如 10 号）缩到看不清前也会提示。改回原来的比例，页面完全回到原样。",
        "小屏 iPhone 上，存好、完成、返回、全屏阅读的翻页、工作室底部页条、打字栏、弹出面板的关闭 ×、整本书风格的应用 / 取消、书架上抽出的书的按钮更容易点中，不再挤在一起或被挡住。",
        "很长的字接到下一页时，最后一页的字也会重新排好，不再超出纸面。",
        "还没做完的回忆书不再算进首页的「今天」、集章卡、日历的记录日和每周回顾；做完以后照常算。",
        "用输入法（比如拼音）打到写满 4000 字时，没放进去的字也会告诉你，不会悄悄不见；书里一天有好几页时，小图里的照片看到才加载，更省内存。",
        "回答每日一问后点「更多编辑」，如果还没选手帐，会先问你放进哪本，不再自动放进最近编辑过的那本。",
        "如果 App 在几分钟里连着停了好几次，不再一直自动重开，而是告诉你东西都还在，可以「重新打开」或「简单模式打开」（先不读照片，更省内存）。什么都不会被清掉。",
        "这是待验收的测试版本，不是稳定版；请先备份，再从 TestFlight 更新（不要删除旧 App）。",
      ],
    },
    en: {
      title: "Build for checking: past 4,000 characters you're asked first, page shapes judged by the final text size, easier buttons",
      items: [
        "Pasting or typing that would go past 4,000 characters asks you first: put in just the part that fits, or nothing for now. Choose nothing and nothing goes in; once the text is full, more typing doesn't go in and you're told you can go on on a new page.",
        "Changing a whole book's page shape is judged by how big the words end up: changing in two steps (say 9:16 → 4:5 → 1:1) is pointed out too, and so are small words (say 10 pt) that would get too small to read. Changing back gives the page back exactly.",
        "On small iPhones, Save, Done, Back, the full-screen reader's page turns, the Studio's page strip, the typing bar, the close × on panels, Book Style's Apply / Cancel and the buttons of a book pulled off the shelf are easier to hit and no longer crowd or hide each other.",
        "When long text goes on to the next pages, the last page is laid out again too, so its words stay on the paper.",
        "An unfinished memory book no longer counts toward Home's today, the stamp card, the calendar's kept days or the week review; once finished, it counts as usual.",
        "Typing with an input method (such as pinyin) up to the 4,000-character limit now tells you what didn't go in instead of dropping it quietly; in a book, a day's small page pictures load their photos only when you reach them, which uses less memory.",
        "After answering the daily prompt, More editing asks which journal it goes into when none is chosen yet, instead of using the journal you edited last.",
        "If the App stops several times within a few minutes, it no longer keeps reopening by itself: it tells you everything is still there and offers Open again or Open in safe mode (photos aren't read, so it uses less memory). Nothing is cleared.",
        "This is a build for checking, not a stable release: back up first, then update from TestFlight (don't delete the old App).",
      ],
    },
  },
  {
    version: "10.118",
    date: "2026-12-06",
    zh: {
      title: "待验收测试版：离线不再卡死，长文字和改比例不再悄悄改掉你的东西",
      items: [
        "离线时打开回忆书的故事页不再卡住、崩溃；App 的网页部分被系统结束后，会自己重新打开，不会一直白屏，没写完的字还在。",
        "文字框和纯文字页最多放 4000 字：再打字或粘贴时，纸上显示的就是存下的字，并告诉你还有几个字没放进来；在已经写满的字前面加字，不会再把后面原来的字挤掉；emoji 不会被切成半个；有字没放进来时，之后的提示不再说「一个字都没少」。",
        "整本书改比例（比如 9:16 改成 4:5）时，多行的文字（中文、英文、大写字母和数字都算）不再跑出纸面；字会变得太小的页会先提示。在另一个比例里挪过东西，再改回原来的比例，没动过的东西完全回到原样，挪过的不会越变越小。",
        "PDF 和分享图：照片下面很长的文字不再压到照片上；长标题不再压住右上角的日期；有照片读不出来时，最后的提示也会说明，页面自己的照片找不到时用空白框代替。",
        "离开工作室时会说清楚这一页去了哪里（存成草稿放在哪本书里，或已收进哪本书）；草稿卡显示的是它要打开的那本书的字；工作室底部页条在页数很多时能从封面一直滑到最后。",
        "书本页的照片在滑到时才载入，大的书更省内存。",
        "这是待验收的测试版本，不是稳定版；请先备份，再从 TestFlight 更新（不要删除旧 App）。",
      ],
    },
    en: {
      title: "Build for checking: no more freezes offline, and long text or a new page shape no longer quietly changes your pages",
      items: [
        "Opening a memory book's story pages offline no longer freezes or crashes; if iOS ends the App's web part, it opens again by itself instead of staying blank, and unfinished words are kept.",
        "A Text box or text page holds up to 4,000 characters: past that, the page shows exactly what is saved and tells you how many characters didn't fit; adding words at the start of full text no longer pushes out its end; emoji are never cut in half; once words were left out, later messages no longer say every word was kept.",
        "Changing a whole book's page shape (say 9:16 to 4:5) keeps text of several lines on the paper (Chinese, English, capitals or numbers), and pages whose words would get too small are pointed out first. Change back after moving something in the other shape: everything you didn't touch is exactly as it was, and what you moved doesn't shrink.",
        "PDFs and shared images: long text under a photo no longer covers the photo; a long title no longer sits on the date in the corner; the final message still says when pictures couldn't be read, and a page's own missing photo gets a blank frame.",
        "Leaving the Studio tells you where the page went (a draft in which journal, or added to which journal); a draft card shows words from the journal it opens; the Studio's page strip scrolls from the cover to the last page in long days.",
        "Photos on a book's page load as you scroll to them, using less memory in big books.",
        "This is a build for checking, not a stable release: back up first, then update from TestFlight (don't delete the old App).",
      ],
    },
  },
  {
    version: "10.117",
    date: "2026-12-05",
    zh: {
      title: "待验收测试版：写下的字、备份和恢复更稳，首页先看到你最近写的那本",
      items: [
        "首页「我的手帐」先显示最近写过内容的那本，空的默认本不再排在前面；书架顺序不变。还没做完的回忆书不算「正在记录」，书架上会写「还没做完」，点「继续整理」接着做。",
        "工作室「文字」框写很长的字也一个不少（以前超过 500 字会被截掉）；超出纸面时纸下面会提示「字都在 · 看全文」。整本 PDF 和分享图片里，长文字每个字都印出来。",
        "备份会带上没写完的「自己写」草稿（连照片）和「首页隐藏今天的内容」；在新手机上恢复后它们都回来。",
        "比例来回改（4:5 ↔ 9:16）时，没改过的页回到原来的样子，自己排的页不会越改越小。同一天两本手帐的页，编辑哪一页就打开哪一页。",
        "从最近删除恢复的页回到原来的位置；草稿里的照片重开 App 后正常显示；导出 PDF 时有一张图读不出来，用空白框代替，不再整份失败；一句话加一张竖照片不再分成两页。",
        "新写一页前，如果这一天还有上次没写完的页，会先告诉你；删除和永久删除的按钮是红色，删几页就写几页；提示条到时间就消失；没改东西不再显示「有修改」。",
        "这是待验收的测试版本，不是稳定版；请先备份，再从 TestFlight 更新（不要删除旧 App）。",
      ],
    },
    en: {
      title: "Build for checking: your words, backups and restores are safer; Home shows the journal you wrote in last",
      items: [
        "Home's My journals now leads with the journal you last wrote in, not an empty default one; the shelf order doesn't change. A memory book you haven't finished isn't shown as the one in use; on the shelf it says it isn't finished, with Pick up where you left off.",
        "A Text box keeps every word however long (it used to cut at 500 characters); when it runs past the paper, a note under the page says all words are kept, with See all. Whole-book PDFs and shared images print every word of long writing.",
        "A backup now carries your unfinished Write your own drafts (with their photos) and Hide today on Home; both come back after restoring on a new phone.",
        "Changing a book between 4:5 and 9:16 and back returns untouched pages exactly as they were, and pages you arranged yourself no longer shrink each time. On a day with pages in two journals, Edit opens the page you tapped.",
        "A page restored from Recently Deleted goes back to its place; draft photos show after reopening the App; a PDF with one unreadable picture uses a blank frame instead of failing; one line with one portrait photo stays one page.",
        "Before a new page, you're told if the day still has pages you didn't finish; delete buttons are red and name how many pages; notices go away on time; Changes not done no longer shows when nothing changed.",
        "This is a build for checking, not a stable release: back up first, then update from TestFlight (don't delete the old App).",
      ],
    },
  },
  {
    version: "10.116",
    date: "2026-12-05",
    zh: {
      title: "长文字一次排好；隐私开关也藏住草稿；日历按书筛选更彻底",
      items: [
        "打开「首页隐藏今天的内容」后，首页的草稿卡片也只写有几份草稿，不再露出正文。",
        "长文字点一次「接到下一页」，整篇从第一页往后都排好，每一页都在纸面里；A+、A− 对整篇一起生效；撤销一步退一步。「完成」前还有字超出纸面会先问你。",
        "随手写 200 字以内不再提示放不下；空的标题只占一小行；接续页不再出现「起个名字」。「自己写」的长文在顶栏和搜索里只显示第一句。",
        "日历选了某本手帐后，当天的页、页数和「这个月留下了几天」都只算这本；从日历补记默认放进这本（或你最近写的那本）。补记完点「完成」，从这一天的第 1 页开始看。",
        "改了已完成的一天还没点「完成」时，工作室会写「有修改，还没点完成」，草稿卡片写对所在的书。PDF 超过上限可以分成几份导出，打开日期时每页都印日期，视频页带封面。",
        "删除时「删除」是红色、和「取消」一样大，写明 30 天内可以恢复；阅读器顶部和底部点一下只显示工具条，不翻页，并显示这一页的日期；不是今年的日期会写上年份。",
        "回忆书做好后直接打开这本书；贴纸默认是添加（「换一个」才替换），新贴纸不会叠在旧的上面；回忆卡片可以全选 / 全不选；备份文件名带上时间，说明更好懂。",
      ],
    },
    en: {
      title: "Long writing flows in one tap; the privacy switch hides drafts too; the calendar filter goes all the way",
      items: [
        "With Hide today on Home switched on, Home's drafts card only says how many drafts there are — no words.",
        "One tap of Continue on next page re-flows the whole piece from its first page, so every page fits the paper; A+ and A− change the whole piece; each Undo takes back one step. Done asks first if words still run past the paper.",
        "A quick note of up to 200 characters no longer says it doesn't fit; an empty name takes one small line; continued pages have no name line. Long Write your own text shows only its first sentence in the top bar and search.",
        "With a journal chosen on the Calendar, the day's pages, page counts and “days kept this month” count only that journal, and a page added there goes into it (or the one you wrote in last). After Done, a backfilled day opens on its first page.",
        "A finished day with changes not yet done says “Changed · not finished”, and the drafts card names the right journal. A PDF over the limit can be exported in parts; with Dates on, every page carries its date; video pages show their cover.",
        "Delete is red and as large as Cancel, and says it can be restored for 30 days. In the reader, a tap at the top or bottom shows the controls instead of turning the page, and the page's date is shown; dates of other years show the year.",
        "A finished memory book opens right away; stickers are added by default (Swap replaces) and land apart; memory cards have Select all / none; backup files carry the time and plainer notes.",
      ],
    },
  },
  {
    version: "10.115",
    date: "2026-12-04",
    zh: {
      title: "没点「完成」的修改找得到了；长文字改完也不会冲出纸面",
      items: [
        "在工作室里改过、还没点「完成」就离开的那一天，会出现在首页「继续创作」和「全部草稿」里，也能搜到；点「继续编辑」直接打开改过的那一页。",
        "写一句超过 8 页也全部保存（每页接着上一页，不再重复时间）；在书里改字或按 A+ 放不下时，会出现「接到下一页」，一次撤销就能回到之前。粘贴超出字数时会告诉你还有多少字没放进来。",
        "日历上「记录这一天」和书架「写一页」直接从第 1 页开始，顶上写着日期；这一页可以移动、复制、改日期。在「页面信息」里改日期，这一页会真的移到那一天。",
        "导出珍藏 PDF 后不会再卡住；回忆书里新加的页留在这本书里；视频不再被照片盖住；手绘不再被压扁；第二段录音不会叠在第一段上。",
        "自定义顺序里改了日期的页，会排到新日期的位置；从「编辑这一页」离开管理页面也会记住顺序。页眉写上日期（「— 12月1日 晚上 21:19」）。",
        "最近删除里「恢复」和「永久删除」分开放，按钮更大；底部导航和日历的小字放大；英文界面「1 page」单复数正确；新装的 App 不再显示「有新版本」红点。",
      ],
    },
    en: {
      title: "Changes you didn't finish are easy to find; long writing stays on the paper",
      items: [
        "A day changed in the Studio and left without Done now shows in Home's Continue writing and All drafts, and in search; Continue editing opens the very page you changed.",
        "A note longer than 8 pages is kept whole (each page carries on, without repeating the time). When an edit or A+ no longer fits, Continue on next page appears, and one Undo goes back. A paste that's too long says how much didn't fit.",
        "Keep this day (Calendar) and Write a page (Shelf) start on page 1 with the date at the top; that page can be moved, copied and re-dated. Changing the date in Page info really moves the page.",
        "Exporting a keepsake PDF no longer freezes the App; a page added in a memory book stays in that book; videos are no longer hidden under photos; drawings keep their shape; a second recording no longer lands on the first.",
        "In a custom order, a re-dated page moves to its new date; leaving Manage pages through Edit this page keeps the order. Page headings show the date (“— DEC 1 · 21:19 · EVENING”).",
        "In Recently deleted, Restore and permanent delete are set apart and larger; the tab bar and calendar text is bigger; English says “1 page”; a new install has no “new version” dot.",
      ],
    },
  },
  {
    version: "10.114",
    date: "2026-12-04",
    zh: {
      title: "「今天怎么记？」英文界面的按钮不再挤出来",
      items: [
        "英文界面里「Or」下面的拍照、视频、声音、自由排版改成两列两行，名字和图标都完整地在按钮里；中文界面仍是一行。任何屏幕宽度下，放不下时会换行，不会再跑出按钮。",
      ],
    },
    en: {
      title: "The “Or” buttons in “How shall we keep today?” fit again",
      items: [
        "In English, Take Photo, Video, Sound and Free layout now sit two by two with their icons, each name whole inside its button (Chinese keeps one row). On any screen width they move to a new row rather than spilling out.",
      ],
    },
  },
  {
    version: "10.113",
    date: "2026-12-04",
    zh: {
      title: "长日记不再被藏起来；页面顺序、空白页、回忆书日期更可靠",
      items: [
        "写一句写得长时，会按句子分成几页一起存，预览里写着「会存成几页」；字不会再被藏在页面外面。",
        "阅读时，被截断的文字页右下角有「看全文」，点开就是完整的文字；在工作室里字超出页面时，点「接到下一页」，放不下的部分会接到新的一页。",
        "加了一页却什么都没写，点「完成」或返回时这页会自动去掉，不再留下空白页；以前存过的页不受影响。",
        "标题里按回车会跳到正文，不再把标题变成两行。",
        "自定义顺序时，新加的页或改了日期的页会放在同一天的后面，不再跑到最后；「按拍摄时间整理」只在同一天里按时间排，没有时间的页留在原处。",
        "回忆书里没有拍摄时间的照片会单独放一页，标「待确认」，方便你检查日期；封面写的是旅行的月份，分享时的日期范围是最早到最晚的一天。",
        "整本书风格：选一项后不再跳回顶部，预览小纸片一直在旁边；书本页上直接有「管理页面」和「整本书风格」。",
        "阅读器里点照片先显示工具栏，再点一下才看大图。写一句加的照片保存后立即登记，再打开不会显示「读取不到」。",
      ],
    },
    en: {
      title: "Long entries are never hidden; steadier page order, no stray blank pages, trip dates on memory books",
      items: [
        "A long “Write a line” is saved as several pages, split between sentences, and the preview says how many — no words hidden off the page.",
        "When reading, a page whose words are cut off shows “Read all” to open the whole text; in the Studio, “Continue on next page” moves what doesn't fit onto a new page.",
        "A page you added but left empty is removed when you tap Done or go back; pages you saved before are never touched.",
        "Return in a title moves to the body instead of making a two-line title.",
        "In Custom order, a new page or one moved to another day goes after the last page of its day, not to the end; “Arrange by time taken” sorts within each day and leaves pages with no time where they are.",
        "In memory books, photos with no time taken get their own page marked “To check”; the cover shows the trip's month, and sharing shows the earliest to the latest day.",
        "Book Style no longer jumps back to the top after a choice, and its small preview stays beside the options. The book page has Manage pages and Book Style buttons.",
        "In the Reader, tapping a photo shows the controls first; tap again to see it full screen. Photos added in “Write a line” are kept the moment you save, so they always load again.",
      ],
    },
  },
  {
    version: "10.112",
    date: "2026-12-04",
    zh: {
      title: "整本书风格真的会改页面；新手帐默认 9:16，可改比例；管理页面更好用",
      items: [
        "整本书风格现在对自动排版页和你自己排的页都会生效：没单独设置过的纸张、边框、字体跟着整本书走；你单独选过的会保留（照片、文字、视频、录音、位置和图层都不动），选作背景的照片不会被换成纸张。想全部统一，可以选「统一所有页」，会先问你一次。",
        "预览就是应用后的样子：可以用 ‹ › 一页一页看，每页写着「这一页会变 / 不会变」和原因；「将更新 X 页」按真正会改的页数算；什么都不会改时「应用」不能点。应用后可以撤销。",
        "新建手帐默认 9:16（手机全屏），也可以在「手帐设置」里选 4:5 或 1:1。之前的手帐保持 4:5，升级不会改比例。写一句、每日一问、工作室新页都会用这本手帐的比例。",
        "整本书风格里可以改页面比例（有比例小图和即时预览）：自动排版页按新比例重新排版；你自己排的页整页等比缩放，照片不变形、文字不裁切、内容不移出页面；字会变得太小的页先保持原比例，可以逐页查看、单独选择。改之前会确认，改完可以撤销。阅读器按每一页自己的比例显示。",
        "管理页面与顺序：排序只有日期正序、日期倒序、自定义；「按拍摄时间整理」是单独的文字按钮，会先问你。自定义时可以长按拖动，旁边的 ↑↓ 变小；正序、倒序时不显示移动按钮。缩略图标出照片、文字、视频、语音；去掉了重复的「▢ 1」。从自定义换回正序再换回来，之前的顺序还在；阅读、PDF 和分享都按同一个顺序。",
        "轻点打开的弹窗不再在「取消」上留下一个焦点框；用键盘时焦点框仍然在。",
      ],
    },
    en: {
      title: "Book Style really changes your pages; new journals are 9:16 with a choice of shape; a better page manager",
      items: [
        "Book Style now works on auto-layout pages and on pages you arranged yourself: paper, frames and fonts you never set on a page follow the book; ones you chose on a page are kept (photos, words, videos, sounds, positions and layers never move), and a photo you chose as the background is never swapped for paper. To make everything match, choose “Match every page”, which asks first.",
        "The preview is what applying does: step through pages with ‹ ›, each saying whether it changes and why; “X pages will change” counts real changes, and Apply is off when nothing would change. You can undo afterwards.",
        "New journals are 9:16 (full phone screen) unless you pick 4:5 or 1:1 in Book settings. Journals you already have stay 4:5 — updating never changes their shape. Write a line, the daily question and new Studio pages use the journal's shape.",
        "Book Style can change the page shape, with a picture of each shape and a live preview: auto-layout pages are laid out again; pages you arranged are scaled as a whole, so photos keep their proportions, words are not cut and nothing leaves the page. Pages whose words would get too small keep their shape — look at them one by one and choose. It asks first, and you can undo. The Reader shows each page in its own shape.",
        "Manage pages: sort by Oldest first, Newest first or Custom; “Arrange by time taken” is its own button and asks first. In Custom, long-press and drag (the small ↑↓ are still there); other orders show no move buttons. Thumbnails mark photo, words, video and voice; the duplicate “▢ 1” is gone. Switching from Custom and back keeps your order, and reading, PDF and sharing use the same order.",
        "A sheet opened with a tap no longer leaves a focus box on Cancel; with a keyboard the focus ring is still shown.",
      ],
    },
  },
  {
    version: "10.111",
    date: "2026-12-04",
    zh: {
      title: "书架、设置、日历这一天更清爽；视频页在固定链接里也有封面",
      items: [
        "书架只在右上角「＋」新建手帐，书架上不再有虚线「＋」；还没有页面的书，书脊不写 NO.00，卡片写「还没有页面」。一本手帐都没有时，书架上会有一句话和「做第一本手帐」按钮。",
        "抽出的书只留「放回书架」；点书架的空白处也能放回去。「往前放 / 往后放」收进书右上角的「···」，会写着是第几本，挪完菜单不关，可以连着挪；书架顺序不会被改乱。",
        "设置分成四部分：个人空间、陪伴与偏好、数据与隐私、帮助与关于。测试记录、实验室和还没接入的 AI 开关放进单独的「内部开发」（连点版本号七下才出现），备份、最近删除、App 锁和隐私说明都还在原处。",
        "日历的「这一天」：日期和数量只写一次；只有一页时不写「第 01 页」；纸上已经有同样的字时，上面不再重复标题（你写的字不会被改）；顶部按钮叫「编辑这一天」，和每页的「编辑」分开。英文写成 1 page · 1 photo。",
        "视频页的封面：在 iPhone 打开的固定链接里，视频要等你点一下屏幕才能读，所以以前封面会失败、而且不再重试。现在失败会记下来以后再试，你下一次点屏幕时就补上封面；还没有封面时，管理页面和目录显示 ▶、时长和文件名，不再是空白纸。原视频文件不会被改动。",
        "快速结果栏、录音、音乐和墙上便签的按钮换成同一套线条图标。",
        "iPhone SE 上写一句时，键盘打开后问题缩成一行、完整显示，写字框和「说一句 / 加照片」都在保存栏上面。",
      ],
    },
    en: {
      title: "A calmer shelf, Settings and day page; video pages get covers on the pinned link",
      items: [
        "New journals come from the ＋ at the top right only — no dashed ＋ on the shelf. A journal with no pages shows no NO.00 on its spine, and its card says “No pages yet”. With no journals at all, the shelf shows one line and a “Make your first journal” button.",
        "A pulled-out book keeps just “Put it back”, and a tap on the shelf's empty space puts it back too. “Earlier / Later” moved into the book's “···” menu, which shows its place and stays open so you can move it again. Your shelf order is kept.",
        "Settings has four sections: Your Space, Companion & Preferences, Data & Privacy, Help & About. The test log, Labs and the AI switch that isn't connected yet moved to a separate Developer section (tap the version seven times). Backup, Recently Deleted, App Lock and the privacy notes stay where they were.",
        "The day page shows the date and counts once; a one-page day drops “Page 01”; when the paper already shows the same words, the title above it is not repeated (your words are not changed); the top button is “Edit day”, apart from each page's “Edit”. Counts read “1 page · 1 photo”.",
        "Video covers: on the pinned link on iPhone, a video can only be read after you tap the screen, so covers used to fail and were never tried again. Now a failed try is noted and tried again, and the cover is made on your next tap. Until then, Manage Pages and Contents show ▶, the length and the file name instead of blank paper. The video file itself is never changed.",
        "The quick result bar, recording, music and wall-note buttons use the same line icons.",
        "On iPhone SE, with the keyboard up in “Write a line”, the question is one whole line and the box with “Say it / Add photos” stays above the save bar.",
      ],
    },
  },
  {
    version: "10.110",
    date: "2026-12-04",
    zh: {
      title: "「每日一问 / 写一句」像一页手帐了；全 App 按钮、图标统一",
      items: [
        "问题像标题一样放在最上面，下面是轻轻的「换一题」「自由写」；换一题不会清掉你写的字。",
        "写字的地方是一张横线纸，跟着字变高；「说一句」「加照片」收进纸下面的一排小工具，照片和录音就显示在纸里。",
        "「收藏至」和「记录日期」改成两行，整行都能点；没选手帐时写着「选择手帐」，不会自动放进别的本子。",
        "预览改成「预览手帐效果」，点开是接近全屏的样子，和保存后一样；看完回来什么都不变，也不会多出页面。",
        "底部只留「在工作室继续创作」和「收进手帐」。有改动时按返回，会问你：完成手帐、保存草稿、放弃或继续编辑；放弃一份旧草稿的修改时，旧草稿原样留着。",
        "设置里不再有「主题颜色」：开铺手帐统一用「温柔」配色。以前选过别的主题，偏好还留着；你的手帐纸、封面、字体和照片都不受影响。",
        "全 App 的主按钮统一成同一种深绿，阅读器、书架菜单、创作弹层、日历这一天的符号换成同一套线条图标；「Little Keeper」统一叫 Captain。",
        "日历这一天顶部的「编辑」改成浅色按钮，阅读器「更多」里分组之间只有一条线。",
      ],
    },
    en: {
      title: "The daily question and “Write a line” feel like a journal page; buttons and icons match across the app",
      items: [
        "The question sits at the top like a heading, with light “Another one” and “Write freely” links. Changing the question keeps what you wrote.",
        "You write on a lined sheet that grows with your words. “Say it” and “Add photos” sit in one small toolbar under it, and photos and voice notes show on the sheet.",
        "“Keep in” and “Date” are two rows you can tap anywhere. With no journal picked it says “Choose a journal” and never files the page somewhere else.",
        "“Preview the page” opens a near full-screen preview that matches the saved page. Coming back changes nothing and adds no page.",
        "At the bottom: “Continue in Studio” and “Save to Journal”. Going back with changes asks: save to journal, keep as draft, discard, or keep editing. Discarding changes to an older draft keeps that draft as it was.",
        "“Theme colour” is gone from Settings: Capiday uses the Soft palette. A theme you chose before is still remembered, and your journals' paper, covers, fonts and photos are not affected.",
        "Primary buttons use one deep green everywhere; the reader, shelf menu, create sheet and day page use one set of line icons; “Little Keeper” is now Captain everywhere.",
        "The day page's top “Edit” is a light button, and the reader's “More” sheet has one line between groups.",
      ],
    },
  },
  {
    version: "10.109",
    date: "2026-12-04",
    zh: {
      title: "草稿可以有好几份，首页「继续创作」；录音每一步都看得到",
      items: [
        "从「每日一问」进来时，如果还有没写完的草稿，会先问你：开始新的记录（推荐）、继续一份草稿，或者取消；今天的问题只有在你确认「加入问题」后才会加进旧草稿。",
        "没写完的草稿出现在首页「继续创作」里（写着放进哪本手帐、多久前编辑），可以有好几份；「全部草稿」里可以继续写、直接完成成一页，或删除（删除的草稿在「最近删除」里留 30 天）。",
        "录音时每一步都写在页面上：准备麦克风、正在录音（红色、计时、音量）、正在处理、录音完成、正在保存、已保存；录音和处理时「保存」会变灰，录完直接点保存也会把这段一起存好。",
        "录完没点「用这段」就离开页面，这段录音也会留在草稿里，不再丢。",
        "提示条不再盖住标题、返回或保存按钮，打开弹层时也看得到。",
      ],
    },
    en: {
      title: "Several drafts, “Continue writing” on Home, and every step of a voice note shown",
      items: [
        "Opening the daily question while a draft is unfinished now asks first: start a new record (recommended), continue a draft, or cancel. Today's question is added to an old draft only if you choose “Add the question”.",
        "Unfinished drafts show under “Continue writing” on Home (with their journal and when you last edited), and you can keep several. In “All drafts” you can continue, finish one as a page, or delete it (deleted drafts stay in Recently Deleted for 30 days).",
        "Recording shows every step: getting the microphone ready, recording (red, with time and level), finishing, done, saving, saved. Save waits while recording, and saving right after recording keeps the recording too.",
        "Leaving the page before tapping “Use this” no longer loses the recording — it stays with the draft.",
        "Messages no longer cover titles, Back or Save, and they show above open sheets too.",
      ],
    },
  },
  {
    version: "10.108",
    date: "2026-12-04",
    zh: {
      title: "「写一句」打字更顺了：保存栏贴着键盘，页面不再跳",
      items: [
        "键盘弹起时，「到手帐工作室里继续 / 保存」贴在键盘正上方，排成一行，不再停在屏幕中间盖住「说一句」「加照片」。",
        "打字时页面不动：手帐预览等收起键盘再画，草稿在停手后自动存（离开页面或切到后台时立刻存）。",
        "「说一句」和「加照片」并排放在输入框下面；回答每日一问时，问题会缩成一小行，写的字和这两个按钮都在键盘上方。",
        "输入框会随着字数长高，写长一点也看得全；快到 4000 字时会显示还剩多少。",
        "「不要了」的确认说得更清楚（没录音就不提录音），确认按钮是红色；打开页面时不再假装键盘已经弹起。",
      ],
    },
    en: {
      title: "Writing a line feels calm now: Save rides on the keyboard, nothing jumps",
      items: [
        "With the keyboard up, “Continue in the Journal Studio / Save” sits right on top of the keyboard in one row, instead of floating mid-screen over “Say it” and “Add photos”.",
        "Nothing moves while you type: the page preview waits until the keyboard closes, and the draft is kept a moment after you stop (at once when you leave or switch apps).",
        "“Say it” and “Add photos” sit side by side under the text; answering the daily question, the question shrinks to one line so your words and both buttons stay above the keyboard.",
        "The text box grows as you write; close to the 4,000-character limit it shows how much is used.",
        "“Discard” asks more plainly (no mention of a voice note when there is none) with a red button; opening the page no longer acts as if the keyboard were up.",
      ],
    },
  },
  {
    version: "10.107",
    date: "2026-12-04",
    zh: {
      title: "Live Photo 可以先预览再选，几张 Live、几张静态",
      items: [
        "选到 Live Photo 后，弹出的窗口会把照片放大显示，第一张会先自己动一下；点「▶ 预览动态」可以带声音再看一遍。",
        "一次选了好几张时，下面有一排小图：点小图就换成预览那一张，点小图下面的 LIVE / 静态 直接切换那一张。",
        "每张都有自己的「Live（保留动态）/ 静态照片」，会显示「2 张里 1 张保留 Live」；也可以一键「全部 Live」或「全部静态」。",
        "「分享与创作」里一次导入很多照片时，同样可以一张张预览、一张张选（以前只能整批一起选）。",
        "读不出动态的照片会写「这张的动态暂时读不出来」，不会出错。",
      ],
    },
    en: {
      title: "Preview Live Photos first, and choose Live or still for each",
      items: [
        "After you pick Live Photos, the sheet shows the photo large and the first one moves once by itself; tap “▶ Preview motion” to watch it again with sound.",
        "Picked several? A row of thumbnails: tap one to preview it, tap LIVE / Still under it to switch just that one.",
        "Each photo has its own Live / Still choice, with a count like “1 of 2 kept as Live”; “All Live” and “All still” set them all at once.",
        "Share & Create lets you preview and choose one by one too (it used to be one choice for the whole batch).",
        "If a photo's motion can't be loaded, the sheet says so instead of failing.",
      ],
    },
  },
  {
    version: "10.106",
    date: "2026-12-04",
    zh: {
      title: "选照片时，Live Photo 可以选「Live」或「静态」",
      items: [
        "在 iPhone App 里选到 Live Photo 时，会问你：保留动态（Live，长按会动、带声音），还是只要静态照片。",
        "一次选了好几张时，可以点照片逐张切换 Live / 静态；也可以一键全部 Live 或全部静态。",
        "勾选「以后都这样，不再询问」就会记住；随时可以在 设置 → 外观与偏好 → 导入 Live Photo 里改成「每次询问」「Live」或「静态」。",
        "选「静态」只保存照片这一帧，不保存动态，也不会为它下载 iCloud 里的动态部分，更省空间。",
        "「分享与创作」里一次导入很多照片时也会问一次，对这一批全部生效。",
        "修好了：以前只有「分享与创作」能带上 Live Photo 的动态，「今天怎么记」和工作室里从相册选的 Live Photo 只剩静态照片；现在这些地方也能保留 Live。",
      ],
    },
    en: {
      title: "Picking photos: Live or still for Live Photos",
      items: [
        "When you pick a Live Photo in the iPhone app, you're asked: keep the motion (Live — moves with sound when you press and hold), or just the still photo.",
        "Picking several? Tap a photo to switch it between Live and still, or set them all at once.",
        "Tick “Do this every time; don't ask again” to remember it; change it any time in Settings → Look & Preferences → Live Photos (Ask each time, Live or Still).",
        "Still keeps only the photo, not the motion, and doesn't download the motion from iCloud — it takes less space.",
        "Share & Create asks once for a whole batch too.",
        "Fixed: Live Photos picked in the quick record or the Studio used to arrive as still photos (only Share & Create kept the motion); they can keep it everywhere now.",
      ],
    },
  },
  {
    version: "10.105",
    date: "2026-12-04",
    zh: {
      title: "删除手帐更安心：最近删除、整本转移",
      items: [
        "书架上显示「0 天 · 0 页」却删不掉的手帐（提示「这本书还连着 1 天的记录」）现在可以删除了：那一天和它的页面留在原来的手帐里，不会丢。",
        "书架「···」菜单整理成五项：编辑书本资料、管理页面与顺序、整本书风格、调整书架位置、删除手帐本；删除总在最后，不再出现红色的阻止说明。很长的书名会换行显示。",
        "删除有内容的手帐时可以选：移到「最近删除」（推荐，30 天内可以恢复）、把内容转到另一本再删除、或者永久删除（会确认两次）。",
        "「转到另一本」会一次把所有页面接到目标手帐的后面，照片、日期、排版和顺序都不变，也不会改目标手帐的封面；中途出错就什么都不改。",
        "「管理页面与顺序」里多选页面后，可以一起移到另一本手帐（也可以新建一本）。",
        "新的「最近删除」：在设置 → 数据与隐私里，书架上也有入口。删掉的手帐和页面都在这里保留 30 天，可以一项一项或多选恢复，也可以永久删除或清空。恢复的手帐回到书架原来的位置，页面、顺序、封面和草稿都在。",
        "永久删除只会删掉没有别的页面在用的照片、视频和声音，iPhone 相册里的原图不受影响。",
      ],
    },
    en: {
      title: "Safer deleting: Recently Deleted and moving a whole journal",
      items: [
        "A journal that showed “0 days · 0 pages” but couldn't be deleted (“still linked to 1 day”) can now be deleted; that day and its pages stay in the journals they're in.",
        "The shelf's ··· menu now has five items: Edit book details, Pages and order, Book style, Move on the shelf and Delete journal — delete is always last, with no red warning block. Long titles wrap.",
        "Deleting a journal with pages lets you choose: move it to Recently Deleted (recommended, restorable for 30 days), move its pages to another journal first, or delete it for good (asked twice).",
        "Moving to another journal adds every page after that journal's own, keeping photos, dates, layout and order, and leaves its cover alone; if anything goes wrong nothing changes.",
        "In Pages and order, choose several pages and use Move to journal to move them to another journal together (or to a new one).",
        "New Recently Deleted, in Settings → Data & Privacy and on the shelf: deleted journals and pages stay for 30 days. Restore one or several, delete for good, or empty it. A restored journal comes back to its place on the shelf with its pages, order, cover and drafts.",
        "Deleting for good removes only photos, videos and sounds no other page uses; the originals in your photo library are never touched.",
      ],
    },
  },
  {
    version: "10.104",
    date: "2026-12-04",
    zh: {
      title: "Live Photo 原样收进手帐：长按就会动",
      items: [
        "在 iPhone App 里从相册选照片时，Live Photo 会连同它那几秒的动态画面和声音一起导入，不用先转成照片或视频。照片、Live Photo 和视频可以一起多选，一次导入。",
        "页面上 Live Photo 平时就是一张照片，左上角有一个小小的 LIVE 标识；在手帐、阅读器、某一天的页面和照片墙里长按它会播放动态和声音，松手就停；点 LIVE 标识播放一次。翻页时会停下，同一时间只会有一张在播放。",
        "裁切、缩放、移动、换形状都和普通照片一样，播放时动态画面跟照片显示的部分对齐。选中照片后可以用「动态 开/关」决定这张要不要保留动态，默认保留。",
        "回忆书自动播放：Live Photo 会完整播放一遍再翻页；在自动播放的速度条里可以关掉 Live Photo 播放，或者关掉声音。生成的回忆影片里，Live Photo 也会用它原本的动态片段。",
        "日期：Live Photo 和照片、视频一样优先用拍摄日期和当地时区；照片里读不到时用它动态部分的拍摄时间，再读不到就标为「待确认」，可以手动改。",
        "从 iCloud 取原图时显示下载进度，可以取消；有几项没取到时可以「重试」或「跳过，继续」。",
        "视频封面：在「管理页面」里点视频页的 ▶︎，或在阅读器 ⋯ 里选「视频封面」，可以拖动选一帧，也可以上传自己的图片。",
        "水印可以不加：分享与创作里的「Capiday 标记（水印）」默认关闭；打开后卡片角落写「Made with Capiday」，回忆书封面和影片片尾带 Capiday 标志。",
        "PDF、图片卡片和缩略图都用 Live Photo 的静态照片，不会出现黑框或空白。以前的手帐不受影响。",
      ],
    },
    en: {
      title: "Live Photos come in as they are — press and hold to see them move",
      items: [
        "Picking from your library in the iPhone app now brings in a Live Photo with its few seconds of motion and sound — no need to turn it into a photo or a video first. Photos, Live Photos and videos can be picked and imported together.",
        "On a page a Live Photo is a photo with a small LIVE mark. Press and hold it in Journal Studio, the Reader, a day's pages or the Photo Wall to play its motion and sound; let go to stop. Tap LIVE to play it once. Turning the page stops it, and only one plays at a time.",
        "Crop, zoom, move and shapes work as with any photo, and the motion lines up with the part of the photo you see. With the photo selected, “Motion on/off” decides whether it keeps its motion (on by default).",
        "Memory Book Auto Play plays a Live Photo once, then turns the page; in Auto Play's speed bar you can turn Live Photos or their sound off. In a Memory Film a Live Photo moves with its own motion clip.",
        "Dates: like photos and videos, Live Photos use the date they were taken and the local time zone; if the photo has none, the time of its motion is used, otherwise it's marked “to check” and can be changed.",
        "Getting originals from iCloud shows the download progress and can be cancelled; items that couldn't be taken can be tried again or skipped.",
        "Video covers: in Manage Pages tap ▶︎ on a video page, or choose “Video cover” in the Reader's ⋯ — pick any frame with the slider or upload your own picture.",
        "No watermark unless you want one: “Capiday mark (watermark)” in Share & Create is off by default; when on, cards carry a quiet “Made with Capiday” and the book cover and the film's last card show the Capiday logo.",
        "PDFs, picture cards and thumbnails use the Live Photo's still, never a black or empty box. Earlier journals are unchanged.",
      ],
    },
  },
  {
    version: "10.103",
    date: "2026-12-04",
    zh: {
      title: "开铺手帐有了正式的 Logo",
      items: [
        "新的品牌标志：一个「日」字——上面是太阳和山丘，下面是翻动的书页，右上角长出一片叶子。日子、值得珍藏的瞬间、真实的经历，都收进一本会慢慢长大的书里。",
        "iPhone 主屏幕上的 App 图标换成这个「日」字（需要安装下一个 TestFlight 版本才会看到），打开 App 时的启动画面也是它。",
        "首页左上角、欢迎页、锁屏、设置里的「关于与更多」都换上了新的标志；书架上书脊顶部原来的「LD」换成了小小的「日」字。",
        "导出的回忆书封面顶部换成 capiday 字标，回忆电影的片尾有「日」字标志。",
        "你的手帐、照片、书名、封面和排序都没有任何改动；Captain 还在，继续陪你记录。",
      ],
    },
    en: {
      title: "Capiday has its official logo",
      items: [
        "The new mark is the Chinese character 日 (day): a sun over green hills above, a turning page below, and a leaf growing from its corner — days, the moments worth keeping and real experiences, gathered into a book that keeps growing.",
        "The app icon on your iPhone's Home Screen becomes this 日 mark (you'll see it after installing the next TestFlight build), and so does the launch screen.",
        "The logo now appears at the top of Home, on the welcome page, the lock screen and in Settings › About; the old “LD” at the top of book spines on the shelf is now a tiny 日 mark.",
        "Exported memory book covers carry the capiday wordmark at the top, and a Memory Film's closing card shows the 日 mark.",
        "Your journals, photos, titles, covers and book order are exactly as they were; Captain is still here to keep you company.",
      ],
    },
  },
  {
    version: "10.102",
    date: "2026-12-03",
    zh: {
      title: "Capiday V2 · 个人生活回忆工坊：回忆背后的故事、分享与创作",
      items: [
        "视频日期更准：优先使用视频原始的拍摄日期（按拍摄地当天），不再把导出或修改的时间当成拍摄日期；读不到时标为「待确认」放在相邻照片旁边，回忆书里可以一键检查并改日期（单页或多页一起改），书的日期范围会跟着更新。",
        "视频缩略图不再是黑的：自动挑一帧有画面的作为封面，显示播放图标和时长；原视频不会被修改，PDF 和图片也用这一帧。",
        "回忆书的封面、内页和封底使用同一个比例（9:16 或 4:5），阅读、自动播放、缩略图和 PDF 都一样。生成后会给几个书名建议，也可以加一句副标题。",
        "回忆背后的故事（可选）：回忆书做好后只问一次「想留下一些照片之外的回忆吗？」。可以为某一刻、某一天或整本书写几句、写一段故事，或者直接录下自己的声音（可暂停、试听、重录）。短的一句放在照片下面，长的故事自动排成单独的页面，一页放不下就接着下一页，不会缩小字或被截断。以后想到新的感想会另存一篇，不会覆盖原来的。",
        "需要灵感时可以点「给我一点灵感」，一次只出现一个问题，不会自动写进你的文字。",
        "分享与创作：同一本回忆可以做成回忆卡片（原比例 / 9:16 / 4:5 / 3:4 / 1:1 高清图片，整页放进画面不裁切）、回忆电影（9:16 小影片，15 / 30 / 60 秒或完整，自动翻页，可保留视频原声、加入自己的声音旁白或静音）和珍藏 PDF。先预览，再保存到相册或用系统分享发到任何 App。",
        "默认私密：分享时故事、录音和 Capiday 署名都默认不包含，需要时再打开；导出永远不会修改原来的回忆书。互动链接仍在准备中，现在不会上传任何内容。",
      ],
    },
    en: {
      title: "Capiday V2 · your Personal Memory Studio: stories behind the moments, Share & Create",
      items: [
        "Truer video dates: the video's original capture date comes first (the day where it was filmed); an export or edit time is never taken as the capture date. When there is none, the video is marked “needs checking” and placed beside its neighbours, and you can check and change dates in the memory book (one page or several at once); the book's dates follow.",
        "No more black video thumbnails: a frame with something in it becomes the cover, with a play icon and the length. The original video is never changed; PDFs and pictures use the same frame.",
        "A memory book's cover, pages and back cover share one shape (9:16 or 4:5) in reading, Auto Play, thumbnails and PDF. After a book is made you get a few title ideas and can add a subtitle.",
        "Behind the Moments (optional): after a memory book is made you're asked once, “Would you like to keep a little more of the story?”. Write a few words or a longer story — or simply say it out loud (pause, listen, re-record) — for one moment, one day or the whole book. A short line sits under the photos; a longer story gets its own pages and runs on to the next page instead of shrinking or being cut. A later thought is saved as a new story; the first one is never overwritten.",
        "Need a nudge? “Give me a little inspiration” shows one question at a time and never writes into your words.",
        "Share & Create: turn the same memory into Memory Cards (HD pictures in Original / 9:16 / 4:5 / 3:4 / 1:1, the whole page always kept), a Memory Film (a 9:16 film of 15 / 30 / 60 seconds or the full book, pages turning on their own, with the videos' own sound, your voice as narration, or muted) and a Keepsake PDF. Preview first, then save to Photos or share to any app.",
        "Private by default: stories, voice recordings and a Capiday signature are left out unless you turn them on, and nothing you export ever changes the book. The interactive link is still being prepared — nothing is uploaded.",
      ],
    },
  },
  {
    version: "10.101",
    date: "2026-12-03",
    zh: {
      title: "回忆书：日期标签、管理页面和整本书风格",
      items: [
        "每页顶部的日期标签默认使用照片的拍摄日期（不是导入日期），字体是自然的黑体。可以隐藏（自动排版的页面会把空出的位置留给照片），也可以设置日期语言（跟随 App / 中文 / 英文，和 App 的语言无关）、格式（11月28日 / Nov 28 / November 28, 2026 / 11.28）、是否显示星期和年份，或改用自定义日期；照片本身的拍摄信息不会被改动。",
        "日期标签可以只改当前页面，也可以改整本书；整本书修改时，如果某些页面有自己的日期设置，会先问你要保留还是一起改。在编辑页面时选中日期，可以像文字一样移动、缩放和换样式，也可以一键回到默认位置。",
        "管理页面：缩略图网格里长按拖动排序（也可以用 ↑↓），还可以新增页面、复制页面、把页面移到另一天、按拍摄时间排序、删除页面。自定义顺序会保存，重新打开后不变；阅读、自动播放和导出 PDF 都按这个顺序。",
        "编辑手机页面时，「排版」里有 4 种排列可以切换（自动 / 一列 / 两两并排 / 一张大图在上），照片都保持完整；如果这一页你手动调整过，切换前会先问你。",
        "整本书风格（在「编辑书本」、书架菜单、回忆书预览和阅读器 ⋯ 里）：一次设置页面比例、日期标签、页面背景、照片边框、默认字体、装饰和 CAPIDAY 页脚；应用前先看预览，手动调整过的页面默认不改，要一起改时会先问你。之后每一页仍然可以单独修改。",
      ],
    },
    en: {
      title: "Memory books: date tags, page manager and book style",
      items: [
        "The date tag at the top of each page uses the day the photos were taken (not the day they were imported), in a plain sans font. Hide it (pages laid out automatically give the space back to the photos), or choose its language (same as the app / Chinese / English, independent of the app), format (11月28日 / Nov 28 / November 28, 2026 / 11/28), weekday and year, or a date of your own. The photos' own capture details are never changed.",
        "Change the date tag for this page only or for the whole book. If some pages have their own date settings, a book-wide change asks whether to keep them. While editing a page, select the date to move, resize or restyle it like any text, or put it back in its default place.",
        "Manage pages: long-press a thumbnail and drag to reorder (or use ↑↓); add, duplicate, move a page to another day, sort by time taken, or delete. Your own order is saved and stays after reopening; reading, auto play and PDF export all follow it.",
        "When editing a phone page, Layout offers 4 arrangements (automatic / one column / two side by side / one large on top), every photo kept whole; if you arranged the page by hand you're asked first.",
        "Book style (in Edit book, the shelf menu, the memory book preview and the reader's ⋯): set the page shape, date tag, background, photo frame, default font, decorations and CAPIDAY footer for the whole book at once. You see a preview first; pages you arranged by hand are left alone unless you include them, and you're asked before they change. Any page can still be changed on its own afterwards.",
      ],
    },
  },
  {
    version: "10.100",
    date: "2026-12-03",
    zh: {
      title: "回忆书改用手机竖版 9:16，照片更大",
      items: [
        "新做的回忆书默认是手机竖版（9:16）页面，阅读时几乎铺满整个屏幕；以前的手帐和回忆书保持原来的比例和排版，不会被改动。",
        "照片按形状自动排版：一张竖图占满大半页，两张竖图左右并排，两张横图上下排，竖版视频接近全屏，三四张做成杂志拼贴。照片不裁剪、不变形，周围留白更少；一张横图后面还有照片时会和它放在同一页。",
        "手机页面上不放装饰贴纸，日期是顶部一行小字，你写的一句话在照片下面。",
        "回忆工坊的预览页可以切换「手机 9:16 / 纸本 4:5」（你手动调整过的页面保持原样）。",
        "阅读时轻点照片即可全屏查看（可以双指放大），点 × 回到原来那一页；点页面左右两边仍然是翻页。视频右下角有全屏按钮。",
        "页面底部的「CAPIDAY · NO.」水印改为可选，默认不显示；在阅读器的 ⋯ 里可以打开，导出的图片和 PDF 也跟着这个设置。",
      ],
    },
    en: {
      title: "Memory books in phone shape (9:16), bigger photos",
      items: [
        "New memory books use tall phone pages (9:16) that fill almost the whole screen when you read. Your earlier journals and memory books keep their own shape and layout.",
        "Photos are arranged by their shape: one portrait photo fills most of the page, two portraits sit side by side, two landscapes stack, a portrait video is nearly full screen, three or four make a magazine collage. Nothing is cropped or stretched, with less empty space; a landscape photo shares its page when more photos follow.",
        "Phone pages have no decorative stickers; the date is one small line at the top, and your line sits under the photos.",
        "In Memory Studio's preview you can switch between “Phone 9:16” and “Print 4:5” (pages you arranged by hand stay as they are).",
        "While reading, tap a photo to see it full screen (pinch to zoom); × takes you back to the same page. Tapping the left or right edge still turns the page. Videos have their own full-screen button.",
        "The “CAPIDAY · NO.” footer on pages is now optional and off by default; turn it on in the reader's ⋯ menu. Exported images and PDFs follow the same setting.",
      ],
    },
  },
  {
    version: "10.99",
    date: "2026-12-03",
    zh: {
      title: "全屏阅读，Captain 成为回忆管理员",
      items: [
        "打开手帐或回忆书时只显示页面：封面和内页用同一块阅读画布，尽量铺满屏幕宽度，保持原来的比例，不裁剪。",
        "工具栏默认隐藏：轻点页面显示，再点一下隐藏；工具栏浮在页面上，不会把页面挤小。往下拉页面可以退出阅读。顶部新增「分享」按钮，书名不再在页面外重复显示。",
        "还没有内页的手帐：直接显示封面和「写下第一页」，不再显示自动播放和翻页按钮。",
        "想一直显示工具栏？在阅读器的 ⋯ 里打开「打开书时显示工具栏」。",
        "Captain 现在是回忆管理员：面板变小了，不再分「今天 / 玩耍 / 装扮」。Captain 会从你的书架里找一段真实的旧回忆（历史上的今天、一周前、一个月前、最近做好的回忆书），点「一起看看」直接翻到那一页。",
        "设置里可以选择陪伴方式：关闭陪伴 / 安静陪伴（只有插画）/ 轻互动（帮你找旧回忆、做好回忆书时说一句）。装扮移到了「Captain 设置」。",
      ],
    },
    en: {
      title: "Full-screen reading; Captain becomes your Memory Keeper",
      items: [
        "Books open to just the page: the cover and the pages share one reading canvas, as wide as the screen allows, in their own shape and never cropped.",
        "The controls are hidden at first: tap the page to show them, tap again to hide. They float over the page, so it never shrinks. Pull the page down to close the book. Share is now in the top bar, and the title is no longer repeated outside the page.",
        "A journal with no pages yet shows its cover and “Write the first page” — no Auto Play or page-turn buttons.",
        "Prefer the controls always showing? Turn on “Show controls when a book opens” in the reader's ⋯ menu.",
        "Captain is now your Memory Keeper: a smaller panel without the Today / Play / Look tabs. Captain finds a real memory from your shelf (this day in an earlier year, a week or a month ago, a memory book you just made) — tap “Let's look” to open that page.",
        "Choose how Captain keeps you company in Settings: Off, Quiet (just the drawing) or Light (finds earlier memories, a short word when a memory book is done). The wardrobe moved to Captain settings.",
      ],
    },
  },
  {
    version: "10.98",
    date: "2026-12-03",
    zh: {
      title: "回忆书放上首页，阅读更沉浸，还能自动播放",
      items: [
        "首页第一屏就是「把照片变成一本回忆书」：选照片和视频，剩下的交给开铺手帐。首页顺序调整为：日期问候 → 回忆书 → 照片手帐和快捷记录 → 我的手帐 → 每日一问 → 集章卡和这一周 → Captain，卡片更短，没记录的日子不再用红字。",
        "界面文字统一用系统字体（中文苹方、英文 SF Pro），标题更清爽，不再用装饰宋体；你给手帐、封面和正文选的字体不受影响。",
        "阅读器：页面更大，点一下隐藏所有按钮时页面铺满屏幕；页面外不再重复显示日期；修好了封面页书名被封面挡住的问题；双击空白处可以放大。",
        "新增自动播放：点 ▶ 每页停留 3 / 5 / 10 秒（默认 5 秒），视频和录音会按顺序播完再翻页；碰一下屏幕就暂停并停在当前页，读完可以从头重播。",
        "回忆书整理页可以「换封面」，从这本书里的照片或视频画面中选。",
        "分享改成一个面板：预览、整本或选择页面、导出 PDF。「互动链接」需要分享服务器，目前还没开通，不会上传任何内容。",
      ],
    },
    en: {
      title: "Memory books on Home, a more immersive reader, and Auto Play",
      items: [
        "Home's first screen now offers “Turn your moments into a memory book”. The order is: date and greeting → Memory Book → photo journal and quick ways → my journals → today's question → stamps and the week → Captain. Cards are shorter, and days not kept are never shown in red.",
        "The interface uses the system fonts (SF Pro and PingFang) with cleaner titles — no decorative serif. Fonts you chose for journals, covers and pages are unchanged.",
        "Reader: bigger pages that fill the screen when you hide the controls; no repeated date outside the page; the cover no longer covers the title; double-tap to zoom.",
        "New Auto Play: tap ▶ and each page stays 3 / 5 / 10 seconds (5 by default); videos and voice notes play in order before the page turns. A touch pauses on the same page; at the end, replay from the start.",
        "Memory Studio: Change cover — any photo or video frame from the book.",
        "Sharing is one sheet: preview, the whole book or chosen pages, Export PDF. The interactive link needs a share server that isn't set up yet — nothing is uploaded.",
      ],
    },
  },
  {
    version: "10.97",
    date: "2026-12-03",
    zh: {
      title: "回忆书：把照片变成一本书",
      items: [
        "先尽情生活，再慢慢收藏。一段旅行或一段日子结束后，在书架点「＋ 回忆书」（或首页「把照片变成一本回忆书」），一次选好所有照片和视频。",
        "开铺手帐按拍摄日期分好章、每天排好几页，配上封面和日期，不用自己排版；照片一张都不会被删掉，视频单独一页、可以直接播放。",
        "做好后可以翻阅、改书名、换整体风格，也可以点任何一页补一句话、录一段声音。不写也没关系，这本书已经完整了。",
        "整理中可以随时取消，不会留下半本书或多余的文件；保存后它就是书架上的一本普通手帐。",
      ],
    },
    en: {
      title: "Memory books: your photos as a book",
      items: [
        "Live first, remember later. When a trip or a stretch of days is over, tap + Memory book on the shelf (or “Turn your photos into memories” on Home) and pick all the photos and videos at once.",
        "Capiday groups them by the day they were taken, lays out a few pages per day and adds a cover with the dates — no layout work. No photo is ever left out; each video gets its own page and plays right there.",
        "Then read it, rename it, change its look, or tap any page to add a line or a voice note. No need to — the book is already complete.",
        "You can cancel at any time and nothing half-made is left behind; once saved it's an ordinary journal on your shelf.",
      ],
    },
  },
  {
    version: "10.96",
    date: "2026-11-19",
    zh: {
      title: "选照片直接进相册，拍照单独一个按钮",
      items: [
        "在 iPhone App 里点「选照片（可多选）」或首页的「选今天的照片」，直接打开相册，可以多选，不再先弹出「照片图库 / 拍照 / 选取文件」。",
        "「今天怎么记？」的「也可以」一行新增「拍照」，点了直接打开相机；拍好的照片和相册照片走同一套排版和保存。",
        "需要从「文件」选图时，点「选照片」下面那行小字。取消相册或相机都会回到原来的地方，什么都不会丢。",
        "日历里还没有记录的月份，Captain 会坐在日期下面陪着你：「这个月还安安静静的。」",
      ],
    },
    en: {
      title: "Photos open your library; Take Photo has its own button",
      items: [
        "In the iPhone app, Choose photos and Home's photo button open your photo library straight away (several at once) — no more Photo Library / Take Photo / Choose Files menu first.",
        "How shall we keep today? has a new Take Photo button in the Or row: it opens the camera at once, and the photo goes through the same layout and saving.",
        "To pick from Files, tap the small line under Choose photos. Cancelling the library or the camera takes you back with nothing lost.",
        "In a Calendar month with nothing kept yet, Captain sits under the days: “This month is still quiet.”",
      ],
    },
  },
  {
    version: "10.95",
    date: "2026-11-19",
    zh: {
      title: "打字时输入框不再被键盘挡住",
      items: [
        "在「写字 · 改字体」里打字时，即使 App 没能测到键盘的位置，也会马上收起大预览，把输入框放在键盘上方，你能看到自己在打什么。",
        "面板标题和「完成」固定在顶部，往下滑设置时也不会滑出屏幕。",
        "设置 → 测试记录里新增「键盘诊断」：打开后打字时屏幕顶部会有一行小字，截图发给我们就能看到问题在哪。",
      ],
    },
    en: {
      title: "The keyboard no longer hides what you type",
      items: [
        "In Words & type, the big preview steps aside and the field sits above the keyboard as soon as you start typing — even when the app can't measure where the keyboard is.",
        "The title and Done stay at the top of the panel while you scroll the settings below.",
        "Settings → Test log has a new keyboard check: while you type, a small line at the top shows where the keyboard is — a screenshot of it helps us find the problem.",
      ],
    },
  },
  {
    version: "10.94",
    date: "2026-11-19",
    zh: {
      title: "日历和集章合在一起",
      items: [
        "日历现在就是看整月的地方：有照片的日子是一枚圆形照片章，写了字的日子是一圈朱砂描边，没记的日子只是安静的数字。",
        "首页的集章卡还在；点「看整月」直接打开日历的这个月，不再跳到另一个集章页。",
        "月份下方写着这个月留下了几天；点有记录的日子打开那一天，点空着的日子可以补记。",
        "删掉或搬走的页面，在原来的日子留下一圈虚线空章，不显示已删的内容。",
        "集章卡的说明改成「记下一天，就留下一枚小印记。」照片墙和搜索不变。",
      ],
    },
    en: {
      title: "Calendar and stamps, together",
      items: [
        "The Calendar is now where you see the whole month: a day with your photo is a round photo stamp, a day you wrote is a thin cinnabar ring, and the other days are quiet numbers.",
        "The stamp card stays on Home; See the month opens the Calendar on this month instead of a separate stamps page.",
        "Under the month it says how many days you kept. Tap a kept day to open it, or a quiet day to add a page.",
        "A page you deleted or moved leaves a dashed empty stamp on its old day — never what was deleted.",
        "The stamp card now reads “Each day you keep leaves a little mark.” The photo wall and search are unchanged.",
      ],
    },
  },
  {
    version: "10.93",
    date: "2026-11-19",
    zh: {
      title: "认识 Captain 更简单",
      items: [
        "第一次见到 Captain 时只需要决定一件事：「让 Captain 加入」或「以后再说」。不用再选陪伴方式，也不用先起名字，名字默认是 Captain，之后可以在设置里改。",
        "Captain 加入后安静地陪着你；点一下它会眯眼笑一下，再打开 Captain 的小角落。",
        "设置里用一个「允许 Captain 主动打招呼」开关代替原来的安静 / 温柔 / 互动，默认关闭，只管 App 里的主动问候。",
        "你之前保存过的 Captain 开关、名字、装扮和主动打招呼都保留。Captain 暂时不会读你以前的页面；以后会在具体某一页里由你点「让 Captain 回应这一页」。",
      ],
    },
    en: {
      title: "Meeting Captain is simpler",
      items: [
        "The first time you meet Captain there is one choice: Welcome Captain, or Maybe later. No modes to pick and no name to type — it's Captain, and you can rename it in Settings.",
        "Once Captain joins it keeps you quiet company; tap it for a little eyes-closed smile, then Captain's corner opens.",
        "Settings has one switch, Let Captain say hello first, instead of Quiet / Gentle / Interactive. It's off by default and only covers hellos inside the app.",
        "What you saved before — Captain on or off, its name, its look and saying hello first — is kept. Captain doesn't read your earlier pages for now; later you'll tap “Let Captain respond to this page” on a page you choose.",
      ],
    },
  },
  {
    version: "10.92",
    date: "2026-11-18",
    zh: {
      title: "Captain 换成原图",
      items: [
        "Captain 的插画全部换成画师的原图：欢迎卡片上趴在卡片边、首页探头、眯眼笑、头像、帽子和毛线球、玩毛线球的四帧、每周回看，画面更完整也更清楚。",
        "欢迎卡片上，卡片边缘正好落在 Captain 两爪之间的胸毛下沿，两只爪子搭在卡片前面。",
      ],
    },
    en: {
      title: "Captain's original artwork",
      items: [
        "Captain now uses the artist's original files everywhere: the card-edge peek on the welcome card, Home, the smile, the avatar, the hat and yarn ball, the four yarn frames and the weekly recap — fuller and sharper.",
        "On the welcome card the card's edge now runs along the chest fur between Captain's paws, so both paws rest in front of the card.",
      ],
    },
  },
  {
    version: "10.91",
    date: "2026-11-18",
    zh: {
      title: "Captain 全部换成插画",
      items: [
        "首页的 Captain 换成插画：从今天的卡片上沿探出头来，点一下会眯眼笑一下，再打开 Captain 的小角落。眼睛不再跟着手指转。",
        "Captain 面板、书架、设置里的 Captain 都换成了插画；装扮里可以选「不戴帽」「柠檬帽」「毛线球」，默认不戴帽。",
        "玩耍换成插画动画：点一下播放一轮，停在最后一帧，再点一下重播。不戴帽时 Captain 会抱住心形小抱枕；戴上柠檬帽后，它会拍拍毛线球。",
        "每周回看：首页的这一周卡片上，Captain 在低头看手帐；点开回看页，Captain 趴在画册旁边看着你。",
      ],
    },
    en: {
      title: "Captain, illustrated everywhere",
      items: [
        "On Home, the illustrated Captain looks over the top of today's card; tap and it closes its eyes for a smile, then Captain's corner opens. Its eyes no longer follow your finger.",
        "Captain's panel, the shelf and Settings show the illustrated Captain too. Looks offers No hat, Lemon hat and Yarn ball; no hat is the default.",
        "Play is now illustrated: one tap plays one round and stays on the last frame; tap again to replay. With no hat Captain hugs a little heart cushion; in the lemon hat it bats the yarn ball.",
        "Weekly recap: on Home's week card Captain is reading the journal; open the recap and Captain is lying by an album, looking at you.",
      ],
    },
  },
  {
    version: "10.90",
    date: "2026-11-18",
    zh: {
      title: "新手引导更顺手",
      items: [
        "欢迎卡片上，Captain 趴在卡片上沿，两只前爪搭在边上，头和耳朵露在上面，下面留出完整的位置给文字。",
        "照片那一步只亮出「选今天的照片」：直接点它就会打开选图，不用再找「下一步」；选好照片就接着做这一页，取消选图则引导继续往下走。提示卡保留说明和「跳过」。",
        "「今天怎么记？」里选中的方式改成细细的橄榄绿边框和浅绿底色，不再有两层粗边框。",
        "引导步骤卡左上角的小头像换成笑眯眯的 Captain，整张脸完整地放在圆形底里，耳尖和两侧留了一点空隙。",
      ],
    },
    en: {
      title: "A smoother first-time guide",
      items: [
        "On the welcome card, Captain lies across the card's top edge with both front paws resting on it, head and ears above, leaving the card clear for the words.",
        "The photo step highlights only Choose today's photos: tap it and the photo picker opens — no Next to look for. Pick photos to carry on making the page; cancel and the guide continues. The tip keeps its words and Skip.",
        "In How shall we keep today?, the chosen way now has a thin olive line and a light green wash instead of two thick borders.",
        "The little avatar on the guide's step cards is now the smiling Captain, whole and centred in its round disc, with a little room around the ear tips and sides.",
      ],
    },
  },
  {
    version: "10.89",
    date: "2026-11-18",
    zh: {
      title: "更多地方换成插画 Captain",
      items: [
        "首页新手引导里，Captain 坐着抬头跟你打招呼，邀请你做第一页时它会笑眯眯的；引导小卡片上的小头像也换成了插画。",
        "做完第一页的完成卡、Captain 开场介绍、保存后的小章，都换成了插画 Captain。",
        "阅读页「听听 Captain 怎么说」按钮和 Captain 的回复卡片也换成了插画，同一页不会再同时出现两种 Captain。",
        "首页、Captain 面板、书架、设置、装扮和 Playroom 里的 Captain 暂时不变，等柠檬帽等装扮的插画定下来再换；你选的装扮都保留着。",
      ],
    },
    en: {
      title: "More of the illustrated Captain",
      items: [
        "In Home's first-time guide, Captain sits up to say hello and smiles when inviting you to make your first page; the little avatar on the guide cards is illustrated too.",
        "The first-page card, Captain's introduction and the little stamp after saving now show the illustrated Captain.",
        "In the reader, “What does Captain think?” and Captain's reply show the illustrated Captain, so one page never shows two different Captains.",
        "Captain on Home, in Captain's panel, on the shelf, in Settings, Looks and the Playroom stays as it is until the lemon hat and other looks are illustrated; your chosen look is kept.",
      ],
    },
  },
  {
    version: "10.88",
    date: "2026-11-18",
    zh: {
      title: "水彩植物与 Captain 插画",
      items: [
        "装饰换成已确认的水彩插画：小枝叶、小果枝、白色小花，每张都只在清晰的尺寸内显示；以前那套扁平的线条植物不再使用。",
        "Captain 有了正式的插画形象——灰色长毛、琥珀色眼睛：邀请卡上它坐在书旁，第一次盖章时它会帮你按下印章，这个月还没有章时它坐在小印章旁陪你。",
        "首页更克制：日期旁一小枝叶子（今天照片多时就不放），集章卡角落一枝小果枝，其他卡片保持干净；月令集章页只有一个很淡的白花枝角落和很轻的纸纹。",
        "Captain / My Cat 默认书封换成 Captain 坐在书旁的插画，My Days 有一小枝淡淡的叶子；Travel Notes 的白花等高清图到了再加。",
      ],
    },
    en: {
      title: "Watercolour plants and Captain",
      items: [
        "Decorations are now the approved watercolour illustrations — small sprigs, a berry branch, tiny white blossoms — each shown only at a size where it stays sharp; the old flat line plants are gone.",
        "Captain has an illustrated look — grey, long-haired, amber eyes: sitting by the books on the invitation, pressing the stamp with you on your first stamp, and keeping you company in a month with no stamps yet.",
        "Home is more restrained: one small sprig by the date (left out when today already has many photos) and one berry branch on the stamp card; the Stamps page has only a faint white-blossom corner and a light paper grain.",
        "The Captain / My Cat cover now shows Captain sitting by the books, and My Days a faint sprig; Travel Notes gets its white blossom once the hi-res art arrives.",
      ],
    },
  },
  {
    version: "10.87",
    date: "2026-11-18",
    zh: {
      title: "树叶和梅花",
      items: [
        "首页的日期旁多了一枝秋天的树叶和小红果。",
        "集章卡角落有一枝梅花，「这一周」（没有照片时）有一小枝竹青叶子，页尾也换成了一小枝叶子。",
        "月令集章页的右上角有树枝，右下角有梅花。",
        "装饰只是点缀：不会挡住文字和按钮，不会出现在你的手帐页面、书封和导出的图片里。",
      ],
    },
    en: {
      title: "Leaves and plum blossom",
      items: [
        "An autumn branch with little red berries now sits beside today’s date on Home.",
        "The stamp card has a sprig of plum blossom, This week (without photos) a small green leaf sprig, and the end of Home a little sprig too.",
        "The Stamps page has a branch at the top and plum blossom at the bottom.",
        "They are only decoration: they never cover words or buttons, and never appear on your journal pages, covers or exported images.",
      ],
    },
  },
  {
    version: "10.86",
    date: "2026-11-18",
    zh: {
      title: "更像一本手帐的字体",
      items: [
        "首页的大日期、「今天已经记下来了」、「今天的故事」、月份和「这一周」的那一句，改用更轻、更优雅的宋体气质，不再靠粗体。",
        "按钮、底部栏、设置、编辑工具和小字继续用清楚的无衬线字体。",
        "你自己在页面里选的字体和以前的页面都不变。",
        "小屏幕或字放大时，集章卡的月份不再被挤掉。",
      ],
    },
    en: {
      title: "Type that reads like a journal",
      items: [
        "Today’s big date, the title, section titles, the month and the week’s line now use a lighter, more editorial serif instead of heavy bold.",
        "Buttons, the tab bar, settings, editor tools and small text stay in a clear sans-serif.",
        "Fonts you chose on your own pages, and your earlier pages, are unchanged.",
        "On small screens or with bigger text, the stamp card’s month is never cut off.",
      ],
    },
  },
  {
    version: "10.85",
    date: "2026-11-18",
    zh: {
      title: "新的样子：印章、竹青和守册猫 Captain",
      items: [
        "集章卡上的章改成白底朱砂描边的印章，像真的盖在纸上；刚盖下去那一下是实心的，随后落成描边。",
        "「这一周」换成浅竹青色的回看卡；说明文字换成更清楚的暖灰色，标题用更好读的宋体。",
        "集章卡详情页的大标题就是月份（例如「十一月」），小字写「月令集章」。",
        "Captain 现在是守册猫：首页写着「Captain 在帮你看着这本册子」，打开先看到今天的提醒和回看，聊天放在下面。",
        "每个月的第一枚章，Captain 会来帮你按一下；之后每周最多再来两次，其余时候只盖章。",
        "新建手帐可以选三个新的封面：旅行笔记、日常、Captain。",
      ],
    },
    en: {
      title: "A new look: seals, bamboo green and Captain, your little keeper",
      items: [
        "Stamps are now outlined cinnabar seals on warm paper, like a real chop; the moment you press one it is solid, then it settles.",
        "This week is a light bamboo-green card; secondary text is a clearer warm grey, and titles use a calm serif.",
        "The stamp card page is titled with the month (for example “November”).",
        "Captain is your little keeper now: Today says “Captain is keeping an eye on your little book”, and opening it shows today’s nudge and a look back first, with chat below.",
        "Captain comes to help press the first stamp of every month, and at most twice more a week; otherwise it’s just the stamp.",
        "Three new covers for new journals: Travel Notes, Everyday and Captain.",
      ],
    },
  },
  {
    version: "10.84",
    date: "2026-11-18",
    zh: {
      title: "集章卡、首次盖章、这一周，首页只留一个主要动作",
      items: [
        "记下一天，就在这个月的集章卡上盖一枚章：有照片用你的照片，只写了字用第一个字。同一天记几页都只算一枚，补记的日子也一样盖章。",
        "章只会变多：把那天的页面删掉，章还留着，变成只写日期的空章（不会显示已删的内容）。没记的日子只是空着。",
        "首页「看整张」打开集章卡，可以翻到以前的月份，点一枚章打开那一天。",
        "这一周有记录时，首页出现「这一周，你留下了几个小日子」，点开看这一周的照片和一句话。",
        "首页还没记的时候只有一个主按钮「选今天的照片」，自己写、手绘、更多方式、补记昨天收成一行小按钮；记过以后先看到今天这一页和「再加一页」。",
        "某一天第一次记下来时，屏幕下方会轻轻盖上一枚章：「今天，也留下来了。」几秒后自己消失，不用点。同一天再记、修改、恢复备份都不会再出现。",
        "首页不再有「今天的小计划」和「我的习惯」；以前写下的计划仍保存在手帐里，没有删除。",
      ],
    },
    en: {
      title: "A stamp card, a first stamp, this week, and one main action on Today",
      items: [
        "Each day you keep gets a stamp on this month's card: your photo, or the first letter you wrote. Several pages on one day are still one stamp; days you fill in later get one too.",
        "Stamps only add up: delete a day's pages and its stamp stays as a date-only stamp (nothing of the deleted pages shows). Days you skip just stay blank.",
        "See the card from Today, page back to earlier months, and tap a stamp to open that day.",
        "When this week has a kept day, Today shows \"This week, you kept N little days\" — tap it to see the week's photos and a line you wrote.",
        "Before you keep anything today there is one main button, Choose today's photos; Write, Draw, More ways and Yesterday are a row of small buttons. Once today is kept, its page comes first, with Add another page.",
        "The first time a day is kept, a stamp is pressed on softly at the bottom of the screen: \"Another little day, kept.\" It fades by itself; nothing to tap. Another page, an edit or a restore never shows it again.",
        "Today no longer shows Today's little plans or My habits; plans you wrote before are still kept in your journal.",
      ],
    },
  },
  {
    version: "10.83",
    date: "2026-11-18",
    zh: {
      title: "首页「照片手帐」用你自己的照片",
      items: [
        "首页「照片手帐」卡片上的两张照片，现在是你手帐里最新的两张照片，下面写着它们那天的日期。",
        "只用已经保存的手帐页里的照片；在照片墙里隐藏的照片不会出现在这里。",
        "还没有自己的照片时，用 App 自带的照片素材，每天换一组。",
      ],
    },
    en: {
      title: "Your own photos on Today's Photo Journal card",
      items: [
        "The two photos on the Photo Journal card on Today are now the two newest photos in your journal, with the date they were kept.",
        "Only photos on saved pages are used; photos you hid on the photo wall never show here.",
        "Before you have photos of your own, it shows photos from the app's library — a different pair every day.",
      ],
    },
  },
  {
    version: "10.82",
    date: "2026-11-18",
    zh: {
      title: "「存成图片」直接存进照片",
      items: [
        "阅读器「···」→「把这一页存成图片」：在 iPhone App 里直接存进「照片」，存好后提示「已保存到照片」，不再弹出分享面板。图片和以前一样是 2160 × 2700 的 PNG，不压缩。",
        "第一次存时 iPhone 会问能不能「添加到照片」；不允许的话会说明没有保存，可以点「去设置」打开。保存失败会说明原因，不会显示「已保存」。",
        "「分享这一页」照旧打开分享面板，分享的是同一张图片。",
      ],
    },
    en: {
      title: "Save as image goes straight to Photos",
      items: [
        "Reader ··· → Save this page as an image: in the iPhone app it now goes straight into Photos and says \"Saved to Photos\" — no share sheet. The image is the same 2160 × 2700 PNG as before, not compressed.",
        "The first time, iPhone asks whether Capiday may add to Photos. If not allowed, you're told nothing was saved, with a button to open Settings. If saving fails you're told why — never \"saved\".",
        "Share this page still opens the share sheet, with the same image.",
      ],
    },
  },
  {
    version: "10.81",
    date: "2026-11-18",
    zh: {
      title: "直接打开相册或相机，照片配文回来了",
      items: [
        "「添加照片」最上面有两个入口：「从相册选择」在 iPhone App 里直接打开照片图库，可以一次选好几张，按你选的顺序放进来；「拍一张照片」直接打开相机。都不再弹出英文的「Photo Library / Take Photo / Choose Files」菜单。取消或不允许相机，草稿都不会变。",
        "选中一张照片，工具栏第一个是「配文」：给这张照片写一句，显示在它下面、只跟着这张照片；几张照片各写各的，可以改、可以「删除配文」。和「今天的故事」里「给这张写字」是同一份文字，以前写过的配文都还在。",
        "「编辑图片」顶部的「跳过 / 编辑图片 / 完成」不再顶到状态栏里，标题居中，「跳过」更好点；手绘、裁剪画面、照片素材这几个全屏页面也用同一套安全区规则。",
        "修好：在「文字」里打完字直接点「完成」，第一下有时没反应。",
      ],
    },
    en: {
      title: "Straight to your photos or the camera — and photo captions are back",
      items: [
        "Add a picture now starts with two ways in: From your photos opens your photo library straight away in the iPhone app (pick several, they come in the order you picked), and Take a photo opens the camera. No more \"Photo Library / Take Photo / Choose Files\" menu. Cancelling, or not allowing the camera, leaves your draft as it was.",
        "Select a photo and the first tool is Caption: a line for that photo, shown under it and kept with it. Each photo has its own; edit it or Remove caption. It's the same words as \"Words for it\" in Today's story, so captions you wrote before are all still there.",
        "Edit photo's Skip / title / Done no longer sit under the status bar; the title is centred and Skip is easier to tap. Drawing, Crop and the photo library pages follow the same safe-area rule.",
        "Fixed: tapping Done right after typing in Text sometimes needed a second tap.",
      ],
    },
  },
  {
    version: "10.80",
    date: "2026-11-18",
    zh: {
      title: "写一句、说一句，翻照片时也能听",
      items: [
        "首页「自己写」：打开就能写，也能录一段声音、加几张照片，下面直接出现这一页的样子，保存到你选的日期。",
        "首页每天有一个「每日一问」：可以「写一句」或「说一句」，不喜欢就「换一题」。题目会作为小字放在页面上，你写的和说的是主角，原样保存，中英文混着写也没问题。",
        "录音先试听：录完可以听一遍、重录，满意了再「用这段」。第一次点「说一句」时 iPhone 才会问麦克风；不允许也照样可以写字、放照片。",
        "照片墙里点开一张照片，能看到它当时的那句话，录音可以直接点播；还可以「补一句」或「补段声音」，会写回原来那一页、就在这张照片下面。一页有几张照片时，补记只跟着你正在看的那张。",
        "每日提醒：在设置里打开时先选时间，iPhone 再问能不能发通知。每天最多一条；当天已经保存了一篇就不再提醒；点通知直接进入快速记录，没写完的草稿还在。通知里只有一句固定的话，不会出现你的手帐内容。",
      ],
    },
    en: {
      title: "Write a line, say it — and listen while looking back",
      items: [
        "Write freely on Today: start typing right away, or add a voice note and a few photos; the page appears below as you go and saves to the date you choose.",
        "A Daily prompt on Today each day: Write a line or Say it, or tap Another one. The question sits on the page in small type; your words and voice are the page, kept exactly as they are — mixing languages is fine.",
        "Listen before keeping: after recording, play it back or record again, then Use this. iPhone asks for the microphone the first time you tap Say it; without it, words and photos work as usual.",
        "On the photo wall, open a photo to see the line written with it and play its voice note right there; Add a thought or Add a voice note goes back to the same page, under that photo. With several photos on a page, it stays with the one you're looking at.",
        "Daily reminder: turning it on in Settings first asks for a time, then iPhone asks about notifications. At most one a day, none once you've saved a page that day; tapping it opens a quick record with any unsaved draft still there. The notification is one fixed line — never anything from your journal.",
      ],
    },
  },
  {
    version: "10.79",
    date: "2026-11-18",
    zh: {
      title: "先选放进哪本手帐，页面背景更好找",
      items: [
        "首页「照片手帐」选完照片后，会先问「这页放进哪本手帐？」：按书架顺序列出，点了才进编辑器，不会替你选。关掉也没关系，选好的照片还在，再点「照片手帐」就回来。只有一本手帐时直接进入；还没有手帐时先建一本，建好照片接着放进去。",
        "编辑器顶部的「放进 · 手帐名」随时可以换一本：照片、文字、日期、排版和背景都保留。名字太长会省略，箭头和日期一直看得到。",
        "从某本手帐里新建一页，自动放进这本；编辑以前的页时，顶部显示它真正所在的手帐。换到另一本时是把这一页移过去，不是复制，原来的手帐不再显示它。",
        "「自定义」里新增「页面背景」，和「添加照片」里的「换个页面背景」是同一个：先预览，点「应用」才换，点「取消」什么都不变，只影响当前这一页。",
        "修好：关掉面板时偶尔误弹「写字 · 改字体」。",
      ],
    },
    en: {
      title: "Choose the journal first; page backgrounds are easier to find",
      items: [
        "Photo journal on Home now asks which journal the page is for after you pick photos — in your shelf's order, nothing chosen for you. Close it and your photos are kept; tap Photo journal again to carry on. With one journal you go straight in; with none, you make one first and the photos go right in.",
        "Goes into · journal at the top of the editor can be changed any time; photos, words, date, layout and background all stay. Long names are shortened; the arrow and the date stay in view.",
        "A new page started inside a journal goes into that journal; an older page shows the journal it is really in. Moving it moves that same page — it isn't copied, and the old journal no longer shows it.",
        "Customize now has Page background — the same sheet as Change page background under Add a picture: preview first, Apply to change it, Cancel to leave the page as it was. Only the page you're on changes.",
        "Fixed: Words & fonts sometimes opened by mistake when a sheet was closed.",
      ],
    },
  },
  {
    version: "10.78",
    date: "2026-11-15",
    zh: {
      title: "照片墙可以整理了，备份更放心",
      items: [
        "照片墙「管理」：隐藏不想放的照片（手帐里的照片不变）、随时恢复；可以按时间，也可以按自己的顺序排；在阅读器「···」里把整页手帐「贴到照片墙」。",
        "阅读器「···」新增：把这一页存成图片、分享这一页、把这一页存成 PDF，以及整本书 PDF。图片是高清的 2160 × 2700，只有这一页本身。",
        "iPhone App 里可以自动备份到你自己的 iCloud：每天最多一次，存好前会逐个文件检查，设置里能看到最近一次和是否已上传；也可以从 iCloud 恢复（照样先看对比、再确认，7 天内可撤销）。",
        "照片和视频超过 100 MB 也能备份了：会存成一个 .capiday 文件，恢复时同样支持。",
        "杂志封面的标题跟随你选的字体（新建的手帐，以及你选过字体的手帐）；以前的手帐不会自己变样。",
        "备份更稳：太大、恢复不了的备份不会生成；存到「我的 iPhone › 开铺手帐」时会提醒它会随 App 一起删除；恢复后封面照片保持不变。",
      ],
    },
    en: {
      title: "Curate your photo wall; safer backups",
      items: [
        "Photo wall Manage: hide photos you'd rather not show (the photos in your journal stay), bring them back any time; by date or in your own order; put a whole page on the wall from the reader's ···.",
        "Reader ···: save this page as an image, share it, save it as a PDF, or the whole book as a PDF. The image is 2160 × 2700, just the page itself.",
        "In the iPhone app, automatic backups to your own iCloud: at most once a day, every file checked first; Settings shows the last one and whether it uploaded; restore from iCloud with the same preview, confirm and 7-day undo.",
        "More than 100 MB of photos and videos can be backed up now, as one .capiday file, and restored the same way.",
        "Magazine cover titles follow the font you chose (new journals, and journals you picked a font for); older journals keep their look.",
        "Steadier backups: a backup too large to restore is never made; saving to On My iPhone › Capiday warns it's deleted with the app; covers keep their photos after a restore.",
      ],
    },
  },
  {
    version: "10.77",
    date: "2026-11-15",
    zh: {
      title: "书架更可靠：首页顺序、日期和几处小问题",
      items: [
        "首页「我的手帐」显示书架上的第一本；写一页、改封面都不会让它换位置。在书架上把一本往前放，首页也跟着变。",
        "「X 月 X 日更新」按手机上的日期算：晚上写的一页不会再显示成第二天（以前用的是世界标准时间）。记录的日期本身一直没有变。",
        "删掉「我的手帐」后再新建的一天，会记进书架上还在的手帐，不会落到一本不存在的书里。",
        "还没保存完的页（写到一半关掉 App）也会出现在书本页的列表里，和「1 天 · 1 页」一致。",
        "不能删除的书不再先给「删除」按钮，而是直接说明原因；在书架「···」里改完名字，弹层会关掉；在阅读器封面上改完，仍留在阅读器里。",
        "按标签筛选时，「往前放 / 往后放」按你看得见的书移动。",
      ],
    },
    en: {
      title: "A steadier shelf: Home's order, dates and a few small fixes",
      items: [
        "Home's My Journals shows the shelf's first journal; writing a page or changing a cover never moves it. Move a journal earlier on the shelf and Home follows.",
        "\u201cUpdated on …\u201d uses your phone's calendar: a page written in the evening no longer shows as the next day (it used UTC). The record's own date never changed.",
        "After deleting My Journal, a new day goes into a journal still on the shelf, not into one that no longer exists.",
        "A page not yet saved (the app closed mid-page) is listed on its journal's page too, matching \u201c1 day · 1 page\u201d.",
        "A journal that can't be deleted says why instead of offering Delete first; after renaming from the shelf's ···, that sheet closes; editing from the reader's cover keeps you in the reader.",
        "With a tag filter on, Move earlier / later moves past the journals you can see.",
      ],
    },
  },
  {
    version: "10.76",
    date: "2026-11-15",
    zh: {
      title: "从哪本手帐写，就只看到这本手帐",
      items: [
        "新手帐里点「记录新的一页」，编辑器只显示这本手帐的页（第 1 页 · 共 1 页），不会再看到同一天其他手帐的页。",
        "页码、下面的页面条、「整理」、合并、删除、移到另一页、上下移动，都只算这本手帐的页；其他手帐的页不动。",
        "删掉这本手帐在这一天的最后一页，不会清空这一天，其他手帐的页都还在。",
        "写完或什么都不写就返回，都回到这本手帐的页面，不是整个书架。",
        "从首页、日历按天打开时照旧显示这一天的全部页。已有的页和归属一点没改。",
      ],
    },
    en: {
      title: "Write from a journal, see only that journal",
      items: [
        "“Write a new page” in a new journal shows only that journal's pages (page 1 of 1), not the other journals' pages from the same day.",
        "Page numbers, the page strip, Arrange, merge, delete, move to another page and move up/down count only that journal's pages; other journals' pages stay put.",
        "Deleting this journal's last page of the day doesn't clear the day: the other journals' pages are still there.",
        "Done, or back without writing, returns to that journal's page, not the whole shelf.",
        "Opening a day from Home or the calendar still shows all of that day's pages. No existing page or journal assignment was changed.",
      ],
    },
  },
  {
    version: "10.75",
    date: "2026-11-15",
    zh: {
      title: "书脊上的名字和标点都对了",
      items: [
        "书架上的书脊改成真正的竖排：中文标点（！？：，。「」——……）用竖排的样子和位置，不会挤在角落或被切掉。",
        "中文书名里的半角「!?」立着写，一两位数字横着并排；英文像印刷书脊一样横躺。",
        "名字太长时，在完整的字后面接「…」，不会出现半个字，也不会为了塞下而把字缩得很小。",
        "一层放 5 本时，窄一点的手机上也都在书架上。",
        "书架卡片和首页卡片上的名字最多两行；书本页上显示完整的名字。",
      ],
    },
    en: {
      title: "Names and marks on the spines, done right",
      items: [
        "Spines on the shelf are real vertical text now: Chinese marks (！？：，。「」——……) take their vertical form and place, never squeezed into a corner or cut.",
        "Half-width !? stand upright in a Chinese name, one or two digits sit side by side; English lies sideways like a printed spine.",
        "A name too long for its spine ends with … after a whole character — never half a character, and the type is not shrunk to squeeze it in.",
        "Five books on a row stay on the shelf on narrower phones too.",
        "Names on the shelf card and Home's card take at most two lines; the book's page shows the whole name.",
      ],
    },
  },
  {
    version: "10.74",
    date: "2026-11-15",
    zh: {
      title: "封面在每个地方都一样",
      items: [
        "新建手帐本时，封面风格的小图和上面的大预览一定是同一张照片；以前输入名字后，小图还停在旧照片（例如「植物标本」小图是花束，大预览是樱花）。",
        "输入或修改名字不会再换掉封面照片；换封面风格时，大预览马上换成那个风格，不会留着上一个风格的照片。",
        "创建时会把封面上的示例照片和这本手帐一起保存：书本页、书架、首页、重新打开 App 后都是同一张。",
        "自己上传或选的封面照片永远优先，不会被模板的示例照片换掉。",
        "已有手帐本的封面不变。「四季流转」照旧跟着季节换照片。",
      ],
    },
    en: {
      title: "The same cover everywhere",
      items: [
        "When creating a journal, the style thumbnails and the large preview always show the same photo; a thumbnail used to keep an older photo after you typed the name (Herbarium: a bouquet in the thumbnail, cherry blossoms in the preview).",
        "Typing or changing the name never changes the cover photo; choosing another style changes the large preview at once, with nothing left from the previous style.",
        "The cover's example photos are kept with the journal when it is created: the book page, the shelf, Home and the App after reopening all show the same.",
        "Your own cover photo always comes first and is never replaced by a style's example.",
        "Existing journals keep their covers. Through the Seasons still changes with the season.",
      ],
    },
  },
  {
    version: "10.73",
    date: "2026-11-15",
    zh: {
      title: "封面：选什么就是什么，长名字也放得下",
      items: [
        "在「选择封面」里看到的照片，就是创建后封面上的照片；以前点「创建」后，示例照片会换成另一张（例如「毛孩子名牌」里的狗狗）。",
        "封面上的示例照片会注明是示例；想用自己的照片，在「封面照片」里换。",
        "手帐本名字很长时，每种封面都会自动换行、必要时把字缩小，整个名字都能看到，不会被裁掉、压到装饰，也不会只剩一个字掉到下一行。名字特别长时才会用「…」。",
        "日系杂志封面：长的中文名字竖排成两三列；英文或中英混合的名字横排在照片下方。",
        "新建手帐本的封面字体默认是黑体；已有手帐本的字体不变，也可以随时换别的字体。",
      ],
    },
    en: {
      title: "Covers: what you pick is what you get, and long names fit",
      items: [
        "The photo you see in Choose a cover is the one the journal keeps; after Create, the example photo used to change (for example the dog on Pet tag).",
        "An example photo on a cover is marked as an example; to use your own, change it under Cover photo.",
        "A long journal name wraps and, if needed, gets smaller on every cover, so the whole name shows — never cut off, over a decoration, or with one character alone on a line. Only a very long name ends with “…”.",
        "Japanese magazine cover: a long Chinese name takes two or three columns; an English or mixed name runs across under the photo.",
        "New journals start with the Sans (黑体) cover font; existing journals keep theirs, and you can change it any time.",
      ],
    },
  },
  {
    version: "10.72",
    date: "2026-11-15",
    zh: {
      title: "「写一页」写进你点的那本手帐",
      items: [
        "在我的手帐本里点某一本的「写一页」或「添加一页」，会打开这本手帐的一张新页；以前会打开今天已经写好的那一天，还把整天移进了这本手帐。",
        "今天别的手帐里写好的页一页都不动，保存后这一页只出现在你点的那本手帐里。",
        "什么都没写就返回，不会留下空白页，也不会改动原来的内容。",
        "从书架写一页，不会改变首页「只写几句话」默认写进的手帐。",
        "如果之前有一天被移到了别的手帐：打开那一天，选中封面，在「页面信息」里把「记到」改回原来的手帐。App 不会自动改。",
      ],
    },
    en: {
      title: "Write a page goes into the journal you tapped",
      items: [
        "Write a page / Add a page on a journal now opens a new page in that journal; it used to open today's existing day and move the whole day into that journal.",
        "Pages already written today in other journals stay as they are; the new page shows only in the journal you tapped.",
        "Going back without writing leaves no blank page and changes nothing.",
        "Writing from the shelf no longer changes which journal Home's Just write uses.",
        "If a day was moved before: open it, select the cover, and set In back to its journal under Page details. The app does not change it for you.",
      ],
    },
  },
  {
    version: "10.71",
    date: "2026-11-15",
    zh: {
      title: "双击就能改字、封面字体看得见",
      items: [
        "在纸上双击文字框，就直接开始改字；以前在「只写几句话」的页面上，双击后光标会跑到这一页的正文里。",
        "弹窗里的「保存」「创建」「开始写」等按钮，和下面的「取消」一样大，不再显得很小。",
        "手帐本的封面字体加了「黑体」「宋体」；每种字体都用它自己的样子显示，点一下封面预览马上变化，取消就不改。",
        "杂志类封面用的是固定的标题字体，选字体时会说明这一点。",
      ],
    },
    en: {
      title: "Double-tap to edit, see the cover fonts",
      items: [
        "Double-tap a text box on the paper to start typing in it; on a Just write page the caret used to jump to the page's words instead.",
        "Main buttons in sheets and dialogs (Save, Create, Start …) are now the same size as Cancel.",
        "Cover title fonts now include Sans and Serif; each choice is shown in its own face, the preview follows at once, and Cancel changes nothing.",
        "Magazine covers keep their own title type; the font list says so.",
      ],
    },
  },
  {
    version: "10.70",
    date: "2026-11-15",
    zh: {
      title: "编辑时的键盘和面板更稳定",
      items: [
        "关掉键盘后，新建手帐本和「查看更多封面」的弹窗会马上恢复正常高度，不再只占半屏、要滚一下才显示。",
        "新建手帐本和「写字 · 改字体」的面板顶部留出状态栏的位置，标题不再贴着时间和电量。",
        "「写字」时，输入框和「字体与样式 ›」都在键盘上方；键盘弹出时去掉了底部多余的空白。",
        "改字体时，「换照片 / 写文字 / 换个排版 / 保存」不会再浮在页面中间；正在改的字留在面板上方。关掉面板后，页面回到原来的位置。",
      ],
    },
    en: {
      title: "Steadier keyboard and panels while editing",
      items: [
        "After the keyboard closes, New journal and More covers go straight back to their full height — no more half-height dialog that needs a scroll.",
        "New journal and Write · Fonts keep clear of the status bar.",
        "While writing, the field and Fonts & style › stay above the keyboard; the empty room under the panel is gone while the keyboard is up.",
        "While styling words, Change photo / Write / Layout / Save no longer floats over the page; the words stay above the panel, and the page returns to where it was when the panel closes.",
      ],
    },
  },
  {
    version: "10.69",
    date: "2026-11-14",
    zh: {
      title: "文字框随手拖、默认黑体",
      items: [
        "新加的文字框不用先打字，按住拖就能移动；拖完可以直接接着打字。轻点仍然是放光标。",
        "「只写几句话」页上的标题和正文也能拖了：一拖就变成可以自由摆放的文字框，字都在；撤销可以回到原来的样子。",
        "新文字框默认用黑体，并且加粗一档。",
        "给 Captain 起名字等单行输入框，按键盘上的「完成」就会收起键盘。",
        "打字时，字体工具条停在键盘上方：iPhone App 里不再被键盘上方系统自带的那条输入栏挡住，固定链接里也不再被键盘挡住。",
      ],
    },
    en: {
      title: "Drag text boxes right away; Sans by default",
      items: [
        "A new text box moves as soon as you drag it, before typing anything, and you can keep typing after the drag. A tap still places the caret.",
        "On a Just write page the title and words can be dragged too: they become free text boxes with all their words; Undo brings the page back.",
        "New text boxes start in Sans, one step bolder.",
        "One-line fields such as Captain's name close the keyboard on Done.",
        "While you type, the type bar stays above the keyboard: in the iPhone app no longer under iOS's own bar over the keyboard, and in the pinned link no longer under the keyboard.",
      ],
    },
  },
  {
    version: "10.68",
    date: "2026-11-14",
    zh: {
      title: "打字时键盘不再挡住输入框",
      items: [
        "在纸上打字（尤其是新加的、位置靠下的文字框）时，纸会往上挪一点，正在写的那一行停在键盘和文字工具条上方；收起键盘后回到原位。",
        "首页「今天的计划」等页面里的输入框，会滚到键盘上方能看到的位置，小屏手机也一样。",
        "「新建手帐本」这类居中的对话框，打字时移到屏幕上方，可以在里面上下滚动。",
        "检查了 17 个能打字的地方（两种手机尺寸），现在都在键盘上方。",
      ],
    },
    en: {
      title: "The keyboard no longer covers what you type",
      items: [
        "Typing on the paper (especially a new, low text box): the paper slides up a little so the line stays above the keyboard and the text bar, and slides back when the keyboard closes.",
        "Fields in pages such as Home's plans scroll to where you can see them above the keyboard, on small phones too.",
        "Centred dialogs such as New journal move to the top while you type and scroll inside.",
        "17 places where you can type were checked on two phone sizes; all now stay above the keyboard.",
      ],
    },
  },
  {
    version: "10.67",
    date: "2026-11-14",
    zh: {
      title: "备份和恢复，一步一步说清楚",
      items: [
        "「备份我的手帐」先告诉你会备份什么（几本手帐、几天、几页，照片、视频、声音各几个，大约多大），以及不会备份什么。",
        "在 iPhone App 里点「选择保存位置」，用系统自己的「存储到文件」面板，推荐存到 iCloud 云盘或电脑。存好后系统会告诉 App，App 核对文件大小后才记为「系统已确认」；取消了就不记录。",
        "在浏览器里会下载文件，由你确认「我已存好」，设置里也会写明是你确认的。",
        "「从备份恢复」先说明：恢复会替换这台设备上现在的手帐（不是合并），7 天内可以撤销；然后才选择文件。空间不够时会直接说明，现在的手帐不会改动。",
      ],
    },
    en: {
      title: "Backup and restore, step by step",
      items: [
        "“Back up my journal” first shows what goes in (journals, days, pages, photos, videos, sounds, about how big) and what doesn't.",
        "In the iPhone app, “Choose where to save” opens the system's own Save to Files panel (iCloud Drive or a computer is best). The app hears back from the system and checks the file's size before calling it confirmed; a cancelled save records nothing.",
        "In a browser the file downloads and you confirm you kept it — Settings says it was you who confirmed.",
        "“Restore from a backup” first says it replaces the journal on this device (it doesn't merge) and can be undone for 7 days, then asks for the file. Not enough space is said plainly, and your journal stays as it was.",
      ],
    },
  },
  {
    version: "10.66",
    date: "2026-11-14",
    zh: {
      title: "录音、标题、字体面板：三处 iPhone 修复",
      items: [
        "新录的语音：在 iPhone 上改用系统原生的 AAC 格式录制，不再开回声消除；录完立刻放到页面上（波形稍后补上），播放器在真正出声前显示「准备中」而不是假装在播放。已有的录音不变。",
        "选中声音后点「标题」：输入框会停在键盘（含中文候选栏）上方，后面的编辑器不再跳动。",
        "「写字 · 改字体」：点「Aa 字体」或改字体、字号、颜色、对齐时，面板收成一条低矮的工具栏，上面直接看到真实页面的文字效果；点「✎ 写字」或把把手往上拖回到写字。",
      ],
    },
    en: {
      title: "Three iPhone fixes: voice notes, titles, the type sheet",
      items: [
        "New voice notes on iPhone are recorded in the system's own AAC format without echo cancellation, go onto the page at once (the waveform follows), and the player shows “starting” until sound really plays. Existing recordings are unchanged.",
        "A voice note's Title field now sits above the keyboard (and the Chinese candidate bar); the editor behind it no longer jumps.",
        "Words & type: tap “Aa Type” or change the font, size, colour or alignment and the sheet folds down to a low tool row, so you see the real page change above it; “✎ Write” or dragging the handle up goes back.",
      ],
    },
  },
  {
    version: "10.65",
    date: "2026-11-14",
    zh: {
      title: "从备份恢复更安全",
      items: [
        "恢复前先给你看备份里实际有几天、几页、多少照片/视频/声音，和现在对比；确认两次才开始。",
        "开始前会先保存正在编辑的内容，并给现在的手帐留一份快照；任何一步出问题都会停下，手帐和照片保持原样。",
        "恢复后 7 天内，可以在 设置 → 数据 里「撤销上次恢复」。同一份备份恢复两次，照片不会多存一份。",
        "每天自动留一份手帐数据快照（最多 3 份）：只含文字和排版，不含照片和视频，不能代替完整备份。",
      ],
    },
    en: {
      title: "Safer restore from a backup",
      items: [
        "Before a restore you see how many days, pages, photos, videos and sounds the backup really holds, next to what you have now — and you confirm twice.",
        "Anything you are editing is saved first and a snapshot of your journal is kept; if any step fails, it stops and your journal and photos stay as they were.",
        "For 7 days you can Undo the last restore in Settings → Data. Restoring the same backup twice never stores a photo twice.",
        "A daily journal snapshot is kept (up to 3): words and layouts only, no photos or videos — not a replacement for a full backup.",
      ],
    },
  },
  {
    version: "10.64",
    date: "2026-11-14",
    zh: {
      title: "照片分组：合并、拆分、移到另一页",
      items: [
        "页面目录里点「选择」，勾几页就能「合并」成一页（照片、文字、贴纸、声音都带过去，标题变成一个文字框），或一起删除。",
        "选中一张照片，「移到…」可以把它（连同说明）移到另一页、单独成一页，或者「从这张起分成新的一页」。",
        "「顺序」里长按拖动或点 ‹ › 调整照片的先后；只改顺序，要不要按新顺序重新排版会先问你。",
        "每个操作都可以在提示里点「撤销」一步还原；照片和声音文件不会被复制或删除。",
      ],
    },
    en: {
      title: "Photo groups: merge, split, move to another page",
      items: [
        "In the page list, Select a few pages to Merge them into one (photos, words, stickers and sounds all come along; a title becomes a text box) or delete them together.",
        "Select a photo and Move to… another page, a page of its own, or Split from this photo.",
        "In Order, long-press and drag or tap ‹ › to change which photo comes first; you are asked before anything is laid out again.",
        "Each change can be undone in one tap from the note; photo and sound files are never copied or deleted.",
      ],
    },
  },
  {
    version: "10.63",
    date: "2026-11-14",
    zh: {
      title: "声音的三种外观，还能改标题",
      items: [
        "选中页面上的声音，底部有「播放 · 标题 · 外观」。",
        "外观有三种：简约（默认）、录音机、黑胶。换外观只改样子，声音文件、标题和时长都不变；换成大外观放不下时，会自动往上挪，整块留在纸上。",
        "简约外观的 20 根声波条按这段声音真实的大小画出来，播放到哪里就填色到哪里；三种外观都显示「0:12 / 0:48」这样的时间。",
        "录音机的磁带轮、黑胶唱片只在真正发出声音时才转；打开「减弱动态效果」后不转，时间照常走。",
      ],
    },
    en: {
      title: "Three looks for a sound, and its title",
      items: [
        "Select a sound on the page for Play · Title · Look.",
        "Three looks: Minimal (default), Recorder and Vinyl. Only the look changes — the sound file, title and length stay; a bigger look that would run off the page moves up to stay on it.",
        "Minimal's 20 bars follow the sound's real loudness and fill as it plays; every look shows the time, like 0:12 / 0:48.",
        "The reels and the record turn only while sound is really playing, and stay still with Reduce Motion (the time still runs).",
      ],
    },
  },
  {
    version: "10.62",
    date: "2026-11-14",
    zh: {
      title: "新手引导：Captain 带你认识首页",
      items: [
        "第一次打开开铺手帐时，Captain 会打个招呼，用三步带你看首页：选照片的大卡片、其他记录方式、底部的日历和书架。",
        "每一步都圈出真实的按钮，说明卡片放在旁边，不挡住按钮；随时可以跳过，选「我自己探索」也行。",
        "最后可以直接「开始我的第一篇」；第一页真正保存好之后，会出现一次「你的第一篇手帐完成啦！」。",
        "已经有手帐的老用户不会看到；想再看一次，在「设置 → 功能介绍」，重看不会创建任何内容。",
      ],
    },
    en: {
      title: "A first look around, with Captain",
      items: [
        "The first time you open Capiday, Captain says hi and shows Home in three steps: the photo card, the other ways to record, and Calendar and My Books.",
        "Each step rings the real button, with the note beside it, never over it. Skip any time, or choose I'll explore.",
        "At the end you can start your first page; once it is really saved, you see Your first page is done! once.",
        "If you already have pages you won't see it. Replay it from Settings → Feature tour; replaying makes nothing.",
      ],
    },
  },
  {
    version: "10.61",
    date: "2026-11-14",
    zh: {
      title: "日历里的一天：先读内容",
      items: [
        "点开日历里的一天，标题下面直接就是第 1 页，不用先翻过统计卡和目录。",
        "一天有两页以上时，右上角有「目录」：每页的缩略图、时间、照片数和所属的书；点一行跳到那一页，点 ↗ 全屏阅读。",
        "目录底部的「整理这一天」会打开页面管理，可以给这一天的页面排序。",
        "同一天的页面属于不同的书时，每页旁边会标出书名；每页的「···」里也有「全屏阅读」。",
      ],
    },
    en: {
      title: "A day in the Calendar: read first",
      items: [
        "Open a day in the Calendar and page 1 is right under the date — no stats card or list in front of it.",
        "With two or more pages, Contents at the top lists each page with a picture, time, photos and book; tap a row to jump there, or ↗ to read full screen.",
        "Tidy this day at the bottom of Contents opens the page manager to put that day's pages in order.",
        "When a day's pages belong to different books, each page shows its book; every page's ··· also has Read full screen.",
      ],
    },
  },
  {
    version: "10.60",
    date: "2026-11-14",
    zh: {
      title: "页面管理：自己决定页面顺序",
      items: [
        "阅读器右上角「···」第一项就是「管理页面」；书架上书的「···」里是「管理页面与顺序」。",
        "整本书的页面排成三列：可以按日期正序、日期倒序，或长按拖动、用 ↑ ↓ 自定义顺序；点「完成」才保存，「取消」什么都不改。",
        "自定义顺序之后新加的页面会排在最后，不会打乱已经排好的顺序；切回日期顺序后，自定义顺序也会保留。",
        "「选择」可以一次删除几页，删除前会先问你；照片、视频和声音文件不会被删除。",
      ],
    },
    en: {
      title: "Manage pages: put them in your order",
      items: [
        "Manage pages is the first item in the reader's ···; a book's ··· on the shelf has Pages and order.",
        "See every page in three columns: oldest first, newest first, or your own order by long-press dragging or ↑ ↓. Done saves; Cancel changes nothing.",
        "New pages join the end of your own order without moving the rest, and switching back to dates keeps your order for later.",
        "Select deletes several pages at once after asking; photo, video and sound files are kept.",
      ],
    },
  },
  {
    version: "10.59",
    date: "2026-11-14",
    zh: { title: "首页字标换了字体", items: ["左上角的「开铺手帐」改用和「照片手帐」一样的字体，更清爽统一。"] },
    en: { title: "Home wordmark font", items: ["The Chinese wordmark 开铺手帐 now uses the same type as 照片手帐 (the English Capiday is unchanged)."] },
  },
  {
    version: "10.58",
    date: "2026-11-14",
    zh: {
      title: "多张照片：先看分组，再生成页面",
      items: [
        "一次选多张照片后，会先看到分组预览：智能建议、全部放在一页、自己分组，三种随你选；确认后点「生成 N 页」才会做成页面。",
        "照片保持你选择的顺序，不会被文件时间打乱。只有照片带着可靠的拍摄时间时，才会按相隔 90 分钟以上建议分页，并写明「仅供参考」。",
        "编辑后导出的照片（比如晚上用修图软件导出的）、只有文件时间或没有拍摄信息的照片，会先放在同一页，你可以自己拆开。",
        "预览里可以长按拖动照片排序或换页，点两张照片之间的「＋」新起一页，或者「合并到上一页」；做好的分组和顺序会照原样保存。",
      ],
    },
    en: {
      title: "Several photos: see the groups, then make the pages",
      items: [
        "Picking several photos now opens a grouping preview: Suggested, All on one page, or My own groups. Nothing becomes a page until you tap Make N pages.",
        "Photos keep the order you picked them in, never re-sorted by file dates. Pages are suggested at gaps over 90 minutes only when photos carry a reliable time they were taken, marked as just a suggestion.",
        "Edited and exported photos (say, from a photo editor in the evening), photos with only a file date or no capture info start on one page, to split as you like.",
        "Long-press a photo to drag it within a page or to another, tap ＋ between two photos for a new page, or merge with the page before. Your groups and order are saved as you made them.",
      ],
    },
  },
  {
    version: "10.57",
    date: "2026-11-14",
    zh: {
      title: "手绘面板更清爽",
      items: [
        "顶部：左边是关闭 ×，中间「手绘」，右边绿色「完成」；有还没放到页面上的笔画时，关闭会问你「保存到页面 / 放弃修改 / 继续画」。",
        "钢笔、马克笔、铅笔、橡皮擦改成带名字的小按钮，选中时是柔和的绿色；颜色更小巧但依然好点；粗细旁边有一个跟着变化的小圆点。",
        "撤销、重做换成一样的图标，用不了时会变淡；「清空画布」收进「···」，清空前会先问一下，清空后也能用撤销找回。",
        "去掉了底部的大段说明，改成第一次使用时的一行小提示。",
      ],
    },
    en: {
      title: "A calmer drawing board",
      items: [
        "Top bar: a close × on the left, Draw in the middle, a green Done on the right. With strokes not yet on the page, closing asks: Save to the page, Discard changes, or Keep drawing.",
        "Pen, Marker, Pencil and Eraser are compact buttons with their names and a soft green selection; colours are smaller but still easy to tap; a dot beside Size shows the brush.",
        "Undo and Redo are matching icons that fade when not available; Clear canvas moved into ···, asks first, and can be undone.",
        "The long note at the bottom became a one-time tip.",
      ],
    },
  },
  {
    version: "10.56",
    date: "2026-11-14",
    zh: {
      title: "首页更短，常用的在前面",
      items: [
        "首页顺序：今天的问候和快捷入口 → 今天的小计划 → 今天的故事 → 我的手帐。",
        "今天的小计划直接摊开：最多显示 3 项，多的点「还有 N 项」；可以直接勾选、新增、删除；全部完成后自动收起成一行。",
        "今天的故事只留一张摘要卡，下面写着「几页 · 几张照片 · 几段声音」，点「查看今天全部记录」看当天所有页面。",
        "我的手帐变成紧凑的一行：正在写的这本（点封面直接翻开阅读）、页数和「接着记一页」，旁边是另外两本的小封面；完整书架还在「书架」。",
      ],
    },
    en: {
      title: "A shorter Home, with what you use first",
      items: [
        "Home now goes: today's greeting and quick ways → Today's little plans → Today's Story → My Library.",
        "Your plans are open right there: three at a time (tap “N more” for the rest), tick, add or delete in place; when everything is done they fold into one line.",
        "Today's Story is one summary card with “pages · photos · sounds”, and See all of today opens every page.",
        "My Library is one compact row: the journal you're writing (tap the cover to read it), its pages and Write the next page, with two small covers beside it. The full shelf is still in Books.",
      ],
    },
  },
  {
    version: "10.55",
    date: "2026-11-14",
    zh: {
      title: "照片墙：看见生活的全部",
      items: [
        "日历里的「照片墙」不再是第二个月历：你保存在手帐里的生活照片会自动汇成一面瀑布流照片墙，按原本的比例排列，最新的在最前面，月份只是一行小字。",
        "点一张照片：看大图、所属日期和手帐本、同一天的其他照片，左右滑动看上一张 / 下一张；「打开这一页」直接翻到它所在的那一页，返回时回到照片墙。",
        "新保存的照片会自动出现，删除的页面会带走它的照片；照片墙不会另外保存任何照片，图库示例图、贴纸和手绘也不会混进来。",
        "「生活记忆」还是原来的月历，用来找回某一天。",
      ],
    },
    en: {
      title: "Photo wall: all your days at a glance",
      items: [
        "The Photo wall in Calendar is no longer a second calendar: the photos you kept in your journal gather into a masonry wall in their own shapes, newest first, with just a quiet month line.",
        "Tap a photo to see it large with its date and book, the other photos from that day, and swipe for the next one. Open this page goes straight to the page it lives on; back returns to the wall.",
        "New photos appear by themselves and a deleted page takes its photos away. The wall stores no copies, and library samples, stickers and drawings stay out.",
        "Memories is still the month calendar, for finding a day.",
      ],
    },
  },
  {
    version: "10.54",
    date: "2026-11-14",
    zh: {
      title: "新建手帐本：先起名字，其他慢慢来",
      items: [
        "打开就是封面、名称、6 个精选封面和「创建」；描述、标签、封面细节、手帐设置都收进「更多个性化设置」，收起时也能看到当前设置的摘要。",
        "「查看更多封面」：按生活主题、杂志、纸张手作、柔和可爱分类浏览全部 22 种封面，还能从整个图库选照片或上传自己的；返回时名字和选择都还在。",
        "新增 10 种封面：植物标本、咖啡小票、食谱卡片、旅行明信片、毛孩子名牌、生活碎片、复古票根、简约杂志、柔彩云朵、四季流转（会跟着季节换装）。",
        "点「创建」后，确认真正保存好了才打开新的手帐本；没保存好时你填的内容都还在，可以再试一次，连点两下也只会建一本。",
      ],
    },
    en: {
      title: "A new book: name it now, the rest can wait",
      items: [
        "First you see the cover, the name, six featured covers and Create. Description, tags, cover details and book settings fold under More personal touches, each with a short summary.",
        "More covers: browse all 22 by Life themes, Magazine, Paper & craft and Soft & cute; pick from the whole photo library or upload your own. Going back keeps your name and choices.",
        "Ten new covers: Botanical Herbarium, Café Receipt, Recipe Card, Travel Postcard, Pet Tag, Everyday Polaroids, Vintage Ticket, Minimal Editorial, Pastel Cloud and Through the Seasons (it changes with the season).",
        "Create opens your new book only once it is really saved. If it isn't, everything you filled in stays to try again — and two quick taps still make one book.",
      ],
    },
  },
  {
    version: "10.53",
    date: "2026-11-14",
    zh: {
      title: "新建手帐本：「创建」不会没反应",
      items: [
        "类别清空也能创建，会自动用默认类别。",
        "如果某一项需要修改，它所在的折叠小栏会自动展开，让你看到要改哪里。",
      ],
    },
    en: {
      title: "New book: Create always responds",
      items: [
        "An empty category no longer blocks Create; the default category is used.",
        "If a field needs fixing, the folded section it sits in opens so you can see it.",
      ],
    },
  },
  {
    version: "10.52",
    date: "2026-11-14",
    zh: {
      title: "新建手帐本更简单",
      items: [
        "新建 / 编辑手帐本时，封面预览就在名称旁边，一眼能看到最要紧的：名称、描述、封面样式、封面照片。",
        "封面样式和封面照片都改成左右滑动的一行；封面照片可以从整个图库里选（适合这本书的排在前面），第一格就是「上传」。",
        "标签与类别、封面细节（颜色 · 字体 · 装饰）、隐私与记录字段都收进了可以展开的小栏里，不再一长串。",
      ],
    },
    en: {
      title: "A simpler new book",
      items: [
        "Creating or editing a book: the cover preview sits beside the name, so the essentials — name, words, cover style and photo — are all in view.",
        "Cover styles and cover photos are sideways rows; pick from the whole photo library (the ones that suit the book first), with Upload as the first tile.",
        "Tags and category, cover details (colour · font · decoration), and privacy and record fields fold away until you need them.",
      ],
    },
  },
  {
    version: "10.51",
    date: "2026-11-14",
    zh: {
      title: "返回就保存；写字时看得见；书架可以直接管理",
      items: [
        "编辑页左上角的返回：直接保存并退出，不再问「要先收好这一页吗？」。草稿还是草稿，已完成的还是已完成（改动会保存）；要完成就点右上角「完成」。真的保存好了才退出，没保存好会提示并可以再试一次。",
        "新建文字框：直接出现光标可以打字，不再把默认文字选中（iPhone 上会弹出剪切 / 拷贝 / 粘贴）；什么都没写就离开，这个空的文字框会自动去掉。",
        "在文字框里打字时，键盘上方只留一行：「样式 · B I U S · 完成」；字体、字号、颜色和对齐在「样式」里打开（键盘会先收起）。",
        "今天的故事：写字面板顶部有一个实时的页面小窗，对准你正在写的那句话；换字体、A+ / A−、颜色和对齐，立刻就能看到效果。面板会贴在键盘上方。",
        "今天的故事点「保存」后，会等真正保存好，再直接打开刚做好的那一页（不是这一天的第一页）。",
        "首页左上角：中文界面显示「开铺手帐」，英文界面显示 Capiday。杂志封面上的旧名字也改成了 capiday。",
        "书架：展开的书右上角有「···」，可以直接编辑书本资料；空的书可以删除（会先确认），有页面的书不会被删除。",
        "标签改成胶囊：输入后按回车（或逗号）就变成一个标签，点 × 删除；带空格的标签不用再加 #。展开的书下面会显示前 2 个标签。",
      ],
    },
    en: {
      title: "Back saves; see what you type; manage books from the shelf",
      items: [
        "Back in the editor now saves and leaves — no more “Put this page away first?”. A draft stays a draft and a finished page stays finished (with your changes); tap Done to finish. It leaves only once it is really saved, and tells you (with Try again) if it is not.",
        "A new text box opens with the caret ready (no selected words, so no Cut / Copy / Paste popping up); a new box you leave empty goes away.",
        "While typing in a text box, one short row sits above the keyboard: Style · B I U S · Done. Fonts, size, colour and alignment open from Style.",
        "Today's story: the words sheet now shows the real page live at its top, centred on the line you are writing — fonts, A+ / A−, colours and alignment show at once. The sheet sits above the keyboard.",
        "Save in Today's story waits until it is really saved, then opens the page you just made (not the day's first page).",
        "Home's wordmark reads 开铺手帐 in Chinese and Capiday in English; magazine covers no longer show the old name.",
        "Shelf: the pulled-out book has a ··· to edit its details right there; an empty book can be deleted (after asking); a book with pages is never deleted.",
        "Tags are chips: type one and press return (or a comma); × removes it; tags with spaces need no #. The pulled-out book shows its first 2 tags.",
      ],
    },
  },
  {
    version: "10.50",
    date: "2026-11-14",
    zh: {
      title: "语音日记能听到了；视频第一次就能导入",
      items: [
        "修好了：录完语音日记后播放没有声音。原因是录音后 iPhone 一直停在「录音」模式，声音从听筒（打电话的位置）出来、非常小。现在录完就切回正常播放，从扬声器出声。",
        "录音时更清楚：红色指示灯、「正在录音」和实时时长 00:12，下面有跟着你声音跳动的声波，「停止并保存」放在旁边。",
        "点停止后马上显示「正在保存录音…」，真正存好才显示「录音已保存」；万一没存好，录音还在，可以「重新保存」。",
        "录音时切到别的 App、来电或锁屏，会自动停止并保存，不会丢。",
        "页面上的声音和视频，只有真的开始播放才显示「正在播放」；播放不了会直接告诉你。",
        "修好了：第一次导入视频总是失败（要点「重试」才行）。",
        "不再每次打开 App 都问一遍能不能用麦克风；iPhone 系统只会问一次。",
      ],
    },
    en: {
      title: "Voice notes play out loud; videos import the first time",
      items: [
        "Fixed: a voice note played no sound right after recording. The iPhone stayed in recording mode and played through the earpiece, very quietly. It now switches back to normal playback through the speaker.",
        "Clearer while recording: a red light, “Recording” with the time (00:12), a sound level that follows your voice, and “Stop and save” right beside it.",
        "Stop shows “Saving the recording…” at once and “Recording saved” only once it really is; if saving fails, the recording is kept and you can save it again.",
        "Switching apps, a call or locking the phone while recording stops and saves it — nothing is lost.",
        "Sounds and videos on a page show “playing” only when they really play, and say so when they can't.",
        "Fixed: the first video import always failed and needed a retry.",
        "The app no longer asks about the microphone every time it opens; iOS asks once.",
      ],
    },
  },
  {
    version: "10.49",
    date: "2026-11-14",
    zh: {
      title: "iPhone 上的音乐音量可以调了",
      items: [
        "修好了：「这本书的音乐」里的音量滑块在 iPhone 上没有作用（iPhone 不让网页直接改声音大小）。现在在 iPhone 和 iPad 上换了一种方式调音量，拖动滑块就会变大变小。",
      ],
    },
    en: {
      title: "Music volume works on iPhone",
      items: [
        "Fixed: the volume slider in a book's music did nothing on iPhone (iOS ignores a web page's own volume setting). On iPhone and iPad the music now plays through a volume control that iOS honours.",
      ],
    },
  },
  {
    version: "10.48",
    date: "2026-11-14",
    zh: {
      title: "分享更简单",
      items: [
        "书里的「分享给家人看（PDF）」改成「分享」，分享给谁都可以。",
        "分享完不再弹出「想让 TA 也能往这本书里加照片吗？」的问题。",
      ],
    },
    en: {
      title: "Simpler sharing",
      items: [
        "“Share with family (PDF)” in a book is now just “Share” — share it with anyone.",
        "No more question about letting someone add photos after you share.",
      ],
    },
  },
  {
    version: "10.47",
    date: "2026-11-14",
    zh: {
      title: "可以把一天彻底清空了",
      items: [
        "修好了：删掉一天的所有页面后，「页面目录」里会留下一个删不掉的「封面」。现在没有封面就不显示封面这一行；什么都没有时显示「这一天还没有页面」。",
        "删除一天的最后一页时会提示「删除这一页后，这一天将没有记录。」，选「删除」后回到日历，这一天变成空的。",
        "以前删掉页面后，点「完成」保存不了，删掉的页面其实还留在已保存的手帐里；现在会正确清空。",
        "清空后可以点提示里的「撤销」，或在日历的这一天点「恢复刚删除的这一天」（关掉 App 再打开也可以）。照片、视频文件不会被删除。",
        "只剩封面时可以直接删除封面；以前自动生成的封面会保留，由你决定隐藏还是删除。",
        "编辑器顶部的「第几页 · 共几页」和阅读器、日历使用同一个计数：显示中的封面算一页，隐藏的封面不算。",
      ],
    },
    en: {
      title: "A day can now be emptied completely",
      items: [
        "Fixed: after deleting every page of a day, the page list kept a cover that could not be deleted. Now the cover row shows only when the day has a cover; an empty day says “No pages on this day yet.”",
        "Deleting a day's last page says “After deleting this page, this day will have no record.” — Delete takes you back to the Calendar with the day empty.",
        "Before, after deleting pages, Done could not save and the deleted pages stayed in the saved journal; this now clears correctly.",
        "Undo on the message, or “Restore the day you just deleted” on that date in the Calendar (also after closing the app). Photo and video files are never deleted.",
        "When only a cover is left it can be deleted; covers made automatically by older versions are kept for you to hide or delete.",
        "“Page n of N” in the editor now counts like the Reader and Calendar: a shown cover is a page, a hidden one is not.",
      ],
    },
  },
  {
    version: "10.46",
    date: "2026-11-14",
    zh: {
      title: "手绘：在 iPhone 上画完可以正常退出、选中和保存",
      items: [
        "修好了 iPhone 上手绘板顶部的「取消」「完成」被手机状态栏挡住、点不到的问题——之前画完会卡在画板里，没法回到页面保存。",
        "手绘里空白的地方不再挡住下面的照片、文字和贴纸：点空白处会选中下面的东西，点到笔画才选中手绘。",
        "画了新笔画后点「取消」，会先问一句要不要放弃；什么都没画就直接关闭。接着画以前的手绘时点取消，原来的手绘保持不变。",
        "手绘保存失败时不再直接丢掉，会问你要不要再试一次。",
      ],
    },
    en: {
      title: "Drawing: on iPhone you can now finish, select and save",
      items: [
        "Fixed: on iPhone the drawing board's Cancel and Done sat under the status bar and could not be tapped, so you were stuck on the board and could not save.",
        "Empty parts of a drawing no longer cover the photos, text and stickers underneath: tapping an empty spot picks what is below; tapping a stroke picks the drawing.",
        "Cancel after drawing new strokes asks first; with nothing new it just closes. Cancelling while drawing more on an earlier drawing keeps it as it was.",
        "If a drawing cannot be saved, it is no longer dropped: you are asked to try again.",
      ],
    },
  },
  {
    version: "10.45",
    date: "2026-11-14",
    zh: {
      title: "改名了：中文叫开铺手帐，英文叫 Capiday",
      items: [
        "App 从 Little Days 改名：中文名「开铺手帐」，英文名「Capiday」。中文界面里的提示和说明写开铺手帐；首页和页面上的刊头、页脚，以及导出的 PDF、备份文件名用 Capiday。",
        "App 图标换成了新的 Capiday 图标（还是戴柠檬帽的 Captain）。",
        "你的手帐、照片、视频和设置都原样保留，不需要做任何事情；以前导出的备份也照样可以恢复。",
      ],
    },
    en: {
      title: "Little Days is now Capiday",
      items: [
        "The app is now called Capiday (in Chinese: 开铺手帐): Home, Settings, messages, exported PDF and backup file names, and the masthead and footer on your pages all use the new name.",
        "A new Capiday app icon (still Captain in the lemon hat).",
        "Your journal, photos, videos and settings stay exactly as they were — nothing to do. Backups you exported before still restore.",
      ],
    },
  },
  {
    version: "10.44",
    date: "2026-11-13",
    zh: {
      title: "每日封面变成可选的",
      items: [
        "新的一天不再自动生成每日封面，阅读时直接从第一页开始，页数也不再多算一页。",
        "想要封面时，在「今天的故事」页签最后点「＋ 封面（可选）」，会用当天已有的照片排好，不会重复导入。封面上的照片也可以换成这一天、这本书里的照片，或从相册添加；那一页本身的照片不变。",
        "以前的每日封面都保留着。在阅读器右下角「···」里可以「在阅读器隐藏每日封面」，只是不显示，封面和照片都不删除；随时可以「重新显示每日封面」（日详情里也有）。",
        "完整备份照样包含隐藏的封面。书本封面不受影响，也不算在页数里。",
      ],
    },
    en: {
      title: "Day covers are now optional",
      items: [
        "A new day no longer gets a day cover on its own: reading starts on its first page, and the page count isn't one higher.",
        "Want one? Tap \"＋ Cover (optional)\" after the pages in Today's Story: it's laid out from the day's photos, nothing imported again. A cover photo can be swapped for one from this day, this book or Photos; the page itself keeps its photo.",
        "Earlier day covers are all kept. In the Reader's ··· menu, \"Hide this day's cover when reading\" only hides it (cover and photos stay); \"Show this day's cover again\" brings it back (also in Day Detail).",
        "A full backup still includes hidden covers. Book covers are unchanged and never count as pages.",
      ],
    },
  },
  {
    version: "10.43",
    date: "2026-11-13",
    zh: {
      title: "换照片可以直接用已经导入的照片",
      items: [
        "快速编辑和 Journal Studio 里点「换照片」，上方写着「正在替换照片 N」，下面先列出已经在开铺手帐里的照片：这一页、这一天、这本书；也可以照常「从相册添加」。",
        "选中的照片会复制到这个位置，原来的那张留在原处，不会交换位置，也不会再存一份文件。",
        "这个位置原来的那句话会保留，不会带上来源照片的说明。可以撤销，换完可以接着写字、改字体、换排版。",
      ],
    },
    en: {
      title: "Replace a photo with one you already imported",
      items: [
        "In Quick Edit and Journal Studio, Replace photo now says \"Replacing photo N\" and first shows the photos already in Capiday — this page, this day, this book — with Add from Photos still there.",
        "The photo you pick is copied into that place; the original stays where it was (no swapping), and no extra copy of the file is saved.",
        "That place keeps its own words (the other photo's caption isn't copied). You can undo, then carry on writing, changing the type or the layout.",
      ],
    },
  },
  {
    version: "10.42",
    date: "2026-11-13",
    zh: {
      title: "页数在每个地方都一样了",
      items: [
        "书架和首页的书写「几天 · 几页」，不再用「篇」表示天数。",
        "日历上的数字、日详情里的「几页」、阅读器的「第几 / 共几页」，现在都按同一条规则计算：当天自己的页面（显示时）加上每一页 Moment。书本封面不算在页数里。",
        "日详情的照片数只算不同的照片，每日封面里重复出现的照片不再多算。",
      ],
    },
    en: {
      title: "Page counts now match everywhere",
      items: [
        "Books on the shelf and on Home say \"days · pages\", instead of using one word for days.",
        "The number on the Calendar, the pages in Day Detail and \"Page n of N\" in the Reader all follow one rule: the day's own page (when shown) plus each Moment page. The book cover is not a page.",
        "Day Detail counts different photos: photos repeated on a day cover are no longer counted twice.",
      ],
    },
  },
  {
    version: "10.41",
    date: "2026-11-13",
    zh: {
      title: "你的手帐只装你自己的记录",
      items: [
        "新装的 App 只有一本空的「我的手帐」，0 页，可以改名、换封面或删除。书架上不再出现「和家人一起的书」建议卡片。",
        "以前版本放进手帐的示例都还保存着，但不再出现在你的书、日历、阅读、搜索和统计里，Captain 也不会把它们当成你的回忆。",
        "想看以前的示例：设置 → 示例内容 → 查看以前的示例，每一天都标着「示例」。",
        "你改过并保存过的示例那几天，算你自己的记录，照常显示、可以搜索。",
      ],
    },
    en: {
      title: "Your journal holds only what you kept",
      items: [
        "A new install starts with one empty book, My Journal (0 pages) — rename it, give it another cover or delete it. The family book suggestions no longer sit on the shelf.",
        "Samples an earlier version added are still stored, but they no longer appear in your books, Calendar, reading, search or counts, and Captain never treats them as your memories.",
        "To look at them: Settings → Samples → See the earlier samples, each day marked Sample.",
        "Sample days you changed and saved count as your own and show as usual.",
      ],
    },
  },
  {
    version: "10.40",
    date: "2026-11-13",
    zh: {
      title: "备份：只有真的存好了，才算备份",
      items: [
        "以前只要有一张照片读不出来，整份备份就会失败。现在 App 会列出读不出来的是哪几个文件、在哪一天的页面里；你可以先取消去看看，或者导出一份不含这些文件的备份。",
        "这份备份的文件名会带「incomplete」，文件里也写明缺了哪些，只会记为「不完整的备份」，不会当成完整备份。恢复时其他内容照常恢复，缺的照片位置保留。",
        "以前点了备份、在分享面板里取消，也会被记成「已备份」。现在导出后会问你「备份文件存好了吗？」，选「存好了」才记下这次备份。",
      ],
    },
    en: {
      title: "Backups: it only counts once the file is kept",
      items: [
        "Before, one photo that couldn't be read made the whole backup fail. Now the app lists which files can't be read and which days they're on; you can cancel and look, or export a backup without them.",
        "That backup's file name says \"incomplete\" and the file lists what's missing; it's recorded as an incomplete backup, never a complete one. Restoring it brings back everything else and keeps the missing photo's place.",
        "Before, cancelling the share sheet still counted as \"backed up\". Now the app asks \"Did you keep the backup file?\" and records the backup only when you say yes.",
      ],
    },
  },
  {
    version: "10.39",
    date: "2026-11-13",
    zh: {
      title: "第一次打开：干净的手帐，照片入口一眼就能看到",
      items: [
        "新装的 App 不再把示例页面、示例日子和示例习惯放进你的书、日历和页数里。已经有示例的手帐不受影响，示例都还在（设置 → 示例 可以移除没改过的），也不会再加新的。",
        "第一次打开时跟随手机语言：英文手机直接是英文，默认的三本书也用英文名。已经在用的人保持原来的语言，更新后不会突然改变。",
        "小屏手机（375 宽）首页第一屏就能完整看到「选今天的照片」。认识 Little Keeper 的邀请改为在你收好第一页之后出现，放在照片手帐卡下面。",
        "不再自动弹出连续记录的印章，首页也不再提示「开始连续记录」。",
        "习惯、成长轨迹、我的习惯暂时收起（在 设置 → 实验功能 打开后仍可使用），所有打卡和习惯数据都保留，没有删除。",
      ],
    },
    en: {
      title: "First open: a clean journal, and the photo button in plain sight",
      items: [
        "A new install no longer mixes sample pages, sample days and sample habits into your books, calendar and page counts. Journals that already have samples keep them (Settings → Samples removes the untouched ones) and get no new ones.",
        "The first open follows your phone's language: an English phone opens in English, with the three starting books named in English. If you already use the app, your language stays as it was.",
        "On small phones (375 wide) Choose today's photos is fully in the first screen. The invitation to meet Little Keeper now shows after you keep your first page, under the photo card.",
        "The streak stamp no longer pops up on its own, and Home no longer asks you to start a streak.",
        "Habits, the growth calendar and My Habits are put away for now (still there with Settings → Labs on). Every check-in and habit is kept.",
      ],
    },
  },
  {
    version: "10.38",
    date: "2026-11-13",
    zh: {
      title: "长文字不会再被截断",
      items: [
        "快速编辑「写文字」以前一页最多 70 字、照片说明最多 120 字，多打的字进不去。现在没有这个限制，写多少都会完整保存。",
        "短的一句排成标题，长的一段自动排成好读的正文字号，不会为了塞进去把字缩小。",
        "文字多到一页放不下时，会给出分页建议：照片留在第一页，文字在下一页接着排，按句子分开，一个字都不少。点〔分成 N 页〕之前不会自动加页。",
        "Journal Studio 里纸上的标题和照片说明也不再在 70 / 120 字处截断。",
      ],
    },
    en: {
      title: "Long words are no longer cut off",
      items: [
        "Quick Edit's Words used to stop at 70 characters for a page and 120 for a photo's caption. That limit is gone; everything you type is saved.",
        "A short line is set as a headline; a longer one becomes easy-to-read body text instead of shrinking to fit.",
        "When the words need more than one page, you get a suggestion: the photos stay on the first page and the words continue on the next, split between sentences, nothing left out. No page is added until you tap Make N pages.",
        "In Journal Studio, the line and photo captions on the paper are no longer cut at 70 / 120 characters either.",
      ],
    },
  },
  {
    version: "10.37",
    date: "2026-11-13",
    zh: {
      title: "切出 App 时，刚写的字会马上保存",
      items: [
        "写字时本来就会边写边存；现在刚打完字就切到别的 App、锁屏或关掉页面，最后几个字也会马上保存，不用等。",
        "「已保存」只在文字真的写进这台设备的手帐数据库之后才显示；写入失败会显示「还没保存」，可以点一下重试。",
        "回到 App 时会再检查一次保存状态（包括照片是否已存好）。",
      ],
    },
    en: {
      title: "Switching away from the app saves what you just typed",
      items: [
        "Your words were already kept as you write; now the last few are kept at once when you switch apps, lock the phone or close the page right after typing.",
        "\"Saved\" only shows once the words are really in this device's journal database; if that fails it says \"Not saved yet\" and you can tap to try again.",
        "When you come back, the save state is checked again (photos included).",
      ],
    },
  },
  {
    version: "10.36",
    date: "2026-11-13",
    zh: {
      title: "手帐暂时打不开时，App 会停下来保护它",
      items: [
        "以前如果打开 App 时这台设备上的手帐数据库刚好读不出来，App 可能会当作新用户新建一本空白手帐，下一次修改就可能盖掉原来的记录。现在不会了。",
        "只有真正第一次使用才会新建手帐。数据库暂时打不开、手帐格式来自其他版本、或最新副本损坏时，App 会停在一个说明页面，在你选择之前不写入、不清空、不覆盖任何数据。",
        "说明页面可以〔重试〕、〔保存原始数据副本〕；最新副本损坏但还有较早的完整副本时，可以确认后〔用较早的副本继续〕，损坏的那份会先完整保留。",
      ],
    },
    en: {
      title: "If your journal can't open, the app now stops to protect it",
      items: [
        "Before, if the journal database on this device couldn't be read when the app opened, the app could start a blank journal as if you were new, and your next change could overwrite the real one. That no longer happens.",
        "A new journal is only made on a real first start. If the database can't open, the journal was saved by another version, or the newest copy is damaged, the app stops on an explanation and writes, clears or overwrites nothing until you choose.",
        "There you can Try again or Save a copy of the raw data; when the newest copy is damaged but an earlier complete copy exists, you can confirm Continue with the earlier copy, and the damaged one is kept first.",
      ],
    },
  },
  {
    version: "10.35",
    date: "2026-11-13",
    zh: {
      title: "Captain：打开就知道现在可以做什么",
      items: [
        "打开 Captain，最上面是一张小卡片：一句适合现在的话，加上一两个点了就会做的按钮。还没记录时是〔选照片〕〔随手写〕；刚收好一页时是〔写一句话〕或〔继续编辑〕和〔看看成品〕；今天已经记过时是〔翻翻今天〕；刚翻完以前的一天时是〔继续翻阅〕。",
        "不再列四行固定的功能。想整理今天、回顾以前，直接在聊天里说就好。",
        "请 Captain 代写时，它会直说还不会，并给你能直接开始的按钮。",
        "每次打开换一句话，不会一直重复同一句。",
        "在 Mac 上试本机模型时，如果模型没有回应，回复下面会写明这是简单回复。",
      ],
    },
    en: {
      title: "Captain: what you can do now, right when you open it",
      items: [
        "Captain opens on a small card: one line for this moment and one or two buttons that really do it — Pick photos / Just write before anything is kept; Add a line (or Keep editing) / See the page right after a page; Open today once today is kept; Keep reading after looking back at an older day.",
        "No fixed list of four any more. To sort out today or look back, just say so in the chat.",
        "Asked to write for you, Captain says it can't yet and offers buttons that start a page.",
        "A different line each time you open it.",
        "When the model on your Mac doesn't answer, the reply says it's the simple one.",
      ],
    },
  },
  {
    version: "10.34",
    date: "2026-11-13",
    zh: {
      title: "放不下一页时，建议分成两页，由你决定",
      items: [
        "照片和文字实在太多、怎么排都会太挤时，「今天的故事」底部会出现建议卡：左边是现在的一页，旁边是分开后的每一页。",
        "〔分成 2 页〕：照片按原来的顺序分开，那句话放在第一页，每张照片的字跟着照片走。〔保持一页〕：也可以，卡片会说明哪里会比较挤；文字仍然不会压在照片上。",
        "不会自动加页，已保存的页面也不会被重新排版。",
        "修复：换照片后再调整照片分组，旧照片会被换回来的问题。",
      ],
    },
    en: {
      title: "Too much for one page? A suggested split — your call",
      items: [
        "When the photos and words can't fit one page without crowding, Today's story shows a card: the page as it is now, next to each page of a split.",
        "\u201cMake 2 pages\u201d keeps the photos in order, your line on the first page and each photo's words with its photo. \u201cKeep one page\u201d is fine too — the card says what will be tight, and words still never sit on a photo.",
        "Pages are never added on their own, and saved pages are never re-laid out.",
        "Fixed: after replacing a photo, regrouping the photos brought the old photo back.",
      ],
    },
  },
  {
    version: "10.33",
    date: "2026-11-13",
    zh: {
      title: "自动排版：照片不再被挤得很小，字不再压到照片上",
      items: [
        "排版时按你选的字体和字号量出文字真实占几行，不再靠字数估算。",
        "每张照片都有最小尺寸；很高的截图、Meme 会留得更宽，上面的字看得清。照片不裁切。",
        "长的一句话改成正文大小显示，不缩小、不截断；照片下面的字和照片一样宽，不会伸到旁边的照片上。",
        "「换个排版」只给出合格而且彼此不同的排法，不再出现几张一样的小图。",
      ],
    },
    en: {
      title: "Auto layout: no tiny photos, no words on photos",
      items: [
        "Words are measured in the font and size you chose, by the lines they really take — no more guessing from the character count.",
        "Every photo has a minimum size; tall screenshots and memes get more width so their own text stays readable. Photos are never cropped.",
        "A long line is shown at reading size, never shrunk or cut; the words under a photo are as wide as the photo and no longer reach the next one.",
        "\u201cAnother layout\u201d only offers layouts that pass and differ from each other — no more identical thumbnails.",
      ],
    },
  },
  {
    version: "10.32",
    date: "2026-11-13",
    zh: {
      title: "「今天怎么记？」：视频、声音、自由排版一打开就能看到",
      items: [
        "视频、声音、自由排版移到三张主卡片正下方，打开就能看到，不用往下找。",
        "「照片 + 一句话」仍然是第一张、最显眼的卡片；第一次打开时默认选它，之后记得你上次用的方式。",
        "选「视频」后，照片相关的选项会换成视频说明，按钮变成「选一段视频」，直接打开视频导入；选好的书和日期都保留。声音、自由排版也一样。",
      ],
    },
    en: {
      title: "\u201cHow shall we keep today?\u201d: video, sound and free layout right there",
      items: [
        "Video, sound and free layout now sit right under the three main cards — visible as soon as the sheet opens.",
        "\u201cPhoto + a line\u201d is still the first and biggest card; it is chosen the first time, and after that the sheet remembers the way you used last.",
        "Choose Video and the photo options give way to a short note and a \u201cPick a video\u201d button that opens the video import; your book and date stay. Sound and free layout work the same way.",
      ],
    },
  },
  {
    version: "10.31",
    date: "2026-11-13",
    zh: {
      title: "快速编辑的按钮固定在屏幕底部",
      items: [
        "在屏幕比较高的 iPhone 上，「今天的故事」的 换照片 · 写文字 · 换个排版 · 保存 现在固定在屏幕底部，不再停在页面下方、留出一大片空白。",
      ],
    },
    en: {
      title: "Quick Edit buttons stay at the bottom of the screen",
      items: [
        "On taller iPhones the Photo · Words · Layout · Save buttons in Today's story now sit at the bottom of the screen instead of just under the page with empty space below.",
      ],
    },
  },
  {
    version: "10.30",
    date: "2026-11-13",
    zh: {
      title: "多张照片配一段长文字时，照片不再被挤得很小",
      items: [
        "两张照片配一段比较长的话：照片按并排 / 上下 / 错落排成均衡的一对，那段话放在照片下面（以前第二张会被挤得很小）。",
        "很多张照片配一段长话时：所有照片排成整齐的几行，不会再有照片缩成邮票大小。",
        "只影响新做的页面和你在「今天的故事」里换排版的页面；已经保存的页面不会变。",
      ],
    },
    en: {
      title: "Many photos and a long line: no more tiny photos",
      items: [
        "Two photos with a longer line: the photos make an even pair (side by side, stacked or staggered) and the line goes under them. Before, the second photo was squeezed small.",
        "Many photos with a long line: every photo goes into neat rows — none shrinks to the size of a stamp.",
        "Only new pages, and pages you re-lay out in Today's story, change; pages you already saved stay as they are.",
      ],
    },
  },
  {
    version: "10.29",
    date: "2026-11-13",
    zh: {
      title: "快速编辑：换照片、写文字、换排版，都在「今天的故事」里",
      items: [
        "底部变成四个按钮：换照片、写文字、换个排版、保存。「自定义」移到右上角，自由移动、图层这些都还在里面。",
        "点页面上的照片就能选中它（会描边并标出「第 2 张」），再点「替换这张照片」，不用进「自定义」。",
        "换照片时，这张照片的文字、整页的字体和风格都保留；新照片形状不同时，这一页会重新排，两张照片的排法（并排 / 上下 / 错落）不变。换完可以点「撤销」。",
        "你在「自定义」里调整过的页面，换照片时新照片放在原来的位置，其他都不动。",
        "「写文字」一打开就能直接输入；字体、字号、颜色收在「字体与样式」里，需要时再展开。不写也可以直接保存。",
        "「换个排版」里能看到三种排版的小图，下面一行是杂志 / 手账 / 拼贴风格；换排版或换风格都不会丢照片和文字。",
      ],
    },
    en: {
      title: "Quick Edit: change a photo, write, change the layout — all in Today's story",
      items: [
        "The bottom now has four buttons: Photo, Words, Layout and Save. Customize moved to the top right; free moving, layers and the rest are still there.",
        "Tap a photo on the page to choose it (it gets an outline and a “Photo 2” label), then “Replace this photo” — no need to open Customize.",
        "Replacing a photo keeps that photo's words and the page's type and style. If the new photo has another shape the page is laid out again, keeping the same arrangement for a pair (side by side / stacked / staggered). Undo is right there.",
        "On a page you arranged yourself in Customize, the new photo takes the old one's place and nothing else moves.",
        "Words opens ready to type; fonts, size and colours are folded into “Type & style” until you want them. Words are optional — you can just save.",
        "Layout shows the three layouts as small previews, with the Magazine / Journal / Collage styles below. Changing either never loses a photo or a word.",
      ],
    },
  },
  {
    version: "10.28",
    date: "2026-11-13",
    zh: {
      title: "两张照片的排版更均衡",
      items: [
        "杂志风格里放两张照片、没有写标题时，不再一张大一张小，旁边也不再给没写的字留一栏空白。",
        "会在并排、上下、错落三种排法里，按照片形状、占满页面的程度和两张大小是否均衡，自动选最合适的一种；照片不裁切，截图上的字完整保留。",
        "两张照片形状差很多时（比如横图配竖的截图），小的那张会适当放大，两张看起来差不多大。",
        "点「重新排版」可以在三种排法之间切换，照片都保留。",
        "已经保存的页面、你自己在「自定义」里调整过的页面不会被自动重排。",
      ],
    },
    en: {
      title: "Two photos, better balanced",
      items: [
        "In the magazine style, two photos with no title are no longer one big and one small, with an empty column kept for words you didn't write.",
        "The page picks the best of three arrangements — side by side, stacked, or staggered — by the photos' shapes, how much of the page they fill and how even their sizes are. Photos are never cropped; the words in a screenshot stay whole.",
        "When the two shapes are very different (a landscape photo and a tall screenshot), the smaller one is given a little more room so the two look about the same size.",
        "“Re-layout” goes through the three arrangements; both photos always stay.",
        "Pages you already saved, and pages you arranged yourself in Customize, are never laid out again by themselves.",
      ],
    },
  },
  {
    version: "10.27",
    date: "2026-11-13",
    zh: {
      title: "标题完全可选：不再显示「未命名的一页」",
      items: [
        "不起标题也是完整的一页。日历、书架、首页、编辑器和阅读器里不会再出现「未命名的一页」「未命名的小日子」。",
        "没有标题时，按你已有的内容显示，比如「11:05 · 2 张照片」，或你写的那句话的开头。这只是显示方式，不会替你填标题。",
        "日历里这一天的页面列表多了小图，同一天的几页一眼就能分清；点一行直接打开阅读器里的那一页。",
        "想起名字时，点「起个名字（选填）」；删掉标题后，又会按内容显示。照片和文字都不受影响。",
        "Captain 不再提醒「有几页还没有名字」。",
        "阅读器里的照片不会再出现蓝色的焦点框。",
      ],
    },
    en: {
      title: "Titles are optional: no more “Untitled page”",
      items: [
        "A page without a title is a whole page. The calendar, your books, Home, the editor and the reader no longer say “Untitled page” or “An untitled little day”.",
        "Without a title a page is shown by what it has — “11:05 · 2 photos”, or the start of the line you wrote. This is only how it's shown; your title stays empty.",
        "The day's page list in the calendar has a small picture for each page, so pages on the same day are easy to tell apart; tap one to open that page in the reader.",
        "To name a page, tap “Add a name (optional)”; delete the name and the page is shown by what it has again. Photos and words are untouched.",
        "Captain no longer reminds you that pages have no name.",
        "Photos in the reader no longer show a blue focus ring.",
      ],
    },
  },
  {
    version: "10.26",
    date: "2026-11-13",
    zh: {
      title: "「检查照片和视频」说得更准确",
      items: [
        "在 iPhone 上，视频要先点一下才会被读取，所以检查时打不开视频不再算作「解码失败」，而是单独写成「视频没有打开检查」，不代表文件坏了。",
        "导入视频或音频失败时，本机记录里会写明是「等了 10 秒还没读到」还是播放器给出的具体错误编号，方便找原因。记录里没有文件名和内容。",
      ],
    },
    en: {
      title: "Check photos & videos is more precise",
      items: [
        "On iPhone a video is only read after a tap, so a video the check could not open is no longer counted as “decode failed”; it is listed as “video not opened”, which does not mean the file is broken.",
        "When importing a video or sound fails, the local log now says whether nothing loaded within 10 seconds or which player error code came back. The log has no file names or content.",
      ],
    },
  },
  {
    version: "10.25",
    date: "2026-11-13",
    zh: {
      title: "编辑器整理：选中什么就改什么，「更多」分成三组",
      items: [
        "选中照片、文字、视频或贴纸后，工具栏上方会写着「照片 · 已选中」，最左边是「← 返回」（回到照片 · 文字 · 贴纸 · 更多），不再是 ×；× 只用来关面板。",
        "形状、字体、颜色、对齐、图层改成工具栏上方的细选项条，打开时纸张只缩小一点，改动看得清楚。",
        "图层只放最常用的：上移、下移、置顶、置底、复制；位置和大小的精确数值收在「精确调整」里。",
        "选中贴纸后可以「换一个」：位置、大小和角度都不变。",
        "「更多」分成三组：页面外观（背景与纸张、排版、页面字体）、媒体与创作（手绘排第一，还有视频、音频、配乐、本页媒体）、页面管理（页面信息、心情、页面目录、操作指南）；「换一种写法」放在最下面。",
        "「目录」和「页面管理」合并成「页面目录」：点一页就跳过去，可以上下移动、复制、删除；「只保存这一页」等操作在「更多页面操作」里。「本页照片」和下面的「照片」重复，已经去掉。",
        "操作指南改为四步：加东西、摆位置、改它、改整页。看过旧指南的人不会再自动弹出，可以在「更多 → 操作指南」重看。",
      ],
    },
    en: {
      title: "A tidier editor: change what you selected, and More in three groups",
      items: [
        "A selected photo, text, video or sticker is named above its tools (“Photo · selected”), and the first button is ← Back to Photo · Text · Stickers · More — not ×; × only closes sheets.",
        "Shape, Font, Colour, Align and Layer open as a compact strip above the tools, so the paper stays big and you can see the change.",
        "Layer keeps what you need most: up, down, to front, to back, duplicate; exact numbers are under Exact position & size.",
        "A selected sticker can be swapped — same place, size and angle.",
        "More has three groups: Page look (background & paper, layout, page font), Media & making (Draw first, then video, audio, music, page media) and Pages & info (page details, mood, pages, guide); Style is at the bottom.",
        "Contents and Pages are one Pages list: tap a page to go there, move it, duplicate or delete it; save-one-page and similar actions are under More page actions. “This page's photos” repeated Photo below and is gone.",
        "The guide is now four steps: add things, place them, change one, the whole page. If you saw the old guide it won't pop up again — replay it from More → Guide.",
      ],
    },
  },
  {
    version: "10.24",
    date: "2026-11-13",
    zh: {
      title: "心情记在每一页上；背景和纸张互相替换",
      items: [
        "心情现在是每一页的可选信息：在「页面信息」里选，「更多 → 心情」也能直接打开。五个心情是 开心 · 温暖 · 平静 · 低落 · 雀跃，可以随时更改或清除，不会画到纸上。",
        "新的一天不再自动带上 ☀️；以前的日子保留原来的心情，不做改动。",
        "选背景（风景照片、渐变、图案）会替换纸张，选纸张也会替换背景，不用先撤销；需要的话撤销可以换回来。",
        "打字时，字体和 B I U S 工具条会贴在键盘正上方。",
        "小修正：贴纸面板的标题改为「贴纸」；「更多」里的「版式」统一叫「排版」；形状面板不再出现跳回「更多」的返回箭头；在页面上加照片后，不再弹出提示挡住纸张。",
      ],
    },
    en: {
      title: "Mood belongs to each page; background and paper replace each other",
      items: [
        "Mood is now optional page information: choose it in Page details, or go straight there from More → Mood. Happy · Warm · Calm · Low · Excited — change or clear it any time; it is never drawn on the paper.",
        "A new day no longer starts with ☀️; earlier days keep the mood they had.",
        "Choosing a background (scenery, gradient, pattern) replaces the paper, and choosing a paper replaces the background — no undo needed first (undo still brings it back).",
        "While typing, the font and B I U S bar sits right above the keyboard.",
        "Small fixes: the sticker sheet is titled Stickers; More says Layout everywhere; the Shape sheet no longer has a back arrow into More; adding photos no longer shows a message over the paper.",
      ],
    },
  },
  {
    version: "10.23",
    date: "2026-11-12",
    zh: {
      title: "导入视频时看得到每一步，换封面更好找",
      items: [
        "导入视频时，页面上会出现一张卡片：先读取视频信息，再显示导入进度，然后是「正在保存到本机」「正在生成封面」，最后显示「已保存到本机」。",
        "保存过程中，页面条会变淡，卡片上写明「保存完成前，暂时不能切换页面」，不用等点了才知道；顶部只会显示「保存中」，不会提前显示「已保存」。",
        "没存进这台设备时，卡片会写明「保存失败」和原因，并提供「重试」；视频超过 50 MB 时会直接说明，页面不会被改动。",
        "选中视频后，下面依次是：播放、换封面、形状、图层、移除。",
        "「本页媒体」里，换封面和从页面移除两个大按钮就在视频正下方，375 和 430 宽的手机上都不用滚动；时长、大小和「已保存到本机」放在下面的小字里。",
        "换封面会显示现在的封面，拖动时间轴选一帧，点完成保存；原视频不会被改动，阅读模式里也用新封面。",
        "「从纸上拿下」改为两个更清楚的操作：「从页面移除」（会先确认，可以撤销），以及「不放在纸上」（仍保留在本页媒体里）。",
      ],
    },
    en: {
      title: "See every step of importing a video, and find the cover easily",
      items: [
        "Importing a video shows a card on the page: reading the file, importing with progress, saving to this device, making a cover, then “Saved on this device”.",
        "While it saves, the page strip dims and the card says pages can't be switched until it's saved — before you tap; the top only says “Saving”, never “Saved” too early.",
        "If it can't be stored on this device, the card says “Not saved” and why, with Retry; a video over 50 MB is refused right away and the page is unchanged.",
        "A selected video's tools are: Play, Cover, Shape, Layer, Remove.",
        "In the page's media list, Cover and Remove from page are big buttons right under the video — no scrolling on 375 or 430-wide phones; length, size and “Saved on this device” are the small print.",
        "Cover shows the cover in use; drag the timeline to pick a frame and tap Done. The video itself is never changed, and the reader uses the new cover.",
        "“Take off the page” is now two clear actions: “Remove from page” (asks first, undo works) and “Off the paper” (stays in the page's media list).",
      ],
    },
  },
  {
    version: "10.22",
    date: "2026-11-12",
    zh: {
      title: "新增「检查照片和视频」，帮我们找到照片打不开的原因",
      items: [
        "设置 → 数据与隐私里新增「检查照片和视频」：逐个检查这台设备上手帐用到的照片、视频和声音，分清是「文件不在」「文件在但读不出来」「读得出但打不开」还是「页面引用不对」。",
        "同时显示运行环境：浏览器内核、运行地址、是不是嵌在其他页面里、存储会不会被系统自动清理、还剩多少空间。",
        "检查只读取，不会修改、转换、删除或上传任何东西；结果里没有名字和文字，可以一键复制发给开发者。",
        "照片或视频出问题时，本机记录会写下是哪一步出的问题（保存、读取、临时地址失效、解码）和错误类型，方便查原因。",
      ],
    },
    en: {
      title: "New “Check photos & videos” to find out why a photo won't open",
      items: [
        "Settings → Data & privacy has a new “Check photos & videos”: every photo, video and sound your pages use is checked and sorted into missing, stored but unreadable, read but won't open, or an invalid reference.",
        "It also shows where the app runs: browser engine, address, whether it is embedded in another page, whether storage may be cleared by the system, and space left.",
        "The check only reads — nothing is changed, converted, deleted or uploaded — and the result has no names or words, so it can be copied to the developer.",
        "When a photo or video fails, the local log now notes which step failed (save, read, temporary address, decode) and the error type.",
      ],
    },
  },
  {
    version: "10.21",
    date: "2026-11-12",
    zh: {
      title: "照片和视频存得更牢，出问题会如实告诉你",
      items: [
        "新加的照片和视频现在按原始文件内容存进这台设备，存完会马上读回来核对一遍，确认无误才算存好。",
        "以前存下的照片和视频照常打开，第一次打开时会悄悄换成更稳的存法：同一个文件、同一个编号，不删除任何东西。",
        "右上角的「已保存」只有在这一页用到的照片和视频都确实存在时才会出现；有文件没存进去时会显示「保存失败」，告诉你是几个照片或视频，请你重新添加；文字照常保存。",
        "如果某张照片真的读取不到，页面上会写着「照片读取不到」，不会换成别的图片；页面里的文字和其他内容都不受影响。",
        "照片或视频偶尔加载失败时会自动重新读取一次。",
        "备份会把照片和视频本身一起导出；恢复到另一台设备后都能打开。",
      ],
    },
    en: {
      title: "Photos and videos are kept more safely — and you're told if one is missing",
      items: [
        "New photos and videos are stored on this device as their original file contents, read back and checked right after saving.",
        "Photos and videos saved before open as usual, and move to the safer storage the first time they open — same file, same id, nothing deleted.",
        "“Saved” at the top only appears when every photo and video on the page is really there; if one isn't, it says “Not saved”, how many photos or videos to add again, and that your words are kept.",
        "A photo that really can't be read says “Photo can't be read” on the page instead of showing another picture; the words and everything else stay.",
        "A photo or video that fails to load is read again once, automatically.",
        "Backups include the photos and videos themselves, and open after restoring on another device.",
      ],
    },
  },
  {
    version: "10.20",
    date: "2026-11-12",
    zh: {
      title: "照片的形状、裁剪和排版分开了",
      items: [
        "加照片后不会再自动弹出排版：一张照片会直接选中；多张时下面会出现一条「试试排版」的小提示，不想用点 × 就好。",
        "选中照片后，下面依次是：形状、裁剪画面、调整、替换、图层、删除。",
        "「形状」只改照片框的样子（圆形、拱形、心形、相框、胶带……），不会改动照片里显示的部分。",
        "「裁剪画面」是全屏的：拖四个角和四条边选范围，单指拖动画面、双指缩放，可选原比例、1:1、3:4、16:9 等，也能旋转 90°。",
        "裁剪不会改动原图，随时可以重新裁或恢复；可以撤销 / 重做，阅读模式和导出也会按裁好的样子显示。",
        "多张照片时，「试试排版」的提示不会再挡住下面的页面条。",
      ],
    },
    en: {
      title: "Shape, crop and layout are now separate",
      items: [
        "Adding photos no longer opens Layout: one photo is selected right away; with several, a small “Try a layout” hint appears — tap × to ignore it.",
        "A selected photo's tools are: Shape, Crop, Adjust, Replace, Layer, Delete.",
        "Shape only changes the frame (circle, arch, heart, frames, tape…), never which part of the photo shows.",
        "Crop is full screen: drag the corners and edges, move the picture with one finger, pinch to zoom, pick Original, 1:1, 3:4, 16:9… and rotate 90°.",
        "Cropping never changes the original photo — re-crop or reset any time; undo / redo work, and the reader and exports show the crop.",
        "With several photos, the layout hint no longer covers the page strip.",
      ],
    },
  },
  {
    version: "10.19",
    date: "2026-11-12",
    zh: {
      title: "杂志模式：每张照片写一句，直接换字体",
      items: [
        "「Aa 改文字」现在以照片为主：上面一排是这个 Moment 的真实照片缩略图，标着 1、2、3，点哪张就给哪张写一句；也可以写一句给整个 Moment。",
        "拍摄时间相同的照片也分得清：每句话都跟着那张照片走，排版时就放在那张照片的下面（放不下时放在上面），不会跑到别的照片旁边。",
        "切换照片、换杂志 / 手账 / 拼贴、重新排版、调整分组，写好的字都还在，并且仍然对着原来的照片。",
        "在同一个面板里直接换字体（宋体、黑体、楷体、文楷……）、大小、加粗、颜色和对齐，上面的页面马上就变；进入「自定义」后这些样式也都保留。",
        "直接点页面上的某张照片，就会打开那张照片的文字。",
      ],
    },
    en: {
      title: "Magazine view: a line for each photo, and fonts right there",
      items: [
        "“Aa Edit words” is now photo by photo: a row of the Moment's real thumbnails, numbered 1, 2, 3 — tap one to write its line, or write one line for the whole Moment.",
        "Photos taken at the same minute are told apart: each line belongs to its photo and is laid out right under it (or above when there's no room), never beside another one.",
        "Switching photos, styles (Editorial / Cozy / Collage), re-layout or regrouping keeps every line with its own photo.",
        "Change the font (Song, Hei, Kai, WenKai…), size, bold, colour and alignment in the same sheet and see the page change at once; Customize keeps it all.",
        "Tap a photo on the page to open its line directly.",
      ],
    },
  },
  {
    version: "10.18",
    date: "2026-11-12",
    zh: {
      title: "Captain 听得懂更多日常的话了",
      items: [
        "问 Captain 叫什么、几岁、喜欢吃什么，说你饿了、好忙、无聊、紧张、睡不着、想家，或者考砸了、升职了、过生日，Captain 都会接上对应的话。",
        "告诉它你做了什么（比如「今天吃了火锅」），它会用你的话接着问：「火锅！听起来不错。最喜欢哪一刻？」",
        "不知道写什么时跟它说一声，它会给你一个小题目；无聊时它会邀请你去「玩耍」丢毛线球。",
        "答不上来的问题，它会老实说「这个问题难倒我了」；难过的日子不说「别难过」，只是陪着你。",
        "这些都在你的设备上完成，不是 AI，也不会把你的话发到任何地方。",
      ],
    },
    en: {
      title: "Captain understands more everyday lines",
      items: [
        "Ask Captain's name, age or favourite food; say you're hungry, busy, bored, nervous, can't sleep, miss home, had a rough day, got good news or it's your birthday — Captain answers to fit.",
        "Tell it what you did (“I had coffee with a friend”) and it picks up your words: “Oh, coffee! Sounds nice. What was the best moment?”",
        "Not sure what to write? Say so and get a small prompt. Bored? Captain invites you to Play with the yarn ball.",
        "Questions it can't answer get an honest “that one's beyond me”; on hard days it never says “don't be sad” — it just stays with you.",
        "All on your device — not AI, and nothing you say is sent anywhere.",
      ],
    },
  },
  {
    version: "10.17",
    date: "2026-11-12",
    zh: {
      title: "和 Captain 玩毛线球：拖一拖、点一点，Captain 会接住",
      items: [
        "Captain's Corner 的「玩耍」变成一个大舞台：按住粉色毛线球拖到 Captain 爪子边松手，Captain 会抱住它开心大笑；丢到别处，球会自己滚回来。",
        "点一下毛线球，它会自己滚过去；戳戳 Captain 的身体，也会看到它开心的样子。",
        "柠檬帽和无帽都能玩，各用各的画：无帽版现在只有静态画，戳它会开心地跳一下。不会突然换装扮。",
        "还没画好的摸摸头、挠肚皮先收起来，不再显示「准备中」。",
        "系统开了「减少动态效果」时，只显示一张开心的画，不播放动画。iPhone App 里接住毛线球时会有一下轻轻的震动。",
      ],
    },
    en: {
      title: "Play yarn with Captain: drag it, tap it — Captain catches it",
      items: [
        "Play in Captain's Corner is now a big stage: drag the pink yarn ball to Captain's paws and let go — Captain hugs it and giggles; drop it elsewhere and it rolls back.",
        "Tap the ball and it rolls over by itself; poke Captain for a happy moment too.",
        "Both the lemon hat and no hat can play, each with its own pictures — the no-hat look only has a still for now and gives a happy hop. The look never switches by itself.",
        "Pat and tummy rub are tucked away until their art is ready — no more “coming soon”.",
        "With Reduce Motion on, one happy picture is shown instead of the animation. The iPhone app gives a light tap when Captain catches the ball.",
      ],
    },
  },
  {
    version: "10.16.1",
    date: "2026-11-12",
    zh: {
      title: "细节打磨：欢迎页换上 App 图标和小芽字标，五种字母印记更统一",
      items: [
        "欢迎页（实验室里才会出现）用 App 图标和带小芽的开铺手帐字标，去掉了像素小花和散落的表情。",
        "Apple 登录、邮箱登录还没有开放，只放在欢迎页底部标着「实验室 · 还没有开放」的虚线框里，不能点。",
        "五种字母印记的字母大小、边框粗细统一了：牛皮纸的字母变大，朱印的双圈变轻，手写体的中文不再压到下划线。",
        "选中的印记只有一圈细细的绿色描边，不再显得太重。",
      ],
    },
    en: {
      title: "Polish: the welcome page wears the app icon and sprout wordmark; the five monograms match",
      items: [
        "The welcome page (only in Labs) now shows the app icon and the Capiday wordmark with its sprout, instead of a pixel flower and scattered emoji.",
        "Apple and email sign-in are not available yet: they sit, disabled, in a dashed tray labelled “Labs · not available yet”.",
        "The five monograms now share one letter size and ring weight: Kraft's letter is larger, Seal's double ring lighter, and Script's Chinese no longer touches its stroke.",
        "The chosen monogram has one thin sage ring instead of a heavy outline.",
      ],
    },
  },
  {
    version: "10.16",
    date: "2026-11-11",
    zh: {
      title: "你的个人标记；日记音乐点了才响；同一天的每一页都能直接打开",
      items: [
        "编辑资料换成「属于你的小世界」：五种字母印记（纸片、朱印、牛皮纸、鼠尾草、手写）用你名字的第一个字，另外还有小芽。没选的时候显示小芽。",
        "以前选的表情头像会一直保留，在编辑资料里显示为「现在的头像」，只是不再提供新的表情选项。",
        "欢迎页只留名字和你现在的头像，挑头像在「设置 → 编辑资料」。",
        "看某一天的手帐时，背景音乐默认不响，点音乐按钮才播放，可以暂停；换到另一天也不会突然响。",
        "书本页里，同一天有好几页时，会显示这一天的每一页，点哪页就在阅读器打开哪页。",
      ],
    },
    en: {
      title: "Your own mark; a day's music plays only when tapped; every page of a day one tap away",
      items: [
        "Edit profile is now “A little world of your own”: five monograms of your name's first letter (Paper, Seal, Kraft, Sage, Script) and the sprout, which also shows when nothing is chosen.",
        "An emoji avatar you chose before stays, shown as “Current avatar”; new emoji are no longer offered.",
        "The welcome page keeps just your name and current mark — choose a mark in Settings → Edit profile.",
        "Reading a day, its music is silent until you tap it, and can be paused; moving to another day never starts it by surprise.",
        "In a book, a day with several pages shows each of them — tap one to open the reader right there.",
      ],
    },
  },
  {
    version: "10.15",
    date: "2026-11-11",
    zh: {
      title: "开发用的 Captain 本地对话：第 3 版（这个链接里看不到变化）",
      items: [
        "在 Mac 上用本机 Qwen 实测了三版说法：现在不再一直「喵」，也不会反复提帽子、尾巴和阳光，夸它时它知道是在夸自己。",
        "如果模型的回复和你说的语言不一样（比如你说中文它回英文），App 不会显示这句，改用 Captain 原来的回答。",
        "这些只在 Mac 上开发时使用，默认关闭；这个链接和 iPhone App 里的 Captain 不变。",
      ],
    },
    en: {
      title: "Captain's development-only local chat: version 3 (nothing changes in this link)",
      items: [
        "Three versions were tested with Qwen on the Mac: no more “meow” in every line, no more hat / tail / sunshine over and over, and a compliment is understood as being about Captain.",
        "If the model answers in a different language from yours (you write Chinese, it answers in English), the app drops that line and Captain answers the usual way.",
        "Only used while developing on a Mac and off by default; Captain in this link and the iPhone app is unchanged.",
      ],
    },
  },
  {
    version: "10.14",
    date: "2026-11-11",
    zh: {
      title: "iPhone App 第一次在模拟器里跑起来了",
      items: [
        "开铺手帐的 iPhone App 第一次在 Mac 的 Xcode 模拟器里构建并运行成功：首页、日历、书架和写手帐的页面都能正常打开。",
        "修好了操作指南在 iPhone App 里的位置：绿色圆环原来会比纸张低一截，现在会跟着纸张走，准确圈住要讲的地方。",
        "开发用的 Captain 本地模型对话换了一版说法：不再一直「喵」，不猜你的手帐里写了什么，也不老是劝你去写。这个只在 Mac 上开发时使用，这个链接里看不到。",
      ],
    },
    en: {
      title: "The iPhone app runs in the Simulator for the first time",
      items: [
        "The Capiday iPhone app was built and run in Xcode's Simulator on a Mac for the first time: Home, Calendar, the shelf and the page editor all open.",
        "Fixed the guide's position in the iPhone app: the green ring used to sit a little below the page; it now follows the page and circles the right spot.",
        "Captain's development-only local-model chat got a new voice: no more \u201cmeow\u201d in every line, no guessing what's in your journal, no nudging you to write. It is only used while developing on a Mac — not in this link.",
      ],
    },
  },
  {
    version: "10.13",
    date: "2026-11-11",
    zh: {
      title: "为在 Mac 上开发做准备（这个链接里看不到变化）",
      items: [
        "新增 Mac 本地开发说明和检查脚本：用于在你自己的 Mac 上运行网页预览、iPhone 模拟器，以及本地运行的 Qwen 模型（Ollama）。",
        "Captain 可以在开发时接入本机的 Qwen 模型来聊天：默认关闭，只有在 Mac 上用开发命令打开时才会启用；这个链接和 iPhone App 里都不会使用。",
        "接入后也只会发送你在 Captain 面板里打的那句话，不会发送手帐、照片或声音；模型没启动时，Captain 照常用原来的方式回答。",
      ],
    },
    en: {
      title: "Getting ready to develop on a Mac (nothing changes in this link)",
      items: [
        "New Mac development guide and check script: run the web preview, the iPhone Simulator and a Qwen model on your own Mac (Ollama).",
        "During development, Captain can chat through the Qwen model on that Mac. It is off by default and only turned on with a developer command on the Mac — never in this link or the iPhone app.",
        "Even then, only the line you type to Captain is sent — never your journal, photos or sound. When the model isn't running, Captain answers as before.",
      ],
    },
  },
  {
    version: "10.12",
    date: "2026-11-11",
    zh: {
      title: "排版更顺手：双击就能写字",
      items: [
        "轻点文字框是选中；双击直接开始写（键盘会出来），也可以继续点下方的「编辑」。单击不会再意外进入输入。",
        "按住文字框任何地方拖动都只会移动它。手指轻微抖动不再算作移动。",
        "控制点挪到了框外面：上方的 ↻ 转角度，角上的圆点改大小。它们不再盖住文字，触控范围也不会互相抢。放大缩小时控制点大小不变，转过角度的文字框也一样好用。",
        "文字颜色修好了：打字时点工具条上的颜色圆点就会展开整排颜色（‹ 返回），不会再被挤得点不到；「颜色」面板里当前颜色有勾选标记。新增橄榄绿和纸白（适合写在照片上），改完会自动保存。",
        "第一次打开编辑器时有三步小引导：移动元素、双击编辑文字、用控制点调整布局。可以跳过，只出现一次；之后在「更多 → 操作指南」随时再看。已经写过手帐的人不会因为更新被重新教学。",
        "第一次选中文字框时，会有一句「双击即可编辑文字」的小提示，只出现一次。",
      ],
    },
    en: {
      title: "Easier layout: double-tap to write",
      items: [
        "Tap a text box to select it; double-tap to start typing (the keyboard opens), or use Edit below. A single tap never starts typing by surprise.",
        "Press anywhere on a text box and drag: it only moves. A small wobble of the finger is no longer a move.",
        "The handles now sit outside the box: ↻ above turns it, the corner dot resizes it. They no longer cover the words or fight each other for your finger, keep their size when you zoom, and work on turned boxes too.",
        "Text colour fixed: while typing, tap the colour dot in the bar to open the full row of colours (‹ back) — no more slivers too small to tap — and the Colour sheet marks the colour in use. New: olive and paper white (for words on a photo). Changes save by themselves.",
        "A three-step guide the first time you open the editor: move things, double-tap to edit words, adjust with the handles. Skip it any time; it shows once, and More → How to opens it again. People who already keep pages are not taught again because of an update.",
        "The first time you select a text box, a small “Double-tap to edit the words” tip points at it — once.",
      ],
    },
  },
  {
    version: "10.11",
    date: "2026-11-11",
    zh: {
      title: "翻开一本手帐：全屏阅读",
      items: [
        "书本页最上面是「开始翻阅」（读过之后是「继续翻阅 · 第 N 页」，旁边可以「从封面开始」）；点封面也能翻开。「记录新的一页」和 PDF 分享放在下面。",
        "阅读时整个屏幕都是这本书，底部导航先收起来。书页保持原来的 4:5，照片、贴纸、文字格式都和编辑时一样，不会被裁切。",
        "封面不算页数：封面写「封面 · 共 8 页」，内页从「第 1 / 8 页」到「第 8 / 8 页」。",
        "左右滑动翻页，也可以点左右边缘；点中间显示或隐藏按钮。双击照片放大看，可以双指缩放和拖动；双指也能放大整页看小字。视频和声音只在你点了之后才播放。",
        "这本书的背景音乐默认不响，点右下角的 ♪ 才开始，可以暂停再继续。",
        "页面列表里点某一天，直接翻到那天的第一页；封面也在列表最前面。右下角的「所有页面」可以一下跳到任意一页。",
        "在阅读中点「编辑」，改完点完成或保存草稿，都会回到刚才那一页，显示最新的样子；新写好的一页保存后也会直接在阅读里打开。",
        "放不下的长文字，书页保持原样，下面有「阅读全文」。",
        "离开再回来，会记得读到哪一页（只记在这台设备上）。支持「减少动态效果」。",
      ],
    },
    en: {
      title: "Open a journal: full-screen reading",
      items: [
        "A book page now starts with “Read Book” (after reading, “Continue reading · page N”, with “Start from the cover”); tapping the cover opens it too. “Write a new page” and PDF sharing sit below.",
        "While reading, the book fills the screen and the bottom menu steps away. Pages keep their 4:5 shape with photos, stickers and text formatting exactly as made — never cropped.",
        "The cover is not a page: it reads “Cover · 8 pages”; pages go from “Page 1 of 8” to “Page 8 of 8”.",
        "Swipe or tap the left / right edge to turn; tap the middle to show or hide the controls. Double-tap a photo to look closely (pinch and drag); pinch the page to read small words. Video and sound play only when you tap them.",
        "The book's music is silent by default — tap ♪ to play, pause and continue.",
        "In the page list, a day opens straight at its first page; the cover is listed first. “All pages” jumps to any page.",
        "Edit from the reader, then finish or keep a draft: you come back to the same page, showing the change. A newly saved page also opens in the reader.",
        "Long words that don't fit keep the page as it is, with “Read the full text” below.",
        "Your place is remembered (on this device only). Reduce Motion is respected.",
      ],
    },
  },
  {
    version: "10.10",
    date: "2026-11-11",
    zh: {
      title: "设置页的小打磨",
      items: [
        "还没起名字时，顶部显示「我的小世界」和「给这个世界起个名字吧」，头像是一株小嫩芽，不再显示「还没有名字」。起了名字显示名字的首字；选过的头像照旧保留。",
        "Little Keeper 区域的 Captain 变大了一些，旁边多了「和 Captain 玩一会儿」，打开 Captain 的小角落（聊天、装扮都在那里）；设置页本身只管设置。",
        "数据与隐私更简洁：「备份与恢复」放在最前面，导出按钮更醒目；每一行只留一句说明。完整的隐私说明（备份文件的注意事项、大小限制、两个开关的细节、AI 的说明）都在「隐私说明」里，一条没少。",
        "检查了 iPhone 375 / 393 宽的屏幕：文字不小于 12px、多行文字有足够行距、开关和按钮至少 44px、最后一行不被底部导航挡住。顺手把「尚未接入」小标签调大了一点。",
        "六款主题颜色、中英文设置和你的偏好都没变。",
        "Captain 的小角落：键盘收起后，对话会停在最新一条。",
      ],
    },
    en: {
      title: "Small Settings polish",
      items: [
        "Before you choose a name, the top now reads “My little world” with “Give this world a name”, and a small sprout instead of “No name yet”. With a name it shows the first letter; an avatar you chose is kept.",
        "Captain is a little larger under Little Keeper, with a new “Spend a moment with Captain” that opens Captain's Corner (chat and looks live there); Settings itself stays for settings.",
        "Data & Privacy is calmer: Backup & restore comes first with a clearer export button, and each row has one line. The full privacy notes (backup safety, size limits, both switches in detail, AI) are all in Privacy notes.",
        "Checked on 375- and 393-wide iPhones: no text under 12px, enough room between lines, switches and buttons at least 44px, and the last row clear of the bottom bar. The “Not available yet” tag is slightly larger.",
        "The six colour themes, language and your preferences are unchanged.",
        "Captain's Corner: after the keyboard closes, the chat stays on the newest line.",
      ],
    },
  },
  {
    version: "10.9",
    date: "2026-11-11",
    zh: {
      title: "Captain 更懂你在说什么了；面板变成 Captain 的小角落",
      items: [
        "夸它、谢谢它、想摸摸它、问它在干嘛，Captain 都会好好回应，不再一律说「这个我还不会」。只有问「你会做什么」时，它才介绍自己能做的事。",
        "说「今天有点累，但是写完了一页」，它会先认可你写完了，而不是说「今天不写也没关系」。还没写、打算等会儿写、开心、难过也分开回应。",
        "听不懂的话，它会老实说没太懂，不会编事实，也不会假装理解。",
        "没有打开「翻看以前的页面」时，Captain 不会说出你页面的标题，也不再说「偷偷多看了两眼」这类话。",
        "面板顶部有三个标签：聊天、玩耍、装扮。「玩耍」（摸摸头、挠肚皮、玩毛线球）还在准备，要等正式动画画好，现在只说明即将到来。",
        "面板高度固定，发消息时不再跳动；点顶部的小横条或往上拉可以展开，往下拉先收回再关闭。聊起来以后，四个快捷操作会收成一行小按钮，自动滚到最新回复。",
        "仍然没有 AI，也不会发送任何内容。",
      ],
    },
    en: {
      title: "Captain gets what you mean a little better; the panel becomes Captain's Corner",
      items: [
        "Compliment it, thank it, want to pat it, ask what it's up to — Captain answers in kind instead of “I can't do that yet”. It lists what it can do only when you ask what it can do.",
        "Say “I'm tired, but I finished a page” and it recognises the page you finished rather than saying it's fine not to write. Not yet, later, happy and sad get their own replies too.",
        "When it doesn't understand, it says so plainly — no made-up facts, no pretending.",
        "Without “look at earlier pages” switched on, Captain never names your pages, and lines like “I sneaked a second look” are gone.",
        "Three tabs at the top: Chat, Play, Look. Play (head pats, belly rubs, the yarn ball) waits for Captain's real animation — for now it only says what's coming.",
        "The panel keeps one height, so it no longer jumps when you send; tap or pull up the little bar to expand, pull down to go back and then to close. Once you start chatting, the four shortcuts fold into one line and the newest reply stays in view.",
        "Still no AI, and nothing is sent anywhere.",
      ],
    },
  },
  {
    version: "10.8",
    date: "2026-11-11",
    zh: {
      title: "Captain 可以换装扮了（第一步）",
      items: [
        "Captain 面板的名字下面多了「装扮 ›」；设置 →「角色与装扮」里也有同一个选择。点一下就换，首页、面板、书架上的 Captain 一起变。",
        "现在有两个造型：柠檬帽（原来的样子），和抱着毛线球、不戴帽子的 Captain。",
        "没有金币、签到、亲密度，也不需要解锁——想换就换。",
        "小花夹子、毛线帽、青蛙帽、睡帽、围巾、铅笔、围裙还没有画稿。Captain 只用正式画稿，不用代码画，所以它们画好之后才会出现在这里。",
        "毛线球造型目前只有一张画（开心的样子），所以首页上是坐着的 Captain，而不是从卡片后面探头。",
      ],
    },
    en: {
      title: "Captain can change its look (first step)",
      items: [
        "Under Captain's name in the panel there is now “Look ›”; the same choice is in Settings → Character & look. One tap changes it — on Home, in the panel and by the shelf.",
        "Two looks for now: the lemon hat (as before), and Captain holding a ball of yarn, without a hat.",
        "No coins, check-ins or closeness levels, and nothing to unlock — change it whenever you like.",
        "Flower clip, knit hat, frog hat, sleep cap, scarf, pencil and apron have no artwork yet. Captain is only shown with real artwork, never drawn in code, so they will appear here once they are drawn.",
        "The yarn look has a single picture for now (happy), so on Home Captain sits there instead of peeking over the card.",
      ],
    },
  },
  {
    version: "10.7",
    date: "2026-11-11",
    zh: {
      title: "离开编辑器时：完成手帐、保存草稿，或继续编辑",
      items: [
        "编辑时点左上角返回，会问一句「要先收好这一页吗？」，三个选择：完成手帐、保存草稿、继续编辑。",
        "完成手帐：全部内容保存，这一天标记为「已完成」。以后还能再打开修改；不会发布或分享。和右上角的「完成」是同一个操作。",
        "保存草稿：封面、每一页、照片位置、文字格式都原样留着，这一天标记为「草稿」，下次从离开的那一页继续。",
        "继续编辑：关掉提示，纸面和选中的东西都不变。",
        "顶部现在同时显示两件事：「已保存」是内容已经存在这台设备上；下面一行小字「草稿 / 已完成」是这篇手帐做没做完。自动保存照常工作。",
        "草稿带一个低调的「草稿」标签：首页的故事卡片、书本里的页面列表、翻页、当天页面上都能看到；当天页面上有「继续编辑」。",
        "什么都没写就返回，直接离开，不留空草稿；只是打开看看已完成的手帐，返回时也不会问。",
        "如果保存失败，不会提示成功，也不会离开编辑器，内容留在页面上。",
        "以前用返回离开、没有点过「完成」的日子，现在会显示「草稿」；打开点一次「完成」即可。",
      ],
    },
    en: {
      title: "Leaving the editor: finish the entry, keep a draft, or keep editing",
      items: [
        "Tapping back while editing now asks “Put this away first?” with three choices: Finish entry, Keep as draft, Keep editing.",
        "Finish entry: everything is saved and the day is marked Completed. You can open and change it later; nothing is published or shared. It is the same step as Done at the top right.",
        "Keep as draft: the cover, every page, photo positions and text formatting stay as they are; the day is marked Draft and reopens on the page you left.",
        "Keep editing: the question closes; the paper and the selected item are unchanged.",
        "The top now shows two things: “Saved” means the content is stored on this device; the small line under it, Draft / Completed, says whether the entry is finished. Autosave works as before.",
        "A draft carries a quiet “Draft” tag: on Home's story card, in a book's page list, in the page reader and on the day page, which also has “Continue editing”.",
        "Going back with nothing written simply leaves (no empty draft); looking at a finished entry without changing it does not ask either.",
        "If saving fails, it never says it worked and the editor stays open with your work on the page.",
        "Days you left with back and never finished with Done now show “Draft”; open one and tap Done once.",
      ],
    },
  },
  {
    version: "10.6",
    date: "2026-11-11",
    action: "rich-demo",
    zh: {
      title: "文字可以只给几个字加粗、斜体、下划线了",
      action: "放一页格式示例到今天，试试看",
      items: [
        "在纸上打字时，文字工具条里多了 B / I / U / S：加粗、斜体、下划线、删除线。",
        "先选中几个字再点，只有这几个字变；同一段话里可以有普通、加粗、斜体、下划线，也可以叠加（比如又粗又带下划线）。",
        "没有选中文字、只有光标时点一下，接下来打的字就带这个格式；再点一下关掉。",
        "选中一个文本框（没有在打字）时，在「字体」面板里点 B / I / U / S 是给整个文本框加格式。",
        "按钮会亮起表示当前文字的格式；点按钮不会丢掉选中的文字。撤销 / 重做对格式同样有效。",
        "保存、刷新、再次编辑后格式都在；预览、翻页、导出的图片里样子一致。以前的纯文字手帐不受影响。",
        "中文字体没有真正的斜体，显示为向右倾斜的字。从别处粘贴进来的文字只保留文字本身，不带外面的字体、颜色和链接。",
        "顺便修了一个老问题：在文本框里打空格会被当成「打开图层面板」。",
      ],
    },
    en: {
      title: "Bold, italic and underline on just a few words",
      action: "Put an example page in today to try it",
      items: [
        "While typing on the paper, the text bar now has B / I / U / S: bold, italic, underline, strikethrough.",
        "Select a few words first and only they change; one paragraph can mix plain, bold, italic and underlined words, and looks can be combined (bold and underlined, say).",
        "With only a caret, tap one and the words you type next take that look; tap again to switch it off.",
        "With a text box selected (not being typed in), B / I / U / S in the Font panel format the whole box.",
        "The buttons light up to show the current look; tapping them does not lose the selected words. Undo / redo work for formatting too.",
        "The look stays after saving, reloading and editing again, and is the same in the preview, the page reader and exported pictures. Older plain-text pages are untouched.",
        "Chinese fonts have no true italic, so those words are shown slanted. Text pasted from elsewhere keeps only the words — no outside fonts, colours or links.",
        "Also fixed: a space typed inside a text box used to open the layer panel instead.",
      ],
    },
  },
  {
    version: "10.5",
    date: "2026-11-11",
    zh: {
      title: "Captain 面板：发送更清楚，没发出去的话不会丢",
      items: [
        "输入框右边是一个明显的「发送 ↑」按钮（鼠尾草绿）；没有字的时候是灰的，点不了。",
        "关闭只有右上角一个小小的 ×，也可以按住面板顶部往下拉；底部不再有任何会和「发送」混淆的关闭按钮。",
        "打了字没发就关掉面板，文字会留着；下次打开 Captain 还在。关闭面板不会自动发送，只有真的发出去才清空。",
        "回车是换行，不是发送；可以写几行。中文输入法还在选字时不会误发。",
        "发送后会先显示「正在想」的小圆点，这时不能重复发送。",
        "打字时面板里的快捷操作会先让开，输入框和发送按钮留在键盘上方。",
        "Captain 的样子、陪伴方式和回应内容都没变；这一版仍然没有 AI。",
      ],
    },
    en: {
      title: "Captain's panel: a clearer Send, and unsent words are kept",
      items: [
        "A clear sage “Send ↑” button sits right beside the field; it is grey and inactive while the field is empty.",
        "Closing is only the small × at the top right, or pulling the sheet down from its top; nothing at the bottom can be mistaken for Send any more.",
        "Words you typed but did not send stay when the panel closes, and are back the next time you open Captain. Closing never sends; the field empties only after a real send.",
        "Return adds a line instead of sending, so you can write a few lines. Nothing is sent while the Chinese input method is still choosing characters.",
        "After sending, small “thinking” dots show first, and a second send is blocked meanwhile.",
        "While typing, the shortcuts in the panel step aside so the field and Send stay above the keyboard.",
        "Captain's look, companion modes and replies are unchanged; there is still no AI in this version.",
      ],
    },
  },
  {
    version: "10.4",
    date: "2026-11-11",
    zh: {
      title: "设置页重新整理：My Capiday · 本机个人空间",
      items: [
        "设置页不再是 12 张大卡片，改成五组：个人资料、Little Keeper、外观与偏好、数据与隐私、关于与更多。整页长度不到原来的一半。",
        "最上面是「My Capiday · 本机个人空间」：如实写明资料和手帐只保存在这台设备、没有云端账号。点「编辑资料」可以改名字和头像。",
        "默认头像改成名字首字的圆形纸片；你选过的头像会继续保留。",
        "Little Keeper 只留预览和一行陪伴方式（安静 / 温柔 / 互动 / 关闭）；改名、翻看以前的页面、主动打招呼收进「角色与装扮」。",
        "主题颜色变成一行圆形色板；界面语言和每天提醒放在一起。",
        "数据与隐私：本机存储、备份与恢复、App 锁、两个隐私开关、隐私说明。「AI 小管家」标着「尚未接入」，开关不能打开——现在没有任何 AI。",
        "更新记录、功能介绍、许可证、示例内容、测试记录、实验室移到页面最下方，点开才显示。",
        "「退出登录」改名为「回到欢迎页（数据保留）」，只在实验室的登录页开启时出现——开铺手帐没有云端账号，谈不上退出。",
      ],
    },
    en: {
      title: "Settings, tidied: My Capiday · your space on this device",
      items: [
        "Settings is no longer twelve large cards but five groups: profile, Little Keeper, look & preferences, data & privacy, about & more. The page is less than half as long.",
        "At the top, “My Capiday · your space on this device”: it says plainly that profile and journals stay on this device and there is no cloud account. “Edit profile” changes the name and avatar.",
        "The default avatar is now a round paper chip with the first letter of your name; an avatar you chose is kept.",
        "Little Keeper keeps a preview and one line for the companion mode (Quiet / Gentle / Interactive / Off); renaming, looking back at earlier pages and greeting first moved into “Character & look”.",
        "Colour themes are a single row of round swatches; interface language and the daily reminder sit with them.",
        "Data & privacy: storage on this device, backup & restore, app lock, two privacy switches, privacy notes. “AI Keeper” is marked “Not available yet” and cannot be switched on — there is no AI at present.",
        "Update notes, feature tour, licences, sample content, test log and Labs moved to the bottom and open when tapped.",
        "“Sign out” is now “Back to the welcome page (data kept)”, shown only when the Labs sign-in page is on — Capiday has no cloud account to sign out of.",
      ],
    },
  },
  {
    version: "10.3",
    date: "2026-11-11",
    zh: {
      title: "Captain 会看情况说话了（不用 AI）",
      items: [
        "首页 Captain 旁边多了一个小标签「找 Captain」。点它或点 Captain，都会打开同一个面板。",
        "Captain 的第一句话会看今天的情况：今天写了几页、放了几张照片、最后一页叫什么、是不是很晚、是不是好几天没写。同一句话一周内不重复，也不会在你已经写过之后还问「今天有什么想记录的吗」。",
        "面板里可以和它说几句。它现在只会几件简单的事；不会的会直接说「这个我还不会」，不再对什么都回同一句。",
        "「整理今天的故事」：把今天的页面按时间排给你看，点哪一页就打开哪一页（只是展示，不改动手帐）。",
        "「回顾以前的回忆」：第一次会先问你能不能翻看以前的页面；同意后在这台设备上翻一页你自己的旧手帐。",
        "保存一页后「听听 Captain 怎么说」：会说这一页本身的事（几张照片、有没有声音、是不是今天的第一页）；去掉了每次都有的「（尾巴晃了晃）」。难过或很累的日子，仍然先回应你的心情。",
        "「帮我写一句话」需要 AI 小管家，现在还没有，面板里如实标着。这一版没有任何 AI，也不会发送你的手帐。",
      ],
    },
    en: {
      title: "Captain now speaks to the situation (no AI)",
      items: [
        "A small tag beside Captain on Home, “Ask Captain”. The tag and a tap on Captain open the same panel.",
        "Captain's first line fits the day: how many pages and photos today, the last page's name, whether it is late, whether it has been a few days. A line is not repeated within a week, and it no longer asks “anything to record today?” after you already wrote.",
        "You can say a few things to it. It only knows a few simple things for now; when it cannot help it says so instead of giving the same sentence to everything.",
        "“Sort out today's story”: today's pages in time order, each opening its own page (it only shows them; the journal is not changed).",
        "“Look back at a memory”: it asks first whether it may look at earlier pages; then it opens one of your own old pages, on this device.",
        "After saving a page, “Hear what Captain says” talks about the page itself (photos, sound, the first page today); the “(tail swishes)” after every reply is gone. Hard or tiring days are still met first.",
        "“Help me write a line” needs the AI keeper, which is not here yet — the panel says so. This version has no AI and sends nothing.",
      ],
    },
  },
  {
    version: "10.2",
    date: "2026-11-11",
    zh: {
      title: "首页往下滑：今天的故事和我的手帐",
      items: [
        "顶部不变。往下是「今天的故事」：同一天写的几页会排成一页回忆——照片来自当天各页，下面是标题和感想；其他页面各占一行，带着自己的时间和所属手帐。这只是展示方式，每一页的内容都没有被合并或改动，点哪一页就打开哪一页。",
        "只有文字的一页会显示成一张日记纸；长文字在首页折叠，点进去看全文。有视频或声音的页面会有标记。",
        "卡片下方多了「收藏于 · 手帐名」，点书名直接进那本手帐。",
        "今天还没记录时，会先请你开始写，再在下面放「最近的故事」（你自己最近的一篇，不会用示例冒充）。",
        "「今天要做的事」和习惯收成一行「今天的小计划」，点开才展开；展开或收起会记住。待办和习惯的数据都没有变。",
        "「我的手帐」：最近在写的那本放大，旁边只有一处「接着记一页」；其他手帐小一号立在旁边。「我的书 / 共同的书」切换在书架页。",
        "标题跟随语言：中文是「今天的故事 / 我的手帐」，英文是 Today's Story / My Library。",
        "修好：英文界面在小屏手机上，顶部「更多方式」下面的小字会把页面撑宽。",
      ],
    },
    en: {
      title: "Scrolling Home: Today's Story and My Library",
      items: [
        "The top is unchanged. Below it is Today's Story: the pages written on the same day are arranged as one memory — photos from across the day, then the title and words; each other page keeps its own line with its time and journal. It is only a way of showing them: no page is merged or changed, and each opens on its own.",
        "A page with only words is shown as a sheet of diary paper; long text is folded on Home and opens in full. Pages with video or sound are marked.",
        "Under the card, “In · journal name” opens that journal.",
        "With nothing written today you are invited to start, and your latest story is shown underneath (your own latest page, never a sample).",
        "To-dos and habits fold into one line, “Today's little plans”; it opens when tapped and remembers whether it was open. Their data is unchanged.",
        "My Library: the journal you are writing in is larger, with the only “Write the next page” link; the others stand beside it. The My / Shared switch is on the bookshelf page.",
        "Section titles follow the language: 今天的故事 / 我的手帐 in Chinese, Today's Story / My Library in English.",
        "Fixed: in English on small phones, the hint under “More ways” at the top made the page wider than the screen.",
      ],
    },
  },
  {
    version: "10.1",
    date: "2026-11-11",
    zh: {
      title: "选中什么，底部就出现什么工具（第二步）",
      items: [
        "点一下照片、文字或贴纸，底部那排工具换成它自己的：照片是 替换 · 裁切 · 调整 · 图层 · 删除；文字是 编辑 · 字体 · 颜色 · 对齐 · 图层 · 删除；贴纸是 图层 · 删除。左边的 × 回到 照片 · 文字 · 贴纸 · 更多。",
        "原来浮在纸上的黑色小菜单取消了，不再挡住内容。复制、置顶和上下层顺序在「图层」里。",
        "文字框：字体、字号、颜色、左中右对齐，改的只是选中的这一个；点「编辑」直接在纸上打字。",
        "「随手写」和「照片+一句」的标题、正文：打字时可以改字体、字号、颜色和对齐（位置仍由页面自动安排）。",
        "打字时的工具条里多了「转为自由文字框」：标题和正文会带着字体、字号、颜色、对齐变成可以拖动的文字框，不会重复、不会丢字，也可以撤销。",
        "导出的图片会按你选的对齐来画标题和正文。",
        "修好：在面板里点输入框（例如「页面信息」里的名字）时，光标有时会立刻丢失。",
      ],
    },
    en: {
      title: "The tools follow what you select (step 2)",
      items: [
        "Tap a photo, text or sticker and the bottom row becomes its own tools: Replace · Crop · Adjust · Layer · Delete for a photo; Edit · Font · Colour · Align · Layer · Delete for text; Layer · Delete for a sticker. × on the left returns to Photo · Text · Stickers · More.",
        "The black menu that floated over the paper is gone, so it no longer covers your content. Duplicate, to front and the stacking order are in Layer.",
        "Text boxes: font, size, colour and left / centre / right alignment change only the selected box; Edit lets you type right on the paper.",
        "Titles and words in “Just write” and “Photo + a line” take font, size, colour and alignment while you type (the page still places them).",
        "The typing bar has “Make it a free text box”: the title and words become movable text boxes with their font, size, colour and alignment — nothing doubled, nothing lost, and it can be undone.",
        "Exported pictures draw the title and words with the alignment you chose.",
        "Fixed: tapping a field inside a sheet (such as the page name in Page details) could lose the caret straight away.",
      ],
    },
  },
  {
    version: "10.0",
    date: "2026-11-11",
    zh: {
      title: "写手帐的页面重新整理了（第一步：外壳）",
      items: [
        "纸张变大了，占满屏幕中间；写一页不用再上下滚动。",
        "顶部只留：返回、这一页的名字（点它整理这一天的页面）、保存状态、预览、完成。",
        "底部只有四个工具：照片、文字、贴纸、更多。背景、版式、字体、手绘、视频、音频、心情等都在「更多」里，点进去后左上角 ‹ 可以回到「更多」。",
        "撤销和重做移到纸张左下方，不会挡住内容；没有可撤销的内容时是灰色。切到另一页后，撤销不会改到别的页面。",
        "日期、记到哪本手帐、时间、名字和说明、删除这一页，都收在「更多 → 页面信息」。",
        "分享、导出图片、导出视频移到「预览」（顶部的眼睛）里。",
        "顶部会显示 已保存 / 保存中 / 保存失败。保存失败时留在编辑页、内容不丢，点「保存失败」可以重试。",
        "点「完成」：保存好并回到刚保存的那一页（只读），需要时点「编辑这一页」再回来；不会自动公开或发到社区。",
        "这是第一步。选中照片、文字、贴纸时在底部出现各自的工具，是下一步。",
      ],
    },
    en: {
      title: "The writing screen, reorganised (step 1: the shell)",
      items: [
        "A larger sheet of paper in the middle of the screen; no more scrolling up and down to write a page.",
        "The top bar keeps only: back, the page's name (tap it to arrange the day's pages), the save state, preview and Done.",
        "Four tools at the bottom: Photo, Text, Stickers, More. Background, layout, font, drawing, video, audio, mood and the rest are in More; ‹ at the top left of a tool returns to More.",
        "Undo and redo moved under the paper at the lower left, never on your content; they are greyed out when there is nothing to undo. After switching pages, undo cannot change another page.",
        "Date, journal, time, name and caption, and deleting the page are in More → Page details.",
        "Share, export photo and export video moved into Preview (the eye at the top).",
        "The top bar shows Saved / Saving / Not saved. If saving fails you stay in the editor with everything kept; tap “Not saved” to try again.",
        "Done saves and shows the page you just saved (read-only); tap “Edit this page” to come back. Nothing is made public or posted to the community.",
        "This is step 1. Tools that appear at the bottom for a selected photo, text or sticker come next.",
      ],
    },
  },
  {
    version: "9.2",
    date: "2026-11-10",
    zh: {
      title: "换背景更好找了",
      items: [
        "写一页时，纸面下方多了一个「背景」按钮，点一下就能换页面背景（照片氛围、渐变、图案）和纸张。",
        "底部工具栏里原来的「纸张」改名为「背景」。",
        "修好：在 iPhone 上打完字、收起键盘后，底部那排工具（照片、版式、字体、背景、贴纸…）有时不再出现。现在键盘收起或点一下别处，它就回来。",
      ],
    },
    en: {
      title: "Changing the background is easier to find",
      items: [
        "While writing a page there is now a “Background” button right under the paper: page backgrounds (photo moods, gradients, patterns) and paper styles.",
        "“Paper” in the bottom tool row is now called “Background”.",
        "Fixed: on iPhone the bottom tool row sometimes stayed hidden after typing and closing the keyboard. It now returns when the keyboard closes or you tap elsewhere.",
      ],
    },
  },
  {
    version: "9.1",
    date: "2026-11-10",
    zh: {
      title: "Captain 的对话泡泡；面板字号统一",
      items: [
        "修好：在首页点 Captain 时，它说的话被挤成一个字一行。现在是一个正常的对话泡泡，带小尾巴指向 Captain；书架上的泡泡也一样。",
        "「认识 Little Keeper」和改名字的面板统一了字号：说明文字不再小到看不清，「就是它了」和「以后再说」两个按钮一样大。",
      ],
    },
    en: {
      title: "A speech bubble for Captain; consistent sheet type",
      items: [
        "Fixed: tapping Captain on Home squeezed its line to one character per row. It is now a proper speech bubble with a little tail pointing at Captain; the shelf bubble matches.",
        "The “Meet Little Keeper” and name sheets use one type scale: notes are readable, and the two buttons are the same size.",
      ],
    },
  },
  {
    version: "9.0",
    date: "2026-11-10",
    zh: {
      title: "首页 V9.0：照片手帐成为主入口",
      items: [
        "首页换成新的「文具店」排版：左边是大大的日期，旁边一句问候和「今天有什么值得记录？」。",
        "「照片手帐」变成一张有纸张厚度的大卡片，里面有两张拍立得，Captain 从卡片上沿探头；「选今天的照片」是唯一的主按钮。",
        "「只写几句 / 手绘 / 更多方式」收进下面一条安静的文具栏，不再是四个一样大的按钮。",
        "「今天的回忆」只显示你今天真正写的页（示例会标出「示例」）；还没写时是轻轻的空状态。",
        "小屏幕上照片不会压住文字或按钮。其他页面（日历、书架、Keeper 设置）会按顺序接着更新。",
      ],
    },
    en: {
      title: "Home V9.0: the photo journal leads",
      items: [
        "Home has a new stationery-shop layout: a large date, one greeting and “What's worth keeping today?”.",
        "The Photo Journal is now one paper card with two polaroids, Captain peeking over its top edge, and a single main button: “Choose today's photos”.",
        "Just write / Draw / More ways sit in one quiet stationery strip below — no more four equal buttons.",
        "“Today's memories” shows only pages you really kept today (samples are marked); before that, a light empty state.",
        "On small screens the photos never cover the text or the button. Calendar, My Books and Keeper settings follow next.",
      ],
    },
  },
  {
    version: "8.1",
    date: "2026-11-10",
    zh: {
      title: "正式 App 图标：探头的 Captain",
      items: [
        "开铺手帐用上了你确认的正式 App 图标：戴柠檬帽的 Captain 从奶油色手帐边探头，旁边是小花回形针、开铺手帐字样和小芽。",
        "iPhone App 的图标资源已经换好（1024 × 1024，不透明正方形，圆角由 iOS 自己加）。浏览器标签页的小图标、加到 iPhone 主屏幕时的图标也一起换了。",
        "图标直接使用原图，没有重画；只是去掉了原图外面一圈的空白和阴影，让图标铺满。",
      ],
    },
    en: {
      title: "Official app icon: Captain peeking",
      items: [
        "Capiday now uses your approved official app icon: Captain in the lemon hat peeking over a cream journal plaque, with the flower paper clip, the Capiday wordmark and the sprout.",
        "The iPhone app icon is in place (1024 × 1024, an opaque square; iOS adds the rounded shape). The browser tab icon and the “Add to Home Screen” icon changed too.",
        "The artwork is used as it is, never redrawn — only the empty margin and shadow around the original picture were left out so the icon fills its square.",
      ],
    },
  },
  {
    version: "8.0",
    date: "2026-11-10",
    zh: {
      title: "Captain 正式版：只保留 Captain，重新精细抠图；首页更安静",
      items: [
        "这一轮只有 Captain（灰蓝色小猫，柠檬帽）。小兔、小西高地和其他帽子先下架，等确认好美术再加。",
        "Captain 的四张图（默认、开心、睡觉、探头）全部从你的「Captain 角色视觉标准」重新抠图：毛发边缘保留柔和的毛尖、去掉了奶油色白边；不再带闪光线、zZ 字样和原图的阴影；三张站姿图同一尺寸、同一底线。",
        "首页：Captain 从「今天」卡片上沿探出头，两只爪子搭在卡片边上，带一点柔和阴影。它不再自己说欢迎语（首页已经有「Hi，今天是星期几」）；点它才说一句短话，5 秒后自己消失，不会把页面往下推。",
        "保存一页后，开心的 Captain 出现在那一页右上角的空白处，不再挡住「打开这一天」。点它不再换图假装动画，只是轻轻弹一下；平时只有很轻的呼吸，系统「减少动态效果」时完全不动。",
        "修好：和 Captain 聊天时，它的话被挤成一个字一行。现在气泡是正常宽度，输入框也换成了圆角样式。",
      ],
    },
    en: {
      title: "Captain, properly: Captain only, re-cut with care; a quieter Home",
      items: [
        "This round has Captain only (the grey-blue cat in the lemon hat). Bunny, Westie and the other hats are off until their art is approved.",
        "All four Captain pictures (Normal, Happy, Sleepy, Peek) are freshly cut from your Captain Character Reference: soft fur tips kept, no cream fringe, no sparkles, “zZ” or baked shadow; the three standing pictures share one size and baseline.",
        "Home: Captain peeks over the top of today's card with both paws on its edge and a soft shadow. It no longer adds its own greeting (Home already says hi); tap it for one short line that fades after 5 seconds without moving the page.",
        "After saving a page, a happy Captain appears in the page's empty top corner instead of over “Open this day”. A tap no longer swaps pictures to fake an animation — just a gentle bounce; otherwise only a very light breath, and nothing moves with Reduce Motion.",
        "Fixed: in the chat with Captain its replies were squeezed to one word per line. Bubbles are normal width now, with a rounded input.",
      ],
    },
  },
  {
    version: "7.9",
    date: "2026-11-10",
    zh: {
      title: "Little Keeper 换上你确认的 3D 角色图",
      items: [
        "Little Keeper 不再用代码画：现在直接使用你提供并授权的 3D 角色图，每个角色单独裁切成透明图片（不是整张角色表）。",
        "首页：Captain 用参考图里真正的「探头」姿势，头和爪子搭在今天卡片的上边；尺寸比参考图小，只是陪在旁边。晚上 10 点后换成睡觉的样子。",
        "三个小伙伴：小兔（小芽帽）、Captain 猫（柠檬帽，默认名字 Captain）、新加的小西高地（小芽帽）。设置里可以换帽子。",
        "暂时没有对应图片的姿势会用最接近的那张，不用代码假装：小兔和小西高地还没有探头图（首页先让卡片挡住下半身）；所有图都抱着本子和铅笔，还没有单独的「写字」动作；小兔没有睡觉 / 兴奋，Captain 和小西高地没有鼓励。这些需要补美术素材。",
      ],
    },
    en: {
      title: "Little Keeper now uses your approved 3D character art",
      items: [
        "Little Keeper is no longer drawn in code: it now uses the 3D character art you provided and authorised, each character cut out as its own transparent picture (never the whole sheet).",
        "Home: Captain uses the real Peek pose from your reference — head and paws over the top of today's card — smaller than in the reference, a companion beside the content. After 10 pm it shows the sleepy picture.",
        "Three companions: Bunny (sprout hat), Captain Cat (lemon hat, named Captain by default) and the new Westie (sprout hat). You can change hats in Settings.",
        "Poses without a picture yet use the closest real picture instead of a drawn stand-in: no Peek for Bunny and Westie (on Home the card hides their lower half for now); every picture holds the notebook and pencil, with no separate Writing pose; no Sleepy / Excited for Bunny, no Encouraging for Captain and Westie. These need more artwork.",
      ],
    },
  },
  {
    version: "7.8",
    date: "2026-11-10",
    zh: {
      title: "Little Keeper 换上毛绒新造型；首页变成一本小本子",
      items: [
        "Little Keeper 换了新造型：毛茸茸、大眼睛，从本子上方探出头、爪子搭在本子边上。小猫是灰色英短，戴着带叶子的柠檬毛线帽；小兔戴着小雏菊花环。长大后帽子上会多一朵小花，再多一枚金色小星星。",
        "首页「今天」卡片变成一本小本子：左边有铁环、四周一圈缝线；最上面是「Hi，名字！今天是星期几」和日期小牌子。",
        "记录的入口改成四个带小插画的方块：照片手帐（高亮）、只写几句、手绘、更多方式。",
        "品牌名旁边多了一颗小芽和一句「把日子，好好收藏」；首页「今天」的照片卡片上贴了一条纸胶带。",
        "修好：在设置里备份之后，「本机媒体」那一行用量不会再变成空白。",
      ],
    },
    en: {
      title: "Little Keeper's new plush look; Home becomes a little notebook",
      items: [
        "Little Keeper has a new look: fluffy, big-eyed, peeking over the notebook with paws on its edge. The cat is a grey shorthair in a knitted lemon hat with a leaf; the bunny wears a daisy crown. As they grow, a little flower and then a gold star appear.",
        "Home's “Today” card is now a little notebook: binder rings on the side, stitching all round, and “Hi, <name>! It's <weekday>” with a date tag at the top.",
        "Ways to start are four illustrated tiles: Photo journal (highlighted), Just write, Draw, More ways.",
        "A sprout beside the name and “Your life, beautifully collected.” underneath; washi tape on today's photo cards.",
        "Fixed: after backing up in Settings, the media-usage line no longer goes blank.",
      ],
    },
  },
  {
    version: "7.7",
    date: "2026-11-10",
    zh: {
      title: "Little Keeper：一个可选的小伙伴；首页「Hi，今天是星期几」；标签更好找",
      items: [
        "首页上方改成「Hi，你的名字！今天是星期几」，点一下就能设置怎么称呼你。",
        "新的可选小伙伴 Little Keeper：小兔或小猫，抱着本子和铅笔，软软的、会呼吸、眨眼、抖耳朵，头会跟着你的手指转一点，点它会弹一下。默认不开，首页只轻轻邀请一次。",
        "三种陪伴方式：安静（只陪着，不说话）、温柔（轻轻邀请你记录；只有你点「听听它怎么说」才回应那一页）、互动（可以点它聊几句、一起回看和整理；翻看以前的页面、主动打招呼都要你另外打开）。",
        "在纸上打字时它也安静地写；保存后会在本子上盖个章。它说的话都在这台设备上生成，你的日记不会被发送到任何地方；还没有接入 AI 服务，所以「允许发送给 AI」不能打开。",
        "它会随你记录的日子慢慢长大（新朋友 → 一起长大中 → Little Keeper）：每天最多长一点点；难过和开心的日子一样算；没来也不会退步，不用喂、不会生病。",
        "书架上也有它，点一下会聊聊你的手帐。随时可以在设置里换动物、改名字、换方式或关掉，关掉不会删除任何记录。",
        "手帐本标签多的时候，书架上只显示最常用的 3 个，其余的点「更多」可以搜索。",
      ],
    },
    en: {
      title: "Little Keeper, an optional companion; “Hi, it's <weekday>” on Home; easier tags",
      items: [
        "Home now greets you: “Hi, <your name>! It's <weekday>.” Tap it to set what to call you.",
        "Meet Little Keeper, an optional companion: a bunny or a cat with a notebook and pencil — soft, breathing, blinking, ears twitching, head turning a little toward your finger, bouncing when tapped. Off by default; Home invites you once.",
        "Three ways to keep you company: Quiet (just there), Gentle (a soft invitation; replies to a page only when you ask), Interactive (tap to chat, revisit and tidy up; looking at earlier pages and speaking first each need your OK).",
        "It writes quietly while you type and stamps the notebook after you save. Everything it says is made on this device; your journal is never sent anywhere. No AI service is connected, so “Allow sending to an AI service” stays off.",
        "It grows with the days you keep (New Friend → Growing Companion → Little Keeper): a little at most each day; sad and happy days count the same; nothing is lost when you're away — no feeding, no illness.",
        "It sits by your shelf in My Books too. Change the animal, name or mode, or turn it off, any time in Settings — turning it off deletes nothing.",
        "With many journal tags, the shelf shows the 3 most used; the rest are under “More”, with a search.",
      ],
    },
  },
  {
    version: "7.6",
    date: "2026-11-10",
    zh: {
      title: "搜索写过的东西、「那年今天」、每天的温柔提醒、给手帐本加标签",
      items: [
        "首页和日历右上角有放大镜：搜索标题、正文、纸上的字、#标签、习惯感想和做完的事；几个词用空格隔开就会都匹配，找到的字会标出来，点一下打开那一页。只在这台设备上搜索。",
        "「那年今天」：如果往年的今天记过，首页会出现「1 年前的今天」，带那天的照片和一句话；还没满一年时显示「一个月前的今天」。点 × 今天就不再显示；打开「首页隐藏今天的内容」时也不显示。",
        "设置里新增「每天的提醒」：选一个时间（默认晚上 9 点），iPhone 会轻轻问一句「今天有什么值得记的？」。用的是 iPhone 本地通知，不联网；今天已经记过了就不打扰；通知上可以直接「关闭每日提醒」，点通知会打开「今天怎么记？」。（网页里没法提醒，只在 iPhone App 里有效。）",
        "手帐本可以加标签：编辑手帐本时填「标签」（空格分开，带空格的标签前面加 #，例如 #self awareness）；书架上方可以按标签筛选，打开手帐本能看到它的标签，搜索也能搜到。",
        "首页「今天」卡片里的字用那一页自己的字体（以前总是默认字体，和页面里看起来不一样）。",
      ],
    },
    en: {
      title: "Search what you wrote, On this day, a gentle daily reminder, tags for your journals",
      items: [
        "A magnifier on Home and Calendar: search titles, words, text on the paper, #tags, habit notes and things done; several words must all match; matches are highlighted and a tap opens that page. Searching happens only on this device.",
        "On this day: if you kept this date in an earlier year, Home shows “1 year ago today” with that day's photo and a line; before a year has passed, “A month ago today”. × hides it for today; it also stays hidden with “Hide today on Home”.",
        "Settings → Daily reminder: pick a time (9 pm by default) and your iPhone gently asks “Anything worth keeping today?”. A local notification, nothing online; skipped once today is kept; “Turn off daily reminder” right on the notification, and tapping it opens “How shall we keep today?”. (The Web can't notify — iPhone app only.)",
        "Tags for journals: add “Tags” when editing a journal (spaces between; # before a tag with spaces, e.g. #self awareness); filter the shelf by tag, see them on the journal's page, and find them by search.",
        "Home's “Today” card now shows each page's words in that page's own fonts (it used to fall back to the default font).",
      ],
    },
  },
  {
    version: "7.5",
    date: "2026-11-10",
    zh: {
      title: "备份提醒；记录改存进本机数据库，写多少年都放得下",
      items: [
        "记录只在这台手机上，所以备份很重要：自己记了 3 天以上、还没备份过（或已经 14 天没备份）时，首页会出现一行小提醒，点「现在备份」就行；点 × 一周后再提醒。",
        "设置里能看到「上次备份：哪天（几天前）」。iPhone 上可以把备份文件存到「文件」或 iCloud 云盘。",
        "文字和页面改存进本机数据库（IndexedDB，和照片放在一起），比原来的浏览器小仓库大得多；就算原来的地方满了，也照样能保存，不会丢。",
        "第一次打开会自动把以前的记录搬过去，不用做任何事；还会请求浏览器 / iPhone 不要在空间不够时自动清掉这些数据。",
      ],
    },
    en: {
      title: "Backup reminders; your journal now lives in the device's database, room for years",
      items: [
        "Everything is only on this phone, so backups matter: once you've kept 3+ days with no backup (or none for 14 days), Home shows a one-line reminder — tap “Back up”; × waits a week.",
        "Settings shows when you last backed up. On iPhone, save the file to Files or iCloud Drive.",
        "Words and pages now live in the device's database (IndexedDB, next to your photos) — far roomier than before; even if the old store is full, saving still works and nothing is lost.",
        "The first start moves earlier pages over by itself; the app also asks the browser / iPhone not to clear this data when space runs low.",
      ],
    },
  },
  {
    version: "7.4",
    date: "2026-11-10",
    zh: {
      title: "App 锁：4 位密码，iPhone App 里可以用面容 ID",
      items: [
        "设置 →「隐私」→「App 锁」：设置 4 位密码（输入两次）。之后打开开铺手帐要先输入密码，锁着的时候下面的内容不能点也看不到。",
        "可以选离开多久后再锁上：立即、1 分钟或 5 分钟。",
        "密码只保存在这台设备上，而且只存加密后的校验值，不存密码本身。连续输错 5 次要等 30 秒再试（刷新页面也不能跳过）。",
        "iPhone App 里可以用面容 ID（或触控 ID）解锁，由 iOS 验证，开铺手帐拿不到你的面容或指纹；打开 App 锁后，切换 App 的预览里也只显示「开铺手帐」，不显示手帐内容。",
        "关掉或修改密码都要先输入现在的密码。「忘记密码？」会如实说明：我们无法帮你找回，记得定期备份。",
      ],
    },
    en: {
      title: "App lock: a 4-digit passcode, Face ID in the iPhone app",
      items: [
        "Settings → Privacy → App lock: set a 4-digit passcode (twice). Capiday then asks for it when opened; while locked, nothing underneath can be seen or tapped.",
        "Choose how long you can be away before it locks again: immediately, 1 minute or 5 minutes.",
        "The passcode stays on this device, stored only as a salted hash — never the passcode itself. Five wrong tries in a row mean a 30-second wait (a reload doesn't skip it).",
        "In the iPhone app, Face ID (or Touch ID) unlocks it — iOS checks it, Capiday never sees your face or fingerprint; with the lock on, the app switcher shows just “Capiday”, not your journal.",
        "Turning it off or changing the passcode asks for the current one first. “Forgot passcode?” says honestly that we can't recover it — back up now and then.",
      ],
    },
  },
  {
    version: "7.3",
    date: "2026-11-09",
    zh: {
      title: "删除习惯更好找：每个习惯有「✎ 编辑」",
      items: [
        "「我的习惯」里每个习惯下面有「✎ 编辑」按钮（原来是不显眼的「⋯」）：点开可以「编辑习惯」或「删除这个习惯」（会先问你，它的打卡记录也一起删除）。",
        "修好了习惯卡片左边的小图标跑到卡片外面的问题。",
        "习惯卡片下面改成两行：一周的小圆点一行，次数、编辑、成长书一行，小屏手机上也不会被截掉。",
      ],
    },
    en: {
      title: "Deleting a habit is easy to find: “✎ Edit” on each habit",
      items: [
        "Each habit in My habits has a “✎ Edit” button (it was an easy-to-miss “⋯”): open it to edit the habit or delete it (you're asked first; its check-ins go too).",
        "Fixed the little habit icons showing outside their cards.",
        "Under each habit: the week's dots on one line, then count, Edit and its book — nothing is cut off on small phones.",
      ],
    },
  },
  {
    version: "7.2",
    date: "2026-11-09",
    zh: {
      title: "保护隐私：今日清单默认不进导出，首页可以隐藏今天",
      items: [
        "今日清单（打卡的习惯、做完的事）是私人的：导出图片和分享给家人的 PDF 默认不再带它；想带的话在设置 →「隐私」里打开。",
        "设置 →「隐私」可以打开「首页隐藏今天的内容」：首页只显示「今天记了几页」，不显示照片和文字，别人看到你的手机时更安心。",
        "「隐私」里写清楚了：内容只存在这台设备上；放进来的照片不会留下拍摄地点（GPS）；App 不连接第三方服务、没有广告和追踪；社区等功能目前只是本机演示。",
      ],
    },
    en: {
      title: "Privacy: today's list stays out of exports; Home can hide today",
      items: [
        "Today's list (habits checked, things done) is private: exported pictures and PDFs shared with family no longer include it unless you switch it on in Settings → Privacy.",
        "Settings → Privacy → “Hide today on Home”: Home shows only how many pages you kept today — no photos or words — for when someone else sees your phone.",
        "Privacy now spells it out: everything stays on this device; photos you add keep no location (GPS); the app talks to no third-party service, no ads or tracking; community features are a local demo for now.",
      ],
    },
  },
  {
    version: "7.1",
    date: "2026-11-09",
    zh: {
      title: "那一天的「今日清单」放到页面后面，更安静",
      items: [
        "打开某一天时，「今日清单」不再放在最上面，而是放在这一天的页面后面，像一天的结尾。",
        "清单变成一行一行的 ✓：打卡的习惯和做完的事长得一样；不再每条都有大卡片和「写感想」。",
        "点习惯那一行：有感想就打开来看，没有就直接写。",
      ],
    },
    en: {
      title: "A day's “Today's list” moves after the pages, quieter",
      items: [
        "Opening a day, “Today's list” is no longer at the top: it comes after that day's pages, like the end of the day.",
        "The list is simple ✓ rows: habits checked and things done look alike — no big card and “Add a note” link for each.",
        "Tap a habit's row to read its note, or write one if there isn't one yet.",
      ],
    },
  },
  {
    version: "7.0",
    date: "2026-11-09",
    zh: {
      title: "首页「今天」卡片：每张照片一页，可以左右滑",
      items: [
        "首页「今天」卡片现在按照片来滑：今天放进页面的每张照片各占一张（带那一页的标题），只有文字的页面也有一张；下面的小圆点跟着走。",
        "以前是一页一张，今天只有一页（哪怕里面有好几张照片）时就滑不动；现在一页里的几张照片都能一张张看。",
        "当天跨页上自动放的照片副本不会重复出现。",
      ],
    },
    en: {
      title: "Home's “Today” card: one slide per photo, swipe through them",
      items: [
        "Home's “Today” card now swipes by photo: every photo put on today's pages gets its own slide (with that page's line), and pages that are only words get one too; the dots follow.",
        "Before, it was one slide per page, so a day with a single page (even with several photos) couldn't be swiped; now each photo on that page can be seen in turn.",
        "Copies of photos on the day spread are not shown twice.",
      ],
    },
  },
  {
    version: "6.9",
    date: "2026-11-09",
    zh: {
      title: "今天要做的事最多 8 件；今日清单画进导出图片和 PDF",
      items: [
        "「今天要做的事」从最多 5 件放宽到 8 件。",
        "导出图片时，当天第一页下面会多一条「今日清单」：打卡的习惯和做完的事，不会盖住页面本身。",
        "分享整本书的 PDF 里，每天的第一页也带着这条清单；这一页会稍微长一点，不会被压扁。",
        "翻书页上的「今日清单」现在会显示打卡习惯的名字（之前只显示做完的事）。",
        "习惯保留在「我的习惯」里，首页一行入口不变。",
      ],
    },
    en: {
      title: "Up to 8 things in Today's plan; the day's list in exported pictures and PDFs",
      items: [
        "“Today's plan” now holds up to 8 things (was 5).",
        "Exporting a picture of a day's first page adds a “Today's list” strip underneath: habits checked and things done, without covering the page.",
        "In a shared book's PDF, each day's first page carries the list too; that page is a little taller instead of squashed.",
        "The list on the flip book's page now names the habits checked (before, only the things done showed).",
        "Habits stay in My habits, with the one line on Home as before.",
      ],
    },
  },
  {
    version: "6.8",
    date: "2026-11-09",
    zh: {
      title: "首页「今天要做的事」，更新记录搬进设置",
      items: [
        "首页的习惯列表换成了空白的「今天要做的事」：写下今天要做的，做完打个勾（最多 5 件，人人可用，不再只在实验室里）。",
        "习惯还在：首页只留一行「我的习惯 · 今天 x/y 已完成 ›」，打卡、成长之书、每周回顾都在「我的习惯」里（书架上也有）。",
        "更新记录不再占首页：有新版本时，右上角设置齿轮上出现小红点；设置里的「更新记录」显示这次更新的内容，也能看全部。",
      ],
    },
    en: {
      title: "“Today's plan” on Home; update notes moved to Settings",
      items: [
        "Home's habit list is now a blank “Today's plan”: write what's on today and tick it off (up to 5, for everyone — no longer only in Labs).",
        "Habits are still here: Home keeps one line, “My habits · x/y done today ›”; check-ins, habit books and weekly reviews are in My habits (also on the shelf).",
        "Update notes no longer take space on Home: a small dot on the Settings gear when there's a new version; Settings → “Updates” shows what changed and the full list.",
      ],
    },
  },
  {
    version: "6.7",
    date: "2026-11-09",
    zh: {
      title: "保存后看到写好的那页、首页左右滑预览今天；拖动互换/替换照片、杂志风格；删习惯、补记昨天",
      items: [
        "「我的习惯」里每个习惯有「⋯」：可以改名字、改每周目标，或删除（会先问你，它的打卡记录也会一起删除）。",
        "忘了记？首页有「忘了记？补记昨天」；选的照片如果是昨天拍的，会自动记到昨天（预览里也可以改日期）。",
        "主题配色不再只在实验室里，设置里人人可用；字体里加了简单的默认黑体、宋体、楷体（用设备自带的字体）。",
        "编辑封面时，纸下面重复的「今天的标题和文字」框去掉了，直接在纸上打字；在纸上打完字马上就能点「撤销」。",
        "在「自定义」里，把一张照片拖到另一张上面松手，两张就会换位置；每张按自己的比例放进对方的框里，不会被裁掉。",
        "选中照片，工具条里多了「替换」：换一张照片，位置不变，框会跟着新照片的横竖比例调整。",
        "杂志风格：每页上方有「— 08:10 · MORNING」小标，标题更大、更像杂志标题，页脚有「CAPIDAY · NO. 09」；当天跨页有「CAPIDAY」刊头和大号日期，像一期杂志的封面。",
        "装饰贴纸会避开多行文字，不再碰到长句子。",
        "点「保存」后会直接翻到你刚写好的那一页（在手帐本里一页页翻），不再一下子跳回首页。",
        "首页「今天」卡片可以向右滑，下面有小圆点：一页页预览今天写过的字和放过的照片，点一下就打开那一页。",
        "「图库」直接在「今天怎么记？」里显示照片，点一张再开始写；选「我的相册」后取消，会回到原来的地方（首页或那个选择窗口），不会多出一张空白页。",
        "在纸上打字时，换字体只改正在写的那一处（标题或正文），和字号、颜色一样分开调整。",
        "首页「Aa 只写几句」去掉了「Aa」，就是「只写几句」：不放照片，直接在纸上写一页。",
      ],
    },
    en: {
      title: "See your page after Save, swipe through today on Home; swap/replace photos, Editorial; delete habits, fill in yesterday",
      items: [
        "Each habit in “My habits” has “⋯”: rename it, change its weekly goal, or delete it (you're asked first; its check-ins go too).",
        "Forgot a day? Home has “Forgot? Fill in yesterday”; photos taken yesterday go to yesterday by themselves (the preview's date can be changed).",
        "Colour themes are for everyone now, not only in Labs; the fonts include simple Sans, Serif and Kai defaults (your device's own fonts).",
        "The cover's duplicate “Today's title and words” box under the paper is gone — type on the paper; typing there can be undone right away.",
        "In Customize, drag a photo onto another and let go: they change places, each fitted into the other's frame in its own shape, never cropped.",
        "Select a photo and tap “Replace”: the new photo takes the same place, and the frame follows its shape.",
        "Editorial: a “— 08:10 · MORNING” kicker on each page, a bigger headline and a “CAPIDAY · NO. 09” folio; the day spread gets a CAPIDAY masthead and a big date, like a magazine cover.",
        "Stickers now keep clear of longer, multi-line words.",
        "After Save you see the page you just made, open in its journal (turn the pages), instead of jumping back to Home.",
        "Home's “Today” card swipes sideways, with dots below: preview today's words and photos page by page; tap one to open it.",
        "“Library” shows its photos right in “How shall we keep today?” — tap one, then start; cancelling “My photos” takes you back where you were (Home or that sheet), with no empty page left behind.",
        "Typing on the paper, a new font changes only what you're writing (the title or the words), like size and colour.",
        "Home's “Aa Just write” is now simply “Just write”: no photos, write a page on paper.",
      ],
    },
  },
  {
    version: "6.6",
    date: "2026-11-09",
    zh: {
      title: "成长合并进「今天」：首页打卡、今日清单、书架上的「我的习惯」",
      items: [
        "底部导航少了「成长」：现在是 首页 / 日历 / ＋ / 书架。",
        "首页「今天」卡片里有「今天的小习惯」，一点就打卡；「我的习惯 ›」打开成长之书、统计、每周回顾和习惯设置。",
        "书架上多了一本「我的习惯」，和其他书放在一起。",
        "打过卡的习惯（和做完的事）会以「今日清单」小便签出现在那一天的阅读页最上面，翻书时也会出现在那天的第一页下方。",
        "实验室：首页可以写「今天想做的事」，最多 5 件，打勾、删除；没做完的不会自动挪到明天，第二天可以点「搬到今天」。",
      ],
    },
    en: {
      title: "Growth is part of your day: check in on Home, today's list, “My habits” on the shelf",
      items: [
        "No more Growth tab: the menu is Home / Calendar / ＋ / Books.",
        "Home's “today” card has your little habits — one tap to check in; “My habits ›” opens the growth journey, stats, weekly reflections and habit settings.",
        "“My habits” also sits on the shelf with your other books.",
        "Habits checked (and things done) appear as a small “Today's list” at the top of that day, and under that day's first page when you flip the book.",
        "Labs: write up to 5 “things to do today” on Home, check or remove them; unfinished ones never move by themselves — tap “bring them here” the next day.",
      ],
    },
  },
  {
    version: "6.5",
    date: "2026-11-09",
    zh: {
      title: "Quick Create V2：选完照片就是一页好看的手账，三种风格",
      items: [
        "选完照片直接看到排好的初稿：几个 Moment 的一天会有一张「当天跨页」，再加每个 Moment 一页；不用先写字、不用先选模板。",
        "三种真正不同的风格，一键切换：杂志（大主图、衬线字、留白）、手账（拍立得、胶带、手写字、牛皮纸）、拼贴（错落叠放、柔色背景、贴纸）。照片、文字和顺序都会保留。",
        "想写的话，点页面或「写一句」就能给每个 Moment 写感想，页面会自动重新排好；不写也很好看。",
        "「重新排版」换一种构图；「调整分组」可以挪照片；「自定义」进入自由编辑。你自己调整过的页，换风格或重新排版前会先问你。",
        "照片按原比例放进相框，不会被裁掉；长句子会自动变小、换行，不会被截断。",
      ],
    },
    en: {
      title: "Quick Create V2: pick photos, get a beautiful page — in three styles",
      items: [
        "Right after picking photos you see a designed draft: a day spread for days with several Moments, plus one page per Moment. No words or template needed first.",
        "Three truly different styles, one tap to switch: Editorial (a big hero photo, serif type, white space), Cozy (Polaroids, tape, handwriting, kraft paper) and Collage (layered pieces, soft colour, stickers). Photos, words and order are kept.",
        "Want words? Tap the page or “Add words” to write a line for each Moment; the page re-arranges itself. It looks good without words too.",
        "“Re-layout” tries another composition; “Regroup” moves photos between Moments; “Customize” opens free editing. Pages you adjusted yourself are never changed without asking.",
        "Photos sit in frames of their own shape, never cropped; long lines shrink and wrap instead of being cut off.",
      ],
    },
  },
  {
    version: "6.4",
    date: "2026-11-09",
    zh: {
      title: "今天的故事更好看：一整套配色，装饰只放在空白处",
      items: [
        "一天的封面和每一页用同一套「配色」（纸张、字体、颜色和几枚贴纸），默认跟这本书的颜色走；预览里点「配色」可以一次换掉整天：奶油、樱花、鼠尾草、牛皮纸。",
        "只有一张照片的页会直接用大图；几张照片按配色的风格排。",
        "每页最多放 2 枚贴纸，只放在空白的角落，不会压住照片、文字或那一句话。",
        "很长的一句话会自动变小、最多两行，不再被截断；导出的图片和 PDF 也一样。",
      ],
    },
    en: {
      title: "Prettier stories: one style for the day, decorations only where it's empty",
      items: [
        "The cover and every page of a day share one style (paper, fonts, colours and a few stickers), matching the book by default; tap a style in the preview to change the whole day: Cream, Blush, Sage or Kraft.",
        "A page with one photo opens with it big; a few photos follow the style's mood.",
        "At most 2 stickers per page, only in empty corners — never over a photo, words or the caption.",
        "A long line gets smaller and may use two lines instead of being cut off, in exported pictures and PDFs too.",
      ],
    },
  },
  {
    version: "6.3",
    date: "2026-11-09",
    zh: {
      title: "今天的故事：选照片，自动排成一天",
      items: [
        "首页最上面问「今天有什么值得记录？」，点「选今天的照片」就开始，不用先选手帐本、模板或字体。",
        "照片会按拍摄时间自动分成几个 Moment（比如早上健身、下午咖啡、晚上做饭）；点一张照片可以挪到前一个 / 后一个 Moment，或从这张分开。",
        "每个 Moment 可以写一句（都能跳过），然后自动排成「封面时间线 + 每个 Moment 一页」，每页都能「换一种」，也能「自己调整」再回来。",
        "保存后直接打开这本书、翻到今天这几页；日历里也能看到。照片都在一个时间段的，还是和以前一样直接得到一页。",
      ],
    },
    en: {
      title: "Today's story: pick photos, get your day laid out",
      items: [
        "Home now asks “What's worth keeping today?” — tap “Pick today's photos” to start; no book, template or font to choose first.",
        "Photos are grouped into Moments by when they were taken (a morning workout, afternoon coffee, dinner); tap a photo to move it to the Moment before or after, or split there.",
        "Write a line for each Moment (or skip), and get a timeline cover plus one page per Moment; shuffle any page, or adjust it yourself and come back.",
        "Saving opens the book at today's pages; the calendar has them too. Photos all from one time of day still make a single page, as before.",
      ],
    },
  },
  {
    version: "6.2",
    date: "2026-11-09",
    zh: {
      title: "更多音乐风格；可以调音量；整本书配一首音乐",
      items: [
        "新增 3 首原创音乐：清晨钢琴（钢琴）、晴天（欢快的尤克里里）、咖啡馆一角（爵士小三重奏 + 咖啡馆背景声）。现在一共 8 首。",
        "选音乐的面板最上面有音量条，这台设备会记住。",
        "打开一本书，在「列表 / 翻页」上方可以「给这本书配音乐」：翻开这本书、看这本书里的某一天时都会轻轻播放；某一页自己选了音乐时，放那一页的。",
        "导出视频时，没有自己音乐的页会带上这本书的音乐，音量跟你调的一样。",
      ],
    },
    en: {
      title: "More music styles, a volume control, and music for a whole book",
      items: [
        "Three new original pieces: Morning piano (piano), Sunny day (cheerful ukulele) and Café corner (a small jazz trio with café sounds) — eight in all.",
        "The music sheet has a volume slider at the top, remembered on this device.",
        "Open a book and choose “Add music to this book” above List / Flip: it plays while the book is open and when you read one of its days; a page with its own music plays that instead.",
        "A page without its own music takes its book's music into its video, at your volume.",
      ],
    },
  },
  {
    version: "6.1",
    date: "2026-11-09",
    zh: {
      title: "看到哪页，就在哪页编辑",
      items: [
        "用「翻页」看书时，每一页下面都有「✎ 编辑这一页」，点一下直接打开这一页，不用先回到那一天再找。",
        "在日历里看某一天时，每一页右上角有「✎ 编辑」，一下就能改（「⋯」里仍然可以改标题或删除）。",
        "改完点「保存」或左上角返回，会回到你刚才看的那一页。",
        "示例页没有编辑按钮（它们只是示范）。",
      ],
    },
    en: {
      title: "Edit a page right where you are reading it",
      items: [
        "Flipping a book page by page, every page has “✎ Edit this page” — no need to go to that day and find it first.",
        "Reading a day in the calendar, every page has “✎ Edit” at its top right (⋯ still has rename and delete).",
        "Save or ‹ takes you back to the page you were reading.",
        "Sample pages have no edit button (they are only examples).",
      ],
    },
  },
  {
    version: "6.0",
    date: "2026-11-09",
    zh: {
      title: "给页面配一首背景音乐",
      items: [
        "新增 5 首开铺手帐原创轻音乐：午后咖啡、窗外下雨、出门散步、晚安、海边。不是从音乐平台抓的歌，可以放心用在页面、视频和书里。",
        "写一页时点「♫ 声音 → 背景音乐」，或者在做好一页后点「♫ 配乐」，可以先试听再选。写的时候不会自动播放。",
        "在日历里看这一天、或用「翻页」看书翻到这一页时，音乐会轻轻循环播放；点「♫ 曲名」可以暂停。离开就停；放录音或视频时音乐会先暂停。",
        "导出这一页的视频时会带上这首音乐（只有音乐的页面导出 15 秒，结尾淡出）。",
      ],
    },
    en: {
      title: "Give a page some background music",
      items: [
        "Five original Capiday pieces: Afternoon coffee, Rain on the window, A little walk, Good night and By the sea. They are not songs taken from a music service, so they are free to use in your pages, videos and books.",
        "While writing, tap “♫ Sound → Background music”, or “♫ Music” after making a page; listen first, then choose. Nothing plays while you write.",
        "Reading the day in the calendar, or flipping the book to that page, plays it softly on a loop; tap “♫ name” to pause. It stops when you leave, and pauses when a voice note or video plays.",
        "The page's video carries the music (a page with only music makes a 15-second video that fades out).",
      ],
    },
  },
  {
    version: "5.9",
    date: "2026-11-09",
    zh: {
      title: "书可以像书一样一页一页翻",
      items: [
        "打开一本书，标题下面可以选「列表」或「翻页」，会记住你的选择。",
        "「翻页」先看封面（书名、日期范围、页数），再按日期一页一页往后看，示例页会标出来。",
        "左右滑动、点 ‹ ›，或按键盘左右键翻页，有翻书的小动画（系统设置“减少动态效果”时不播放）；每页下方「打开这一天」可以回到那天编辑。",
      ],
    },
    en: {
      title: "Read a book page by page, like a real book",
      items: [
        "Open a book and choose “List” or “Flip” under its title; your choice is remembered.",
        "“Flip” starts with the cover (title, dates, page count), then every page in date order; sample pages are marked.",
        "Swipe, tap ‹ ›, or use the arrow keys to turn pages with a little page-turn animation (off with “reduce motion”); “Open this day” under each page takes you back to edit it.",
      ],
    },
  },
  {
    version: "5.8",
    date: "2026-11-09",
    zh: {
      title: "照片不再被裁掉；保存一直够得着；示例不会变成你的封面",
      items: [
        "用自己的照片做整页（照片 + 一句话）时，整张照片都显示，四周用这张照片的模糊效果补满；「换一种」的大图样子也不再裁掉。",
        "往下滑、看不到上方「保存」时，工具栏上方会浮出一个「✓ 保存」。",
        "在有示例的日子里写，会从一张干净的新页开始，保存后示例就被你的页面替换；之前已经被当成自己封面的示例图和示例文字会自动清掉（你自己的页都保留）。",
      ],
    },
    en: {
      title: "No more cropped photos; Save always in reach; samples never become your cover",
      items: [
        "Your own photo as a whole page (photo + a line) is shown whole, with a soft blurred copy filling the edges; the big-photo shuffle look no longer crops either.",
        "Scroll down and a small “✓ Save” floats above the toolbar when the top Save is out of sight.",
        "Writing on a day that has a sample starts a clean page, and saving replaces the sample. A sample cover that was earlier kept as yours is cleared (your own pages stay).",
      ],
    },
  },
  {
    version: "5.7",
    date: "2026-11-09",
    zh: {
      title: "连续记录的小印章；看书时也能改标题、编辑或删除",
      items: [
        "首页显示「连续 N 天 · 本周 M 天」。每天记下第一页回到首页时，会盖下一个「连续 N 天」的小印章，还有纸片飘落；3、7、14、30 天会有特别的话。",
        "宽松规则：每周可以休息一天，连续不会断；示例不算。",
        "在日历里看某一天时：没标题的页点「＋ 加标题」，有标题的双击就能改；每页右上角「⋯」可以编辑这一页或删除。",
      ],
    },
    en: {
      title: "A little streak stamp; rename, edit or delete while reading",
      items: [
        "Home shows “N-day streak · M this week”. After today's first page, back on Home, a “Day N” stamp lands with a little paper confetti; 3, 7, 14 and 30 days get a special line.",
        "Gentle rule: one rest day a week won't break the streak; samples don't count.",
        "Reading a day: tap “＋ Add a title” on an untitled page, or double-click a title to change it; ⋯ on each page edits or deletes it.",
      ],
    },
  },
  {
    version: "5.6",
    date: "2026-11-09",
    zh: {
      title: "页面更清爽：选中更轻、没有重复的选项、打卡标签更好看",
      items: [
        "选中照片或卡片时，只有一圈细线和两个小圆点（右下角拉大、上方旋转），不再有白色方块。",
        "记到哪本书只在纸上方选一次，下面工具栏不再重复；视频、声音用纸下面的按钮加，加了之后工具栏才出现「声音」列表。",
        "插进页面的成长打卡变成一张带小勾和纸胶带的标签，不再是方框；连插几张会错开摆放。",
      ],
    },
    en: {
      title: "Cleaner pages: lighter selection, no repeated choices, nicer check-in labels",
      items: [
        "A selected photo or card shows a thin outline and two small dots (resize at the corner, rotate at the top) — no white square.",
        "The journal is chosen once, above the paper; the dock no longer repeats it. Video and sound are added under the paper; the dock lists them once there are some.",
        "A check-in on the page is now a soft label with a check and a strip of tape; several are placed apart.",
      ],
    },
  },
  {
    version: "5.5",
    date: "2026-11-09",
    zh: {
      title: "书架可以拖动排序，更多示例",
      items: [
        "书架上按住书脊拖到想放的位置（电脑上按住直接拖）；首页的书也按这个顺序。抽出一本书后也能「往前放 / 往后放」。英文书名会横着沿书脊排。",
        "点纸上的标题或文字，下面马上出现字体、字号、颜色；原来的「文字」按钮改名「加文字框」，它是新加一个文字框。",
        "成长：写过的打卡点「已写」先看内容，里面再点「编辑」；每个习惯的图标变成一本小书，点它就打开成长书。",
        "加了 6 天示例（咖啡、做饭、旅行、海边……），标着「示例」，在设置里可以一键移除。",
      ],
    },
    en: {
      title: "Drag to reorder the shelf, more samples",
      items: [
        "Hold a spine and drag it to a new place (with a mouse, just drag); Home follows the same order. A pulled-out book can also move earlier / later. English titles now run along the spine.",
        "Tap a title or words on the page: font, size and colour appear right below. The old “Text” button is now “Text box” — it adds a new box.",
        "Growth: a written check-in opens to read first, with Edit inside; each habit's icon is a little book that opens its growth book.",
        "Six sample days (coffee, cooking, travel, the beach…), marked “Sample”, removable in Settings.",
      ],
    },
  },
  {
    version: "5.4",
    date: "2026-11-09",
    zh: {
      title: "一个人记，家人一起看",
      items: [
        "书里新增「分享给家人看（PDF）」：整本书做成一个 PDF（封面 + 每一页，按日期排好），对方在微信、iMessage 里直接翻看，不用装 App。",
        "书架上推荐两本书：「我们俩」（情侣日常和纪念日）和「宝宝成长」。",
        "分享后会问一句「想让 TA 也能加照片吗？」——这个功能还在做，你的回答帮我们决定先做什么。",
      ],
    },
    en: {
      title: "You keep the book, family looks",
      items: [
        "New in every book: Share with family (PDF) — the whole book in one file (a cover, then every page by date) that opens in Messages or WhatsApp, no app needed.",
        "Two suggested books on the shelf: The two of us (everyday moments and anniversaries) and Growing up.",
        "After sharing we ask whether they should be able to add photos too — not built yet; your answer helps us decide.",
      ],
    },
  },
  {
    version: "5.3",
    date: "2026-11-09",
    zh: { title: "应用里可以看到更新记录", items: ["每次更新后，首页顶部会出现「新版本」卡片，点开就能看这次改了什么。", "设置里有完整的「更新记录」。"] },
    en: { title: "Updates now show in the app", items: ["After each update, a “New version” card appears at the top of Home — tap it to see what changed.", "Settings has the full update history."] },
  },
  {
    version: "5.2",
    date: "2026-11-09",
    zh: {
      title: "选几张照片，一页就排好了",
      items: [
        "「＋」→ 照片 + 一句话 → 从相册一次选几张：照片保持原来的横竖比例，自动排成一页。",
        "下面只有四个按钮：换一种（三种样子）、写一句话、分享、编辑；点「完成」就放进选好的书。",
        "分享会生成 Story 尺寸（9:16）的图片。",
        "社区、私信、我的主页 / 装扮 / 等级、共同的书、颜色主题、登录页先收进「设置 → 实验室」。",
        "设置里有「测试记录」：只记用了哪些功能、用了多久，不含文字和照片。",
      ],
    },
    en: {
      title: "Pick a few photos — the page lays itself out",
      items: [
        "＋ → Photo + a line → choose several photos: each keeps its own shape and the page is laid out for you.",
        "Just four buttons: Shuffle (three looks), Add a line, Share, Edit. Tap Done to keep it in your journal.",
        "Share makes a Story-size (9:16) picture.",
        "Community, messages, profile / decorating / levels, shared books, colour themes and sign-in now live in Settings → Labs.",
        "Settings has a Test log: which features you used and how long they took — no words or photos.",
      ],
    },
  },
  {
    version: "5.1",
    date: "2026-11-09",
    zh: {
      title: "一天 = 封面 + 每一页",
      items: [
        "封面用一句话总结这一天（可以不写），第 01 页、第 02 页……记录发生了什么。",
        "「整理顺序 / 删除」可以上移、下移、删除每一页。",
        "记录一天有三种方式：照片 + 一句话、随手写、手绘（支持 Apple Pencil 力度）。",
        "装扮空间：6 套一键套装、头像框、动态版式；等级改成文具店主题。",
      ],
    },
    en: {
      title: "A day = a cover + its pages",
      items: [
        "The cover sums up the day in one line (optional); Page 01, 02… keep what happened.",
        "“Reorder / delete” moves pages up or down or deletes them.",
        "Three ways to keep a day: photo + a line, just write, or draw (Apple Pencil pressure).",
        "Decorate: six one-tap looks, avatar frames, post layouts; stationery-shop levels.",
      ],
    },
  },
  {
    version: "5.0",
    date: "2026-11-09",
    zh: {
      title: "书架、杂志封面与照片库",
      items: ["书架可以切换「我的书 / 共同的书」，书脊像杂志。", "6 种杂志封面，照片按原比例显示。", "照片库换成真实照片，渐变和图案变成页面背景。"],
    },
    en: {
      title: "Shelf, magazine covers and the photo library",
      items: ["The shelf switches between My Books and Our Books, with magazine spines.", "Six magazine covers; photos keep their own shape.", "Real photos in the library; gradients and patterns became page backgrounds."],
    },
  },
];
export const LATEST = UPDATES[0].version;
export const SEEN_KEY = "little-days.seen-version";

export function noteFor(update, language) {
  return language === "en" ? update.en : update.zh;
}
// True when this device has not yet seen the newest update.
export function hasUnseen(storage = globalThis.localStorage) {
  try {
    return storage?.getItem(SEEN_KEY) !== LATEST;
  } catch {
    return false;
  }
}
export function markSeen(storage = globalThis.localStorage) {
  try {
    storage?.setItem(SEEN_KEY, LATEST);
  } catch {}
}
