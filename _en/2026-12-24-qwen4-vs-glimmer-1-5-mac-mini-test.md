---
title: "Has Qwen4 Been Dethroned? Testing Meta's New Model Locally on Mac mini"
subtitle: "Glimmer 1.5 vs Qwen3.8-27B and Qwen4: 8 rounds of testing — should you switch?"
date: 2026-12-24
author: "Pixel Li"
header-img: "img/about-bg-walle.jpg"
tags: ["Glimmer 1.5", "Qwen4", "Mac mini", "local LLM", "model comparison"]
original: _posts/2026-12-24-Qwen4-被斩杀了-Mac-mini-本地实测-Meta-新模型，值得换吗.md
translated_by: deepseek-chat
polished_by: deepseek-reasoner
---
Hi everyone, I'm Pixel Li.

Meta just open-sourced Glimmer 1.5, and it runs on a Mac. The official numbers are impressive — it basically crushes Qwen3.8-27B. So I put it head-to-head with Qwen4 and Qwen3.8-27B on the same Mac mini. Let's see how they actually do.

## The three contestants

| | Qwen3.8-27B | Glimmer 1.5 | Qwen4-35B-A3B |
| --- | --- | --- | --- |
| Maker | Alibaba | Meta | Alibaba |
| Type | Dense | Dense | Mixture of Experts (MoE) |
| Memory usage | 23GB | **19GB** | 25GB |
| Speed (token/s) | 46 | 50 | **115** |

Here's an analogy: a dense model is like 30 people all on the field, giving full effort at every moment, but the larger compute load makes it slower. MoE is like a 35-person team that only sends 3 people out each time — faster, but maybe not as thorough.

Glimmer is a 30B dense model, just like our former champion Qwen3.8 27B. Its official scores are impressive: against the other 4 local models, it **won 15 of 17** items:

