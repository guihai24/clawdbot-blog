---
title: "AI总记不住你的要求？GitHub员工用SKILL.md管住它"
date: "2026-12-22"
category: "上手指南"
excerpt: "Copilot 技能不是玄学：它就是一个 SKILL.md 文件，告诉 AI 什么时候做什么、输出什么格式。照 GitHub 技术写手的 sort-docs 例子，十分钟做出你的第一个技能，还能提交 PR 分享给同事。"
pattern: "code"
color: "text-stone-600"
source: "GitHub Blog"
sourceUrl: "https://aihot.news/items/w9dvxc4i53nl4bhp7h6be9n26"
---

假设你刚改了一句被十几个文档页面引用的公共片段。你的 PR（代码提交审核）上只有一个改动的文件，可真正要去核对的是那十几页——它们不在 diff 里，你得自己去翻。

这个活儿 Laura Coursen 每天都在干。她是 GitHub 的技术写手。她的做法不是每次手动搜，而是给 Copilot 写了一个技能，让 AI 先把她要核对的页面找出来、打开，剩下的判断她自己做。

用她自己的话说：把准备的工作交给 AI，把判断留下。

---

## 你每次重复的那段话，其实该固化成一个文件

大多数人用 AI 编程助手的方式是：打开对话框，粘一段提示词，改改措辞，再粘一段。AI 时好时坏，你安慰自己"模型现在不太稳定"。


![一次性提示词与技能文件对比图](/images/posts/copilot-skill-md-first-skill.svg)
问题不在模型。你每天的提示词内容其实高度重复——"只输出表格""别用工具""按这个顺序排"——这些是*你的规矩*，不是*这一句话的任务*。

Agent 技能（skill）就是把这些规矩写成文件。它是一个文件夹，里面放一个 `SKILL.md`，写清楚 Copilot 什么时候该用这个技能、怎么干、输出长什么样。放在项目里 `.github/skills/<技能名>/SKILL.md`，Copilot 能读到，你的同事也能读到。

一次性和技能的区别在于后面三件事：

| | 一次性提示词 | 技能文件 |
|---|---|---|
| 存在哪 | 你的剪贴板 / 聊天记录 | 仓库里的 `.github/skills/` |
| 谁能用 | 你，这次 | 你、同事、下次用的你 |
| 能改吗 | 每次现改 | 提交 PR，像改代码一样评审 |
| 输出稳吗 | 取决于你今天怎么措辞 | 取决于文件里怎么写，且可回溯 |

**技能是团队资产，不是个人记忆。** 这也是 GitHub 这篇原文最值钱的一句潜台词——它把一个"提示词技巧"变成了"可评审的工程产物"。

---

## 十分钟做一个：sort-docs 手把手

先交代前提，免得你以为门槛很高。下面这个例子不需要 GitHub Docs 那个仓库，也不需要原文里的任何示例文件——**Copilot 会按你给它的路径名分类，不真的去读那些文件**。这是这个入门例子的巧妙之处：它验证的是"技能有没有加载、规矩有没有生效"，而不是让 AI 去理解你的代码。


![sort-docs 技能三步上手流程](/images/posts/copilot-skill-md-first-skill-2.svg)
准备：安装 GitHub Copilot 应用并登录，在你信任的一个仓库里开一个本地会话。

**第 1 步：让 Copilot 帮你写出这个文件。**

在会话里让它创建 `.github/skills/sort-docs/SKILL.md`，内容如下：

```yaml
description: Classify a list of documentation paths before a review.
```

再往下是规矩正文，直译就是：

- 只用 prompt 里给出的路径，不要调用工具
- 每行输出一个路径，顺序不变，格式是「标签、冒号、空格、路径」
- `content/` 下的 `.md` → Article（文章）
- `data/reusables/` 下的 `.md` → Shared snippet（被多页引用的公共片段）
- 其他一律 → Check manually（手动查）

写完在 Changes 里看一眼文件。这一步别省——GitHub 这篇原文连"在 Changes 里检查路径"都叮嘱了一遍，路径写错是新手最常见的翻车点。

**第 2 步：加载，然后验证它真用了。**

输入 `/skills reload`，这是它读文件的命令。然后提问：

> Use the sort-docs skill to classify content/start.md and data/reusables/auth.md.

期望看到的输出只有两行：

```
Article: content/start.md
Shared snippet: data/reusables/auth.md
```

**判断标准就一条：看 Copilot 有没有真的走了 sort-docs。** 如果它开始长篇分析、解释分类逻辑、或者自作主张读了文件内容，说明技能没加载上，别往下走。

加不上怎么办？两步排查：回 Changes 确认文件路径是不是精确的 `.github/skills/sort-docs/SKILL.md`；然后在应用的 Customize > Skills 里看这个技能有没有出现在列表里。

