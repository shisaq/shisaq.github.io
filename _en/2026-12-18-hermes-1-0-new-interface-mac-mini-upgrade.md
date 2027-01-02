---
title: "Hermes 1.0 Is Here: A Completely New Interface, Have You Upgraded Your Mac mini?"
subtitle: "What changed in 1.0, a side-by-side look at the old and new interfaces, the proxy pitfall for existing users upgrading, and how new users connect WeChat"
date: 2026-12-18
author: "Pixel Li"
header-img: "img/about-bg-walle.jpg"
tags: ["Hermes", "AI agent", "Mac mini", "WeChat", "upgrade guide"]
original: _posts/2026-12-18-Hermes-1.0来了-界面全变，你的Mac-mini升级了吗.md
translated_by: deepseek-chat
---
Hi everyone, I'm Pixel Li.

Last time I wrote [《My Mac mini runs 24 hours without shutting down》](https://mp.weixin.qq.com/s/Up9acOS4mPJgV_aIhyuJhQ), and the key to connecting people and the computer was the agent framework — Hermes. On one hand it connects the chat tools we use every day; on the other, it hooks into our cloud or local large models and gets things done by operating the local computer.

Hermes has just updated to **1.0** (1.0.6 was the latest when I wrote this). This is a version that goes from 0 to 1: the interface and the way things work are quite different, **it even looks like a new app**:

![Same Mac mini, classic interface on the left, new interface on the right](/img/hermes1-0-03.png)

What did a big version update like this change? Is it easy for new users to get started? Will existing users run into problems if they upgrade directly? Let's go through it quickly.

## What Hermes is

Hermes Agent is an **open-source AI assistant** developed by Nous Research, MIT licensed, free for commercial use.

Its core positioning is: "The agent that grows with you." — a "self-evolving Agent" that keeps growing as you use it.

You can think of the computer as a factory, and Hermes as the whole set of workers set up for it: recruiting, taking orders, scheduling, handing out tools, warehousing, returning receipts. The workers are agents, their brains are large models — you can rent a cloud model or choose a local one.

![Virtual factory architecture diagram](/img/hermes1-0-16.png)

I've set up a lot of **scheduled tasks** on my Mac mini. Thanks to the Mac mini running 24/7 without interruption, Hermes can faithfully run these tasks:

![Classic scheduled task list, currently 36 running normally on my computer](/img/hermes1-0-10.png)

For example, every morning at 9 it goes through the home network, hard drives, sync folders, media services, and the UPS that keeps things powered during an outage, one by one, and reports to me on WeChat right on time.

![Every morning at 9, the inspection result arrives in WeChat](/img/hermes1-0-02.png)

If I add a new service, I can also **tell it directly on WeChat** and have it do the deployment, and add it to the inspection list along the way.

## What changed in Hermes 1.0

### The interface is completely redone

This is the most obvious change. Here's the classic interface:

![Classic interface. Top left is "Sessions" and "Bots", the input box is at the bottom](/img/hermes1-0-img5.png)

And here's the new version:

![New interface. The input box moved to the middle, the left side is split into two columns](/img/hermes1-0-img6.png)

It can also **switch back to the classic interface with one click**.

![Switch between the two with one click](/img/hermes1-0-19.png)

I just upgraded recently, and quite a few features have been renamed and moved. It takes some getting used to, but I still think the new interface is friendlier, with the important things standing out and a sensible layout.

### Assistants are back in one list

I have **3 agent assistants** running on this Mac mini. The main assistant is connected to my personal WeChat and Feishu (Lark, a Chinese work chat app); of the other two, one is connected to my family's WeChat and one to the company's Feishu. Separate identities, so their contexts don't pollute each other.

The classic version did have categories too, but it **grouped by source**. To switch assistants you had to click the tiny avatar in the bottom left.

![Sessions in the classic version](/img/hermes1-0-14.png)

The new version groups **by assistant**: all assistants sit flat in one list:

![New version: under This device, 3 agents in a column](/img/hermes1-0-20.png)

And "Agents" on the left works like a résumé for each assistant — you can see at a glance the list of assistants you've created and each one's configuration.

For example, my main assistant: model choice, token usage, installed skills, scheduled tasks, all clear at a glance. If a task fails, it reminds me at the top right away.

![Main assistant's configuration page](/img/hermes1-0-21.png)

You can see a SUNO scheduled task failed. Good timing to talk about scheduled tasks.

### Scheduled tasks renamed "Routines"

In the classic version Hermes called them "scheduled tasks"; in the new version they're "**Routines**". Take my daily inspection as an example.

![Top: classic; bottom: new](/img/hermes1-0-06.png)

Open a routine and the run history, the schedule, and the delivery channel for results are all shown on the right. Tasks scheduled from the desktop app or the web version land their results in the **inbox**, with an unread marker, and you can reply right there to keep chatting.

The new version also groups all tasks into **needs attention, scheduled, paused, finished**, with failed tasks pinned to the top.

![The new routine list](/img/hermes1-0-17.png)

This is much more convenient than before. The failed task just now was one that regularly generates and downloads new bgm on SUNO; now I can notice it right away and fix it in time.

![Failure reason and one-click retry](/img/hermes1-0-11.png)

### Connections and the plugin market

The classic "Skills & Tools" entry is gone in the new version; it's been split across each assistant you configure. In its place, two entries on the left: **Connections** and **Hermes Market** (the translation isn't quite finished).

![Simplified Chinese interface on the same machine](/img/hermes1-0-04.png)

**Connections** covers 2 parts:

- **Messaging platforms**: WeChat, Feishu and other chat tools — that is, where we give the assistant instructions;
- **Apps**: external tools and services, with official ready-made connectors and self-added MCP. My assistant is connected to ChatGPT (OpenAI is generous, letting us connect directly with a subscription) and the to-do list Vikunja.

![Connections → Apps](/img/hermes1-0-18.png)

**Hermes Market** is where you install plugins. The number of plugins went from **1051 to 2918**, almost 3x.

Even WeChat and Feishu were pulled out of the main program in 1.0 and turned into **plugins**, just configured under "Connections". A bit like DeepSeek Harness's "everything is a plugin" — hats off to Da Fei Yu.

![Searching for Feishu in Hermes Market](/img/hermes1-0-07.png)

### "Artifacts" renamed "Library"

The images, files and links the agent generates and saves while working did exist in the classic version, called "**Artifacts**", but it wasn't intuitive enough and I never used it.

The new version renames it "**Library**", sorted into images, files and links, each marked with which conversation and which task produced it. Both searching and cleaning up are easier now.

![The new Library](/img/hermes1-0-12.png)

### Changes you can't see but are useful

- **Runs in the background at startup.** Not much to say about this; it's especially good for a Mac mini used as a home server.
- **Better restart logic.** When you add a chat platform, it no longer restarts entirely; when an upgrade requires a restart, it **finishes the tasks currently running first** and then restarts.
- **Simpler first-time setup.** There used to be several steps; now you only need to pick a model.

## For existing users: plugins may fail to install after upgrading

The desktop app shows this window when updating:

![Update window](/img/hermes1-0-15.png)

According to the official notes, WeChat and Feishu that you used before get their plugins installed automatically after the upgrade, with settings unchanged.

But that's exactly where the problem is. Plugins are **downloaded from GitHub**, which in mainland China usually needs a proxy, and after upgrading, Hermes restarts itself and then downloads the plugins — at that point **it may not go through your proxy**. If the log says Failed to connect to github.com, it's almost certainly the proxy.

> **Check installed plugins and logs**
>
> hermes plugins list
> ~/.hermes/logs/default-plugins.log

The workaround: make the proxy take effect in the terminal first, then install manually.

> **Replace 7890 with your proxy software's port, and work with your assistant's name**
>
> export https_proxy=http://127.0.0.1:7890
> export http_proxy=http://127.0.0.1:7890
> hermes plugins install feishu
> hermes -p work plugins install feishu
> hermes gateway restart

Of course, right now I'd rather hand it to AI to fix. I sent a screenshot of the error to Codex and it fixed it for me automatically. You can also send the following to your AI assistant:

> **Send this to your AI assistant**
>
> I upgraded Hermes to 1.0, and during the upgrade it said the plugins weren't installed. Now WeChat and Feishu don't respond. The plugins are downloaded from GitHub, so it's probably not going through the proxy. Please use the proxy on my computer to reinstall the plugins, and restart Hermes when done.
> Only deal with the plugins and the proxy, don't change my other settings; ask me before deleting or overwriting any files.

If you run into other problems during the upgrade, feel free to share them in the comments and we can sort them out together.

## Guide for new users

> **Official Hermes download**
>
> <https://hermesagent.com/>

After installing, go to **Connections → Messaging platforms**, find Weixin, and scan the QR code on screen with your phone's WeChat to connect to WeChat.

![Connections → Messaging platforms](/img/hermes1-0-13.png)

If you can't find Weixin under messaging platforms, it's most likely the plugin didn't download from GitHub. Follow the method in the previous section to make the terminal use the proxy, then run hermes plugins install weixin.

3 things to know:

1. It uses WeChat's official open interface, so you can connect with confidence.

2. **Keep it alive.** Because of WeChat's restrictions, the official session has to be kept alive: **every 24 hours you must send a message to the Agent on WeChat**, otherwise after 24 hours it automatically becomes inactive and you may not receive its messages.

3. **The computer running Hermes must stay on.** It works on your computer; if the computer is off or asleep, nobody answers in WeChat. That's why I put it on a Mac mini that's always on. If you don't have such a device for now, you can try a cloud computer, Laiye Worker. Following that article, you don't need to buy a device or keep your own computer on: [No Mac mini? You can still run 24 hours without shutting down: a guide to 4 cloud computers for free](https://mp.weixin.qq.com/s/sTFxi5dlMUzWadfdr69JhQ)

> **Hermes open-source project**
>
> <https://github.com/NousResearch/hermes-agent>

> **Official Hermes release notes (all versions are here)**
>
> <https://github.com/NousResearch/hermes-agent/releases>

## Final thoughts

From the old interface to 1.0, Hermes has put on a new outfit: all assistants in one list, failed tasks actively flagged, and plugins and connections each with their own entry. The renames and moved items take a while to get used to, but in use the new version really does **put the important things first and feel friendlier**.

After upgrading my Mac mini, WeChat, Feishu and those routines that report on time every day all work fine. Have you upgraded your Mac mini?

I'm Pixel Li. I hope this was helpful.

## Related posts

[My Mac mini runs 24 hours without shutting down, and does these things for me every day](https://mp.weixin.qq.com/s/Up9acOS4mPJgV_aIhyuJhQ)

[Mac mini home server: build a workbench in one sentence, project is open source](https://mp.weixin.qq.com/s/zdt7_JzSg99ziI7RdLP7OQ)

[No Mac mini? You can still run 24 hours without shutting down: a guide to 4 cloud computers for free](https://mp.weixin.qq.com/s/sTFxi5dlMUzWadfdr69JhQ)

## Blog edition additions

Blog edition additions: these posts too.

- [My Mac mini stays on 24 hours a day and does these things for me every day](/en/2026/11/24/mac-mini-24-7-home-server/)
- [Mac mini home server: build a workbench with one sentence, the project is open source](/en/2026/10/31/mac-mini-home-server-workbench-open-source/)