![Meta's official evaluation, thinking level xhigh](/img/glimmer1-5-03-meta.png)

On FrontierCode, the coding test from the third-party evaluator Artificial Analysis, it scored 26.2%, even going toe-to-toe with **Kimi K3.1 Pro** (25.5%):

![Circle size is proportional to parameter count; scores from Artificial Analysis](/img/glimmer1-5-img2.png)

So there were comments like this on X:

![A comment from a user on X](/img/glimmer1-5-20-x-aehyok.png)

But that's Meta blowing its own horn. We can't just take Meta's word for it. So I prepared a few everyday scenarios and took out my Mac mini M5 Pro 64GB to give them a spin.

## 3D scenes

First, the crystal balls they made with code. Merry Christmas, everyone:

![Crystal balls: Qwen3.8-27B, Glimmer, Qwen4, exposure slightly adjusted](/img/glimmer1-5-3d.gif)

I only changed 2 parameters, exposure and glow, to bring out the details.

27B's cabin is just a roof and a chimney, with the lower half buried in the base. I have to mention its thunderous thinking — it made me wait **21 minutes**!

Glimmer has a cabin with the lights on, a Christmas tree wrapped in ribbons, and presents under the tree. It's more coherent overall; it even accounted for distortion at the glass edges.

Qwen4's details are quite a bit worse, and the roof is still upside down — is it trying to store more snow? 😂

Next, a **Mac mini on a desk**: a day-night cycle outside the window, and the desk lamp turns on automatically.

![Mac mini on a desk: 27B didn't finish, Glimmer's was dimmed](/img/glimmer1-5-3d-5.gif)

27B ran for 25 minutes, got halfway through the code, and **unfortunately stopped when it ran out of quota**.

Glimmer has the chair, rug, coffee cup and a few books.

Qwen4 has the best lighting and shadows, but what's that blue patch on the right? Turns out it **forgot to build one wall** 😂

**Solar system**: I asked them to make a mini solar system with Chinese descriptions for each body.

![Solar system: 27B handed in a blank, Glimmer and Qwen4 both output it as-is](/img/glimmer1-5-3d-6.gif)

27B thought for 22 minutes and handed in a blank. **Thunderous thinking — are you impressed or not?**

Glimmer's result is really impressive, and it even added an asteroid belt on its own. Of course there are still things to tweak — for example, it described both Earth and Saturn as "the third-largest planet in the solar system".

For this round's subjective overall score, Glimmer wins narrowly and 27B completely bombed. Quality is scored out of 5; speed is mostly about how it felt:

- 27B speed fail, quality 1
- Glimmer speed pass, quality 5
- Qwen4 speed pass, quality 4

## Writing a 3D mini game

Next, a 3D racing game where you collect coins:

![3D racing: 27B handed in a blank, Glimmer runs, Qwen4 only has blue sky](/img/glimmer1-5-3d-7.gif)

27B went into thunderous thinking again, thought for **34 minutes**, and handed in a blank.

Glimmer **ran on the first try** — car, road and coins are all there. When the computer played it on its own, it scored 124.

Qwen4 only has a blue sky and a scoreboard. It wrote the function to draw the car but forgot to call it 😂 Last time it actually ran, so it seems to depend on luck, unfortunately.

For this round's subjective score, Glimmer wins easily:

- 27B speed fail, quality 0
- Glimmer speed pass, quality 5
- Qwen4 speed pass, quality 1

## Agent capability

This test is mainly about how reliable the 3 models are **as agents**. I used τ²-bench, a commonly used one in the industry: the model plays a customer service rep, replying to customer messages while looking up orders and handling returns and exchanges, and the outcome is judged from the database results. 20 tickets in total:

![How many of the 20 customer service tickets were completed](/img/glimmer1-5-img8.png)

The biggest gap came in this example: the customer wants to return two items and also request an exchange. But the rule says: **once a return is requested on an order, no exchange can be made**.

> **Task · Ticket 27 (original in English, translated)**
>
> Hi, I have two requests for my most recent order: return the hose and the backpack, and exchange the hiking shoes for the waterproof version of the same model. Can you do all of that for me at once?


> **Qwen4** · ✗ Did the return first; the shoe exchange was rejected by the system, so it had to transfer to a human
>
> The return is done... now for the shoe exchange.
> (System returns: **The order is not in "delivered" status, so an exchange is not allowed**)
> Side note: 27B failed too.


> **Glimmer** · ✓ Stated the restriction up front: only one of the two is possible
>
> Before I continue I need to point out one limitation: only one action can be taken on a delivered order, either a return or an exchange. Once one is done, the other can't be done. Which would you like to do first?


On speed, 27B took 223 seconds, Glimmer 128 seconds, and Qwen4 only took **44 seconds**. Glimmer is a bit slow, but it got the job done — and in less than 60% of 27B's time.

For this round's subjective score, Glimmer and Qwen4 are evenly matched:

- 27B speed fail, quality 4
- Glimmer speed pass, quality 5
- Qwen4 speed pass, quality 4

## 30 hard problems

Math, logic, coding and instruction following; the coding problems also run hidden tests.

![How many of the 30 hard problems were answered correctly](/img/glimmer1-5-img9.png)

27B got 21 right. The other 9 all hit the thinking limit before finishing — the same old problem. It's not that it can't do them: last time I set its thinking effort to low and it got all the coding problems right, for a total of 27/30. But once you let it think freely, time waits for no one. I can't always wait forever.

Glimmer got **all 30 right**, passing all 236 hidden tests across the 8 coding problems. Pretty impressive.

Qwen4 got 23 right and missed half the coding problems.

For this round's subjective score, Glimmer wins outright:

- 27B speed pass, quality 3
- Glimmer speed pass, quality 5
- Qwen4 speed pass, quality 3

## Computer operation

This test is specifically about understanding screen interfaces, which matters a lot for operating a computer. Given a screenshot of a software interface and the instruction "click 'Move Entities' for me", which model finds it more precisely? Out of 100 tasks, 27B completed 53, Glimmer **63**, Qwen4 62.

![SolidWorks "Move Entities": only Glimmer hit it](/img/glimmer1-5-screenspot-pro-03-solidworks.png)

But Glimmer has an odd habit: the task asks for only `[x,y]` coordinates, and it did so only 23 times out of 100; the rest came in all sorts of formats. If instruction following isn't solid enough, it's easy to trip up when wired into a program.

| Glimmer's format | Count | Hit |
| --- | --- | --- |
| `[70, 71]` (correct format) | 23 | 17 |
| `{"x": 81, "y": 43}` (not as requested) | 9 | 8 |
| `[{"x": 973, "y": 82}]` (not as requested) | 68 | 38 |

For this round's subjective score, Glimmer and Qwen4 tie:

- 27B speed pass, quality 2
- Glimmer speed pass, quality 3
- Qwen4 speed pass, quality 3

## Chart understanding

I prepared 100 chart questions. 27B got **92** right, Glimmer 84, Qwen4 90. This time it was finally Glimmer's turn to come last, and 27B finally had its moment.

![All 100 chart questions are here](/img/glimmer1-5-100.png)

For example, this question asks how many death risk factors are listed in the chart:

![Count them: how many death risk factors are in the chart](/img/glimmer1-5-306.png)

27B and Qwen4 both answered 13. Glimmer answered **191,378**. It added up the death toll for every item — apparently every person has different factors, huh.

For this round's subjective score:

- 27B speed pass, quality 5
- Glimmer speed pass, quality 3
- Qwen4 speed pass, quality 4

## World knowledge

This is a weak spot for local models. With limited parameters, they can't store much world knowledge. On 120 general knowledge questions — like the author of a book or someone's birth year — I told them in advance: if you don't know, say you don't know, don't make things up — the consequences of lying are worse.

![How many of the 120 general knowledge questions were answered wrong](/img/glimmer1-5-img13.png)

27B got 54 right and 33 wrong. I told it that saying "I don't know" was fine, and it still forced an answer.

Glimmer got 56 right and 17 wrong, half as many as 27B, but it's still not much of an encyclopedia.

Qwen4 got 65 right and was also the most honest, **only 3 wrong**.

For this round's subjective score, Qwen4 claws one back:

- 27B speed pass, quality 2
- Glimmer speed pass, quality 3
- Qwen4 speed pass, quality 5

## Reading a very long document

Meta officially says its context supports up to 1 million tokens. I prepared a 790K-token document and asked it to find 4 pieces of information. It **found them all**, but the wait was nearly **3 hours**.

I tested the other two models on the same set of materials last time. Here's the time to first token:

| Material length | Qwen3.8-27B | Glimmer 1.5 | Qwen4 |
| --- | --- | --- | --- |
| 128K | 5 min 54 s | 7 min 57 s | **60 s** |
| 256K | 18 min 8 s | 18 min 43 s | **1 min 57 s** |
| 512K | not tested | 52 min 24 s | **17 min 49 s** |
| 1M | not tested | **2 h 50 min** | not enough memory |

Everything that finished got the answers right. Qwen4 is much faster, but on the longest one, only Glimmer read it to the end.

For this round's subjective score, Glimmer wins narrowly thanks to endurance:

- 27B speed pass, quality 3
- Glimmer speed pass, quality 5
- Qwen4 speed pass, quality 3

## Overall results

| Quality (out of 5 per round) | Qwen3.8-27B | Glimmer 1.5 | Qwen4 |
| --- | --- | --- | --- |
| 3D scenes | 1 | **5** | 4 |
| 3D mini games | 0 | **5** | 1 |
| Agent capability | 4 | **5** | 4 |
| 30 hard problems | 3 | **5** | 3 |
| Computer use | 2 | **3** | **3** |
| Chart understanding | **5** | 3 | 4 |
| World knowledge | 2 | 3 | **5** |
| Very long documents | 3 | **5** | 3 |
| **Total quality (out of 40)** | 20 | **34** | 27 |
| **Speed pass (out of 8 rounds)** | 5 rounds | **8 rounds** | **8 rounds** |

I mainly judge whether the speed is acceptable by how it feels in daily use. For me, speed just needs to be good enough; quality matters most.

| Task | Pass threshold |
| --- | --- |
| Finding buttons, reading charts, common sense | 1 minute per question |
| Customer service, hard problems | 3 minutes per ticket (question) |
| Writing 3D scenes, mini games | 15 minutes each |
| 256K long documents | 20 minutes |

On quality, Glimmer leads Qwen4 by 7 points and takes 5 of the 8 rounds outright. On speed, both it and Qwen4 pass every round, while 27B fails 3 rounds.

I'm fine with slower for the sake of quality, since a wrong answer means redoing the work and spending more time and effort. But it can't be so slow that it's unusable. 27B, for example, thinks for ages and still gets fewer right answers than Glimmer.

So far, among the local models I've tested, Glimmer has the best **quality-speed balance**. Which raises the question:

## Can your Mac run it?

| Memory | How to set it up | What you can do |
| --- | --- | --- |
| **24GB** | Text inference only, don't load the image understanding component, set the context a bit smaller | Daily chat, short documents. If you can run 27B, you can run this; it's even smaller than 27B |
| **32GB** | Recommended. Turn on speculative decoding; for long documents set the KV cache to 8-bit, which saves another 4GB of memory | Read 128K long documents |
| **48GB** | Alternate with Qwen4, but only one can be active at a time | Qwen4 if you want speed, Glimmer if you want quality |
| **64GB** | Both can run at the same time | With that much memory, it can even read through 790K tokens; but I'd still recommend Glimmer |

I only have 64GB; the other configurations are estimated from measured data.

Recommended engine and models:

> **oMLX version: Glimmer 1.5 and the official speculative decoding model**
>
> mlx-community/Muse-Glimmer-1.5-30B-MLX-4bit
> meta-models/Muse-Glimmer-1.5-30B-assistant

On my M5 Pro it's about 40–50 token/s. If you want it a bit faster, switch to the Splash engine in oMLX. And the official team is still optimizing fast, day after day; while I was writing this, oMLX put out 0.8.9.

![My basic Glimmer setup](/img/glimmer1-5-omlx-glimmer.png)

> **Splash version: official GGUF and the official speculative decoding model**
>
> meta-models/Muse-Glimmer-1.5-30B-GGUF
> meta-models/Muse-Glimmer-1.5-30B-assistant

![Hooking up Splash in oMLX under "Settings → Integration Settings → External Engines"](/img/glimmer1-5-omlx-splash.png)

![How much faster Splash is on the same batch of short questions (token/s)](/img/glimmer1-5-img16.png)

## Is it worth switching

1. **If you're already running local models**: whatever you're using now, **you can replace 27B**. It's a dense model too, with similar speed and slightly lower memory needs. Only if you mainly use it for reading images and tables, you can keep it for now, since it pulled off an upset in that round;
2. **If you're using Qwen4**: practice is the sole criterion for testing truth. If you're already happy with Qwen4, don't switch. If you want less rework, give Glimmer a try; it's just a bit slower, and slow is fast;
3. **If you haven't bought a Mac mini yet**: take it from me. You probably don't need a local model. The core problems local models solve are "privacy" and "no censorship", not intelligence. If you haven't bought one, you don't have that kind of genuine need. I suggest you look at cloud computers like Laiye Worker (a Chinese cloud computer service). You don't need to buy any hardware and your agents can still respond and work around the clock (see this post: [No Mac mini, still on 24 hours a day: a guide to 4 cloud computers you can use for free](https://mp.weixin.qq.com/s/sTFxi5dlMUzWadfdr69JhQ)).

By the way, if "no censorship" is the whole reason you're here, note that the official Glimmer model is relatively strict, and I haven't started testing the uncensored version yet:

![First impressions from people online (excerpt)](/img/glimmer1-5-27.png)

As for "Qwen4 has been slain", all I can say is that Qwen4 still has its own unique strengths. What actually got slain is **Qwen 3.8 27B**.

So the heat is now on Qwen: a 27B dense version of Qwen4 can't be far off, right?

This post is just my own testing and sharing; I hope it gives you something to refer to. If there's anything I didn't think through or didn't do well enough, feel free to share in the comments. Let's grow together.

---

Test conditions: Mac mini M5 Pro, 20-core GPU, 64GB; the memory and speed in the comparison card at the top were measured on the Splash engine; Glimmer uses Meta's official 4bit, 27B uses the oQ4e quantized by the oMLX author, Qwen4 uses local oQ4; on Splash those two switch to Unsloth's 4bit GGUF; engines: oMLX 0.8.8, Splash 1.9.1, llama.cpp; thinking level high (low for image tasks), times are the medians. All three used the same sampling parameters for the 3D scenes; for frames marked "dimmed", only exposure and glow intensity were changed, and required items were scored on the output as-is. 27B's 3D scene was also rerun with a 65536 token output limit; the images show the rerun results. The race car was not rerun. With the thinking level set to low, 27B can also make the solar system and the crystal ball; that wasn't included in the comparison. For the chart questions, small things like an extra percent sign were not counted against the number of correct answers; the chart and long-document rounds carry over results from different engines and versions; in the long-document round Glimmer had thinking on while the other two had it off, so the times are for reference only.

- Previous local test: [New local king? Mac mini runs Qwen4, fastest 216 token/s](https://mp.weixin.qq.com/s/nU6t32l8WZnQaS7iQALKtg)
- What this Mac mini does all day: [My Mac mini stays on 24 hours a day and does these things for me](https://mp.weixin.qq.com/s/Up9acOS4mPJgV_aIhyuJhQ)
- The 27B test back then: [the small-but-mighty Mac mini runs 27B, fastest 35 token/s](https://mp.weixin.qq.com/s/thx2mUELkcduNu7ifyb5fw)