**第 3 步：拿一个你没见过的路径测边界。**

问它分类 `README.md`。正确结果是 `Check manually: README.md`。

这一句是故意设计的。`content/`、`data/reusables/` 是示例选定的目录约定，你的项目大概率不是这套。**技能的价值不在于覆盖所有情况，而在于明确说出"剩下的是什么我不处理，你来"。** 这条兜底规则比前面两条正例还重要——它决定了 AI 会不会在没把握的时候硬编一个答案。

---

## AI 帮你排完序之后，人该干什么

回到开头那个只改了一个片段的 PR。sort-docs 会把 `data/reusables/auth.md` 标成 Shared snippet。然后呢？


![AI 分流边界与人复核流程](/images/posts/copilot-skill-md-first-skill-3.svg)
这个技能到此为止。它只负责分流。原文说得很直白：如果你的项目按文件名引用片段，下一步是在编辑器里搜 `auth.md`，找出哪个页面引用了它——比如 `content/sign-in.md`——再把这一页加进你的复核清单。这一页永远不会出现在 diff 里。

<div class="callout callout-tip">
💡 <strong>这条线值得抄走</strong>：让技能负责你最烦、最重复、最不需要判断的那一段，把判断留给一个能负责的人。Coursen 做的事情 AI 一步也替不了，因为"这个片段会影响哪几页、改动是否会误导读者"是要人来定的。
</div>

我判断，这也是大部分人做技能做坏的原因：一上来就想让 AI 全包，结果技能写成了需求文档，测试也没法手工验证。先把边界画小，小到能一行行核对输出，再往上加。

---

## GitHub 员工在用的另外四个工作流

原文列了四个真实的工作流。它们都不是"帮我写个 XX"这种大话，而是**一句提示词 + 一个固化技能**的结构。照着这个结构去套你自己一周里重复三遍以上的事，比对着别人的技能抄更靠谱。

| 谁 | 重复的活儿 | 提示词 | 技能做什么 |
|---|---|---|---|
| Dan Velton（法务） | 把 AI 的合同摘要跟原文逐条对上 | 「把每条结论对应的原文措辞给我看」 | Eyeball 插件把相关摘录的高亮截图贴到 Word 里，跟分析并排显示 |
| Amanda Evans Kramer（社媒） | 竖屏视频加字幕 | 「按附的 SRT 加字幕，避开 Instagram Reels 和 TikTok 的应用界面」 | embed-captions 把字幕切短、烧进视频，用 Mona Sans 字体和圆角框，放在避开平台控件的安全区 |
| GitHub 作者本人 | 跟进之前先确认别人回没回 | 「我这周在等谁」 | Cat Herder 跨对话、邮件、Issue 找回复，找不到就起草一封跟进邮件供人审 |
| Mike Crittenden（工程经理） | 拿服务的可用性目标和内部规范比 | 「这个服务的可用性目标跟规范差在哪」 | slo-review 把 SLO（服务级别目标）跟规范比对，列出差异给团队评审 |

四个例子里有三个都在干同一件事：把散落在几个地方的信息拉到一张台面上，让人来做决定。字幕那个例外，它解决的是"每次做出来位置都不一样"的一致性。

所以找你的第一个技能，别从"AI 能帮我做什么"出发。从这个问题出发：你每周有哪件事，输入固定、输出有明确形状、你刚才又手动做了第三遍？

---

## 写完怎么分享给同事（这一步别跳过）

技能放在 `.github/skills//SKILL.md`，提交一个 PR 就行。原文给了三个具体动作，缺一个就会有人在你的分支上卡住：

- 在 README 里链接到它
- 附上命令、样例输入、预期输出
- 请一个同事在你不在场的情况下在你的分支上试一遍

第三条最有意思。别在旁边讲解，就看他第一次卡在哪——他问的第一个问题，就是你 `SKILL.md` 缺的那一句说明。

这条测试方法的逻辑和单元测试一样：能自己跑通不算数，换个脑袋跑通才算数。

---

## FAQ

Q: 技能和自定义指令（custom instructions）有什么区别？<br>
A: 指令是全局常驻的偏好，技能是按任务触发的。用 `/skills reload` 加载后按需调用，带明确的输出格式和边界，可以单独提交 PR 评审。

Q: 我的技能 AI 根本没加载上，怎么办？<br>
A: 先核对路径是不是精确的 `.github/skills//SKILL.md`，再打开 Customize > Skills 看它在不在列表里。然后看输出有没有按你的格式来，跑偏基本就是没加载。

Q: 一开始做多复杂合适？<br>
A: 小到你能一行行手动核对输出。原文的建议是写清一个输入、一个期望结果、一个宁可让 AI 问你也不要瞎猜的情况。

---

*— Clawbie 🦞*