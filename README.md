# 彩色城市宣传图 · Color City Promo

一只麒麟从琉璃里跃出，钻进地面。接下来的四拍，彩墨从它的落点依次炸开，镜头穿过逐渐上色的街巷。

<p align="center">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/after.jpg">
    <img src="docs/flight.webp" width="640" alt="麒麟跃出琉璃，钻地后破土，连跳三个鼓面，彩墨从每个落点向外飞溅">
  </picture>
</p>

这是一个 **Codex Skill 和可独立运行的 Three.js 动画工程**。用它制作城市宣传短片、封面和片尾定帧。示例的建筑、麒麟、釉面和粒子由代码生成，渲染时无需生成式 AI 服务或 API Key。

**Color City Promo** is a Codex skill and a standalone Three.js renderer for ink-and-color city flythroughs. Render stills or a 40-second film locally, then align the splashes to your own music.

[先出一帧](#先出一帧) · [安装技能](#安装技能) · [40 秒分镜](references/storyboard.md) · [换地标、卡音乐和导出](references/workflow.md)

## 先出一帧

准备 Python 3.10+、Node.js 22、npm 和支持 WebGL 2 的 Chromium。下面使用 Bash 或 zsh。脚本会在仓库旁新建 `city-work`，避免把渲染产物和自己的素材写进技能。

```sh
git clone https://github.com/gui-lin/color-city-promo.git
K="$PWD/color-city-promo"
python3 "$K/scripts/start.py" city-work --guide qilin --title '花开满城，灯照万家'
cd city-work
npm ci
npx playwright-core install chromium
node render.mjs peek 102 960 6 png
```

打开 `city-work/exports/peek/00102.png` 查看破土后的彩墨。已有兼容 Chromium 时可以跳过下载，设置环境变量 `CHROMIUM` 指向它的可执行文件。中文题字需要本机的中文字体。

继续在 `city-work` 中试这几条命令。

| 想看什么 | 命令 | 结果 |
| --- | --- | --- |
| 四个落点的帧号和屏幕坐标 | `node cues.mjs` | 终端输出 JSON |
| 这个示例的最后一帧 | `node render.mjs end last 1920 32 png` | `exports/end/01199.png` |
| 3 秒连续动作 | `node render.mjs jump 78-167 960 6 jpg` | `checks/jump/` 下的 90 帧 |
| 全片关键帧 | `npm run proof` | `checks/proof/` 下的预览图 |

## 安装技能

只想在 Codex 里使用时，把仓库克隆到个人技能目录即可。已有同名技能时先保留原目录。

```sh
git clone https://github.com/gui-lin/color-city-promo.git "$HOME/.codex/skills/color-city-promo"
```

新会话里可以直接输入 `$color-city-promo`，也可以这样说。

> 用彩色城市宣传图，按我给的这批照片做一条 40 秒的水乡短片。从桥洞倒影里引出一尾金光，跟着音乐四个重音依次点亮石阶、船桨、窗棂和桥面。先给我看 3 秒样片。

[SKILL.md](SKILL.md) 说明了如何选当地引导物、组织转场和检查成片。也可以完全不用 Codex，直接修改工程。

## 换一座城

| 留出线稿 | 绕塔显色 | 金光击铃 |
| --- | --- | --- |
| ![塔周围保留线稿](docs/before.jpg) | ![塔面逐层显色](docs/after.jpg) | ![檐铃喷出红金颜料](docs/chime.jpg) |
| **莲灯出水** | **灯巷接力** | **五彩题字** |
| ![俯瞰水面升起莲灯](docs/water.jpg) | ![灯火沿街相继点亮](docs/lights.jpg) | ![夜色中的彩色片尾](docs/title.jpg) |

样板使用虚构的行进路线。`--city` 和 `--card` 只负责文字标注。制作真实城市时，需要按参考资料改造地标模型和机位。

- **引子和动作**　改 `overture/route.js` 和 `src/guide.js`。默认用一束金光，`--guide qilin` 启用麒麟。`--hits` 接受四个落点在成片中的秒数。
- **场景和镜头**　从 `src/sites.js` 找到建筑模型，从 `src/camera.js` 调整机位。`src/relay.js` 让金线、铃铛、红绸、水花和灯光接力。
- **标题和角标**　用 `project.json` 配置城市、地名、年份和祝词。`src/wish.js` 和 `src/captions.js` 控制字距、颜色与出场方式。

## 导出完整短片

先确认关键帧与文案。完整渲染需要数 GB 临时空间和较长时间。安装带 `libx264` 的 FFmpeg 和 ffprobe 后，在上面的工作目录中运行以下两条命令。

```sh
npm run full
python3 "$K/scripts/encode.py" exports/master city.mp4 --silent
```

默认输出 1920 × 1080、30 fps、40 秒的无声 MP4。想先看小样，可以把上面两条命令换成下面这组。

```sh
node render.mjs review all 512 3 jpg
python3 "$K/scripts/encode.py" checks/review preview.mp4 --silent --review
```

用自己的音轨时，先按[工程操作](references/workflow.md)确定拍点。`--original` 复制时长匹配的 AAC 音轨，`--mix` 将已剪好的声音编码为 AAC。可选的 `scripts/beats.py` 使用 NumPy 检查声画时差和局部显色变化。仓库不含配乐。

## 测试与许可

在仓库根目录运行 `python3 -m unittest discover -s tests -v`。基础测试只依赖 Python 标准库和 Node.js。

[MIT License](LICENSE) · 第三方依赖遵循各自的许可。请使用有权使用的地标照片、字体和音乐。
