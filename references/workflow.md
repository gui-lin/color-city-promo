# 工程操作

## 选入口

| 本次范围 | 怎么做 |
| --- | --- |
| 一张图、封面 | 先按当地地标改造型和机位。用 `render.mjs` 单帧模式，选爆开彩墨又能看清地标的瞬间，交无损 PNG |
| 只审片尾 | 配好 `year`、`title` 和指定楼景，单独渲染 `last`。审过才做后续 |
| 3 秒样片 | 按全片时间轴截连续 3 秒，含入地、破土和三连跳。若要求从首帧起就截开头 |
| 完整新单 | 测音乐 → 建独立工程 → 地标与动作定制 → 检查关键帧和连续动作 → 导出 → 验成片 |
| 已批准的片段只改一处 | 从同项目原版恢复，只重做用户指定范围，检查新旧接缝和保留片段。 |

在仓库目录之外操作，所有渲染都在独立副本中进行。命令中的地名、时间和文字仅供测试。

## 声音与建工程

建议使用 Python 3.10 及以上、Node.js 22 和 npm，以及支持 WebGL 2 的 Chromium。封装和测拍另需 FFmpeg 与 ffprobe。使用中文题字时请确保装有对应字体。只有测拍需要 NumPy，可以在独立虚拟环境中安装。不需要音乐时跳过测拍，直接建工程。这里的 `K` 应指向本技能的实际目录。

```sh
K="$HOME/.codex/skills/color-city-promo"  # 也可以换成本地克隆目录的绝对路径
python3 "$K/scripts/start.py" --help
```

有音轨时，先定位听得清的四个重音，再在每个估计位置附近搜索瞬态。先把 `AUDIO` 设为已获授权的本地音频或视频的绝对路径。`PY` 指向含 NumPy 的解释器。

```sh
AUDIO="/path/to/soundtrack.m4a"
python3 -m venv .beats-env
PY="$PWD/.beats-env/bin/python"
"$PY" -m pip install numpy
"$PY" "$K/scripts/beats.py" "$AUDIO" --at 3.30 3.80 4.30 4.80 --fps 30
```

测拍会计入音轨相对容器的起点。`--window 0.09` 控制搜索半径。声音另加延迟时，测源文件和封装使用相同的 `--lead` 秒数，不能把源文件已有的偏移再加一次。瞬态可能落在伴奏上，逐拍试听再取舍。示例采用半秒间隔，其他音乐按实测调整。

```sh
python3 "$K/scripts/start.py" city-work --city 样城 --guide qilin \
  --seconds 40 --opening 10 --fps 30 --hits 3.30 3.80 4.30 4.80 \
  --card 12.56 14.73 牌坊 --card 15.43 18.17 古寺 \
  --year 2027 --title '花开满城，灯照万家'
cd city-work
npm ci --no-fund --no-audit
node cues.mjs
```

项目路径必须是新的。完整缓存可用 `npm ci --offline --no-fund --no-audit`。缺少浏览器时在工程目录用 `npx playwright-core install chromium`，或指定 `CHROMIUM` 为已有的可执行文件。只启动隔离的无头浏览器，无需个人浏览器配置。不要在技能目录安装依赖。

## 按本单改副本

