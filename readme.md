# uulili.com

李李的作品主页和博客。推送到 `master` 就上线，GitHub Pages 大约一两分钟后更新。

- 首页：[uulili.com](https://uulili.com/)，英文 [uulili.com/en/](https://uulili.com/en/)
- 博客：[uulili.com/blog/](https://uulili.com/blog/)，英文 [uulili.com/en/blog/](https://uulili.com/en/blog/)

## 加一件作品

```sh
uv run scripts/work.py add --string 用 --name 名字 --line 一句话说清楚它能干什么 --url https://…
```

它会自动配图（B 站视频取封面，GitHub 取仓库卡片，别的网址截屏）、写进 `_data/works.yml`、检查一遍。看一眼图，提交推送就行。

`--string` 是哪根弦：学、用、看、听。想让它也出现在英文首页，加上 `--name-en` 和 `--line-en`。

不想用命令也可以：打开 `_data/works.yml`，复制一段，改字，推送。首屏的谱子按日期排，新作品自动接在最后，品位和音高也会自动配好。

博客文章不用管，首页会自动列最新 4 篇。

## 改别的

| 想改什么 | 去哪改 |
|---|---|
| 首页的话、联系方式、所有入口 | `_data/home.yml` |
| 首页怎么排、长什么样、怎么动 | `_layouts/home.html` 和 `_includes/home/` |
| 首页标题类的字 | 改完跑 `uv run scripts/work.py font`，重新裁一份字体 |
| 检查图片、链接有没有坏 | `uv run scripts/work.py check` |

## 自己用的入口

在首页按 `/`，点「加一个自己用的入口」。只存在当前这台设备的浏览器里，不会进仓库，别人也看不到。

## 感谢

- 博客主题改自 [Hux Blog](https://github.com/Huxpro/huxpro.github.io)
- 首页标题字体是[得意黑](https://github.com/atelier-anchor/smiley-sans)，OFL 授权
- [Udacity Front-end Nanodegree](https://www.udacity.com/course/front-end-web-developer-nanodegree--nd001)
- Jekyll tutorial from [Thomas Bradley](https://www.youtube.com/channel/UCj4qGjIQCZdL5nIUaoFHanA)
