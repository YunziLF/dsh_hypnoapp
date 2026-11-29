# 素材清单

37 个文件：基础包 27 张，加上从游戏里补的开关素材，以及几份裁切产物。
**文件名不要改**：`lib/zones.js` 和 `client.*.js` 里按名字引用。

## 立绘的二次抠图

`zoneAnalysis_body_whale.png` 自带 alpha，但**内部白底没处理干净**：两腿之间一条竖带、头发两侧几块，都是不透明的白；直接放在深色面板上会露出白块。

处理思路（脚本没留仓库，结论记在这里）：

1. **不能用 RGB 阈值**：背景是暖白 `(254,229,223)`，`>=240` 的三通道阈值整体漏掉
2. **色彩也分不开**：背景白 S≈0.10、皮肤 S≈0.13，几乎重合，按颜色切会连皮肤一起切
3. 实际做法：**按「高亮连通块」整块判断**，`V ≥ 0.93 且 S ≤ 0.20` 为候选，面积 ≥2000 的块才进入判断
4. **白名单保护**：块中心落在躯干竖条（x 232–640）里的不删——皮肤和脸都在那儿；又宽又方的腿部白块也不删（白丝袜）
5. 例外：**又窄又长**（宽 <120、高 >600）的竖条是腿缝，照删
6. 最后 alpha 边缘往里收 1px、透明度降到 55%，去掉轮廓外的白描边

抠图前的原图留在 `assets-src/whale_body.png`，想重做时用它。

## 已被代码引用（18 张）

| 文件 | 用在哪 |
|---|---|
| `whale_body.png` | 第一页立绘（裁到内容区 931×2234，**已二次抠图**）|
| `whale_xray.png` | 剖面浮层（裁切，667×667）|
| `neon_left.png` / `neon_mid.png` / `neon_right.png` | 模式按钮的左喇叭口 / 中段 / 右喇叭口（从 `previewTexture_*` 裁掉上下空白，320×232）|
| `wheel_off.png` / `wheel_on.png` | 启动圆环的关 / 开两态（按状态动态换源，静态搜不到）|
| `button_round_sliced.png` | 「刺激」按钮的底板 |
| `zoneAnalysis_body.png` | 总览页立绘 |
| `zoneAnalysis_body_line.png` | 立绘描线层（叠在上面） |
| `tame_huku.png` | 面板背景（模糊 18px + 亮度 0.4） |
| `icon_hand.png` | 手段「手」；部位 臀部/腋下/身体其他/大腿内侧 |
| `icon_draw.png` | 手段「画笔」；部位 乳头/乳房 |
| `icon_penis.png` | 手段「插入」；部位 阴道 |
| `icon_vive.png` | 手段「振动棒」；部位 阴蒂 |
| `icon_rotor.png` | 手段「跳蛋」；部位 肛门 |
| `icon_dennma.png` | 手段「电击」 |
| `icon_cloth.png` | 手段「衣物」 |
| `ZoneIcon_gspot.png` | 部位 G 点 |
| `ZoneIcon_portio.png` | 部位 宫颈 / 子宫 |

## 已预留、暂未引用（13 张）

这些是给后续 UI 打磨留的，留着别删：

| 文件 | 计划用途 |
|---|---|
| `windowX3.png` | 主面板九宫格底板 |
| `universal_slot_9s_x2_color.png` | 部位格底板 |
| `universal_slot_9s_x16_color.png` | 部位格底板（变体） |
| `button_round_sliced.png` | 模式开关按钮底 |
| `separator.png` | 分隔线 |
| `textUnderlay.png` | 文字衬底 |
| `meter_bar_chara_bg.png` | 通道进度条（当前用 CSS 画） |
| `meter_bar_chara_fill.png` | 同上 |
| `meter_bar_chara_mask.png` | 同上 |
| `zoneAnalysis_body_mask.png` | 热区高亮遮罩 |
| `zoneAnalysis_body_underhair.png` | 立绘细节层开关 |
| `zoneAnalysis_body_whale.png` | 备用角色皮肤 |
| `zoneAnalysis_xray.png` | 部位详情页的透视层 |
| `zoneAnalysis_xray_line.png` | 同上，描线 |
| `zoneAnalysis_xray_mask.png` | 同上，遮罩 |

## 没有收进仓库的

原始素材包里还有两样东西，体积或用途不适合放进插件：

- `za_rect.json`（136 个 Unity 节点坐标）、`render_za.py`（复原脚本）
  —— 需要精确布局时再说，目前热区用的是估算坐标
- `结算页_复原_原角色.png`（1920×1080 视觉基准图）