- `project.json` 管时长、`guide`、`city`、`cards`、`year`、`title` 和 `relief`。没有确认的字就省略对应参数。`cards` 采用成片秒数，按时间排列且不重叠。修改文字只改变标注，建筑需在对应几何模块中改造。`timing` 每对为 [样板秒数, 成片秒数]，两列都从 0 开始递增。第一列保持 40 秒基准，第二列可对准新音乐。四个爆点取最接近的输出帧。主体模块使用基准秒数减 10 的局部时间。改节奏时给关键动作加锚点，避免压缩长镜头导致街景一闪而过。
- `overture/medallion.js` 默认使用程序绘制的釉彩纹饰。若有本单授权的近正面浮雕图，把副本放入 `media/relief.jpg`，设 `relief` 为 `true`。按图调整 `overture/relief.js` 的宽高、采样、圆形遮罩、起光坐标与 `overture/route.js` 的 `eyePoint` 和起始机位。其他形状需要重建相应几何。不要把整幅风景图贴在一张平面上平移。
- `src/guide.js` 默认 `spark` 是一束小金光。设置 `qilin` 启用关节麒麟。新形象自建模型，保留 `root`、`face`、`tail` 与 `play(t)` 接口，改 `src/action.js` 和 `overture/route.js` 的跳跃曲线。检查脚底与支撑面的实际接触及前景遮挡。
- `overture/route.js`、`courtyard.js`、`threshold.js` 控制引子轨迹、鼓与地面入口。移动落点时一起改 `fire.js` 的喷射源和 `paint.js` 的地面显色中心。`node cues.mjs` 输出根据相机算出的四个投影坐标和零起算帧号。
- `src/sites.js` 注册地标组、各自的可见区间和显色函数。按实物修改 `arch.js`、`temple.js`、`spire.js`、`hill.js`、`water.js`、`fort.js`、`plaza.js` 等模型。最重要的是建筑轮廓、层数、屋顶、开间、匾额和周围参照物。模板末景是示意展馆。若加匾额，先给 `src/film.js` 和 `overture/scene.js` 的 `script()` 传入要用的字符集，再在建筑面上排字。
- `src/camera.js` 控制机位、瞄准点、仰俯和滚转。坐标 Y 向上，路径 S 向前，对应负 Z。`src/relay.js` 分发绕塔、击铃、红绸、水花和灯巷动作。按地标换接力物，同步调整 `src/spray.js`、`pigments.js`、`pigment.js` 和 `tintfront.js` 的喷笔方向、局部色板与表面显色。
- `src/captions.js` 画红印和白色地名。`src/wish.js` 控制逐字测宽、飞彩聚字和描边。当前排版为可选四位年份加可选单行正文。长文案、非横版和特殊首行需要重新构图。换机器先看中文字体是否缺字或挤压。

## 分阶段出图

```sh
node render.mjs end last 1920 32 png
node render.mjs place 399 1920 24 png
node render.mjs jump 78-167 960 6 jpg
npm run proof
```

每条命令独立，按要求选用。参数依次是标签、帧号或范围、宽度、采样数、格式。可以写 `91,99-104,114,129,144`。宽度为 16 的倍数且不小于 320，输出为 16:9。PNG 输出到 `exports/标签`，JPG 输出到 `checks/标签`。文件名用五位帧号，例如默认末帧 `exports/end/01199.png`。`proof` 只出稀疏关键帧。新代码、素材、字体或参数用新标签，同一套配置可以断点续跑。

默认 30 fps 下用 78 至 167 帧看连续三秒动作。以下为静音动作检查，指定听节拍时同时截取完全对应的本单声音。

```sh
ffmpeg -nostdin -n -v error -framerate 30 -start_number 78 -i checks/jump/%05d.jpg \
  -frames:v 90 -an -vf 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p' \
  -c:v libx264 -crf 16 -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -movflags +faststart jump.mp4
```

## 全片交付

先核磁盘和内存。默认 1920 × 1080、32 次采样，输出中间帧需要数 GB 工作空间。基础模板为横版。开渲前复查该单的地标、镜头、标题均已替换。

```sh
npm run full
python3 "$K/scripts/encode.py" exports/master city.mp4 --original "$AUDIO"
"$PY" "$K/scripts/beats.py" city.mp4 --project . --check
```

- `--original` 用本单指定文件的第一条 AAC 音轨，逐包复制并校验内容和时戳。允许重编码时用 `--mix` 加已剪好的音轨。明确无声时用 `--silent` 并跳过测声。音画时长不符会停止，先调整分镜与音频起止，不自动循环、裁尾或拉伸。`--review` 用于较小的审片文件。
- 封装会核对帧序列、源与参数摘要、帧数、时长、H.264、BT.709、音轨并完整解码。先消除所有报错，再打开导出物人工看一次。
- `--check` 仅对本地自建工程使用。它用真实机位算落点，以拍前两帧比较当帧和后四帧。针对线描底，参考阈值为时差不超过半帧、局部彩色面积当帧增加超过 4.5 个百分点、峰值增加超过 27 个百分点。彩色底、柔音和强伴奏要结合实际帧与试听判断。改了四拍结构须同步更新 `cues.mjs`。
- 重点看破土前是否真正没入、第三拍是否单独炸开、穿门时速度是否连续、后半段是否仍有色差和冲击力、片尾是否能读完。只交本次要求的文件。
