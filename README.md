# Excel 公式库（网页版）

一个**单文件、零依赖、可离线**的 Excel 公式管理工具：把日常沉淀的公式集中管理，支持 LAMBDA 自定义函数与普通模板两种形态、参数化一键复制、版本迭代与差异对比，数据可免费同步到 Gitee，并部署到腾讯 EdgeOne Pages 供手机/平板随时查。

当前内置 **86 条公式**（71 条 LAMBDA 自定义函数 + 15 条常用模板），分 9 类：人事、日期、文本、数分、其他、查找引用、条件判断、动态数组、数据清洗。

---

## 一、快速开始

### 方式 A：双击 `index.html`（最简单）
直接用浏览器打开即可。数据来自内置种子（86 条），修改保存在浏览器 localStorage 里。
> `file://` 下浏览器不允许自动读取旁边的 `data/formulas.json`，需要手动「导入」或「绑定文件」。

### 方式 B：双击 `启动预览.bat`（推荐日常使用）
启动本地服务并打开 <http://127.0.0.1:8765/index.html>。页面会自动载入 `data/formulas.json`，
点「📂 绑定文件」选中该 JSON 后，保存会**直接写回文件**，无需反复导入导出。

### 推荐配置（一次设置，长期使用）
1. 用 **Chrome / Edge** 打开（Firefox 不支持「绑定文件」所需的 File System Access API）。
2. 点「📂 绑定文件」→ 选择 `data/formulas.json`。
3. 以后每次改完点「💾 保存」，数据直接落盘；再双击 `同步到Gitee.bat` 推送。

---

## 二、界面与用法

| 区域 | 说明 |
| --- | --- |
| 顶部搜索 | 搜标题、标签、公式内容、函数定义；快捷键 `/` 聚焦 |
| 左侧分类 | 9 个预置分类，下方标签云可叠加筛选 |
| 中间列表 | 公式卡片，带 `λ` 标记的是 LAMBDA 自定义函数 |
| 右侧详情 | 函数定义（可折叠）、调用方式、参数填写、实时预览、版本记录 |
| 顶部按钮 | 绑定文件、导入、批量导入、导出、☁️ 链接（从 Gitee/GitHub 直链合并）、🧬 AFE（导出 Excel Labs 模块）、保存、新建 |

### 两种公式

**① 普通模板**：`formula` 里用 `{{参数名}}` 标记要替换的位置，例如
`=SUMIFS({{求和区域}},{{条件区域}},{{条件}})`。填参数 → 预览 → 复制。

**② LAMBDA 自定义函数**（你主要用的形态）：
- `函数定义`：`=LAMBDA(参数1, 参数2, 计算过程)` 的原文，按括号层级自动缩进、语法高亮展示，
  右上角「📋 复制定义」复制原始单行公式；
- `调用方式`：`=Z.身份证.统一18位({{身份证号}})`，填参数后复制就能在单元格里调用；
- 两者都随版本一起快照，所以历史版本的**定义**也能回看、对比、回滚。

**使用一条公式**：选中卡片 → 填「填写参数」→「最终公式预览」实时生成 → 「📋 复制最终公式」→ 粘贴到 Excel/WPS。
未填的参数保留 `{{参数名}}`，不会生成错误公式。

**新增公式**：`+ 新建公式` → 填标题/分类/标签 → 粘贴 `函数定义`（LAMBDA 原文）→ 若调用模板为空，系统会按定义自动生成
`=标题({{参数1}}, {{参数2}})` → 补说明 → 保存。

**批量导入**（新增 71 条就靠它）：`📥 批量导入` → 从 Excel 直接复制「分类 / 函数名称 / 公式」三列粘贴进来 →
识别到有效行后「导入」。分类不存在会自动新建，**同名公式自动跳过、不覆盖**。

### 与 Excel Labs 的关系

「函数定义」的展示参考了微软 [Excel Labs 高级公式环境（AFE）](https://github.com/microsoft/Excel-Labs) 的排版。AFE 本体未开源，只能按其 [README](https://github.com/microsoft/Excel-Labs/tree/main/advanced-formula-environment) 描述的行为复刻——它的 `pretty printing` 只做**结构折行 + 按层缩进 + 保留注释**，不会改写公式里的空格与大小写。这里按同样原则实现：

- **保真**：折行只移动位置，token 和空格都取原文切片，`2^(18-SEQUENCE(17))` 不会被改写成 `2 ^ (18 - SEQUENCE(17))`；
- **缩进**：每层 2 空格，开括号行与它的参数行相差一层；
- **按窗口宽度折行**：按详情区实际宽度换算每行可容纳的字符数（约 `宽度/7.6`，限制在 28–110），窗口变窄自动多折，不会出现横向溢出；
- **LET 成对**：「变量, 值」保持同一行，只在每组之间换行；
- **跨行 diff**：版本对比按同一套行切分做，改一行只高亮一行；
- **复制不受影响**：复制按钮、AFE 导出、粘到 Excel 的都是压缩后的原始单行公式。

> 内置 86 条真实公式的「折行后拼回去 == 原文」回归校验，全部通过。

点顶栏「🧬 AFE」会把库里所有 LAMBDA 导出成 `.lambdapy` 模块文本（`函数名 = LAMBDA(...);` 一行一个），在 Excel 的「公式 → 高级公式环境 → Modules」里粘贴或导入，就能一次把 71 个自定义函数注册进工作簿，不用逐个「名称管理器」新建。

---

## 三、LAMBDA 公式怎么在 Excel 里用

LAMBDA 公式不是直接粘到单元格，而是先注册成「名称」，再像内置函数一样调用：

1. Excel 打开「公式」→「名称管理器」→「新建」；
2. 名称填公式名（如 `Z.身份证.统一18位`，点号是允许的）；
3. 引用位置粘贴**函数定义**原文（不带 `=` 也可以，Excel 会自动补）；
4. 确定后，任意单元格输入 `=Z.身份证.统一18位(A2)` 即可。

> 兼容性：需要 **Excel 365 / 2021+**（或 WPS 新版）才支持 LAMBDA、LET、动态数组。
> 工具里每条公式都标注了 Excel / WPS 版本要求。

---

## 四、版本迭代与对比

编辑公式 → 选变更类型 → 保存，自动生成新版本（旧版本连同**函数定义**一起快照）：

- **修复** → 版本号 +0.0.1（1.0.0 → 1.0.1）
- **升级** → +0.1.0（1.0.1 → 1.1.0）
- **适配** → +0.0.1
- **重构** → +1.0.0（1.1.0 → 2.0.0）
- 内容没变化时保存不会产生新版本（防误点）。

**看差异**：详情页「版本记录」点任意历史版本：
- 短公式 → 字符级红绿高亮；
- 长公式（LAMBDA）→ **行级 diff**，自动缩进逐行对照，红色 `−` 是旧版本删除的行、绿色 `+` 是当前版本新增的行，
  顶部显示「共 N 行、M 行变化」，并自动滚动到第一处变化；
- 点「↩️ 以该版本为基础出新版本」把旧定义拉回编辑器，改完保存就是一个新版本（相当于回滚）。

---

## 五、数据格式（`data/formulas.json`）

```json
{
  "schemaVersion": 2,
  "appName": "Excel 公式库",
  "updatedAt": "2026-12-12T15:20:00.000Z",
  "categories": [{ "id": "hr", "name": "人事", "icon": "👔" }],
  "formulas": [
    {
      "id": "z_idcard_sex",
      "title": "Z.身份证.性别",
      "category": "hr",
      "tags": ["人事", "身份证"],
      "summary": "参数：身份证号",
      "formula": "=Z.身份证.性别({{身份证号}})",
      "definition": "=LAMBDA(身份证号,TEXT(-1^MID(身份证号,15,3),\"女;男\"))",
      "params": [{ "name": "身份证号", "desc": "", "example": "" }],
      "detail": "",
      "notes": "",
      "compat": { "excel": "365/2021+", "wps": "新版", "level": "both" },
      "level": "intermediate",
      "createdAt": "2026-12-12",
      "updatedAt": "2026-12-12",
      "version": "1.0.1",
      "versions": [
        {
          "version": "1.0.1", "date": "2026-12-12", "type": "修复",
          "summary": "末尾补默认值",
          "formula": "=Z.身份证.性别({{身份证号}})",
          "definition": "=LAMBDA(身份证号,TEXT(-1^MID(身份证号,15,3),\"女;男\"),0)"
        }
      ]
    }
  ]
}
```

- `formula` 是**调用模板**（含 `{{}}`），`definition` 是 **LAMBDA 原文**；普通模板只有 `formula`。
- 每个 `versions[]` 快照都同时存 `formula` 与 `definition`，因此历史版本可以完整还原。
- `updatedAt` 用于「本地缓存 vs 文件」谁更新的判断。
- 页面「导出」出来的就是完整可再次导入的 JSON。

**自己维护数据**：`scripts/build-data.js` 是生成脚本，可把 Excel 三列数据存成
`data/lambda-raw.tsv`（Tab 分隔）后运行 `node scripts/build-data.js`，自动重建 JSON 并同步写回 `index.html` 的种子数据。
> 重建时会**保留已有版本历史**：若 `lambda-raw.tsv` 里的定义与最新版本不一致，会自动按「修复 +0.0.1」追加新版本；重复运行不会重复加版本。

---

## 六、免费同步与托管

### 方案 A：本地文件 + Gitee 私有仓库（数据不外泄，推荐）

首次初始化（只做一次）：

```bat
git init
git add -A
git commit -m "init excel formula library"
git remote add origin https://gitee.com/你的用户名/你的仓库.git
git push -u origin master
```

日常：网页里改完 → 「💾 保存」→ 双击 `同步到Gitee.bat`（自动 add/commit/push）。

换设备：`git clone` 仓库 → `启动预览.bat` → 「📂 绑定文件」选 `data/formulas.json`。

> Gitee 免费额度：1000 个仓库、单仓库 500MB、单文件 50MB，公式库通常只有几百 KB。

### 方案 A：GitHub Pages（已上线，推荐）

仓库已发布到 **<https://yianxss.github.io/Excel-Formulas/>**，手机/平板直接打开就能查：

1. 仓库 Settings → **Pages** → Source 选 `Deploy from a branch`，分支 `main`、目录 `/ (root)`；
2. 以后每次 `git push` 自动重建，约 1 分钟生效；
3. 托管站是**只读**的（修改只存在访客浏览器 localStorage），编辑仍在电脑上「绑定文件」完成。

> 自定义域名 `shareoffice.club` 的旧绑定已清空，不要填回，否则会把本站顶到 WordPress 域名下。
> GitHub 免费账号的 Pages 只对 **public** 仓库开放，所以本仓库已设为公开。

#### 日常更新（改完公式后）

1. 页面里改完点「💾 保存」（已「绑定文件」时会直接写回 `data/formulas.json`）；
2. 双击 **`同步到GitHub.bat`**：自动 `git add -A` → 提交（提交信息自动带时间与改动文件数）→ 推送到 GitHub；
3. 约 1 分钟后线上自动更新：<https://yianxss.github.io/Excel-Formulas/>。

首次推送或换仓库时用 `一键推送GitHub.bat`（会先重置 origin 再推）。

### 方案 B：腾讯 EdgeOne Pages（可选，中国大陆更快）

Gitee Pages 已于 2024 年 5 月下线，所以**网页托管走 EdgeOne Pages**，Gitee 只当数据仓库：

1. 把仓库同步到 GitHub（Gitee 仓库设置里有「强制同步」到 GitHub，或在 GitHub 新建空仓库后 `git remote add github ... && git push github master`）；
2. 打开 <https://edgeone.ai/zh/products/pages>，用 GitHub 登录 → 「创建项目」→ 选这个仓库；
3. 构建配置：框架选「其他」，构建命令**留空**，输出目录填 `/`（根目录）；
4. 部署完成得到 `xxx.edgeone.app` 域名，手机/平板直接访问即可查询；
5. 以后每次 `git push` 会自动重新部署。

> 托管站点上的修改只存在访客浏览器里，**不会回写仓库**；编辑仍以电脑上的绑定文件为准。
> 也可以换 Cloudflare Pages / Vercel，配置相同。

### 方案 C：临时分享
「⬇️ 导出」得到 JSON，微信/网盘传给同事，对方「⬆️ 导入」即可（同 id 覆盖，其他合并）。

### 方案 D：☁️ 链接导入（跨设备最快）
把云端仓库里的 `data/formulas.json` 用 raw 直链贴到顶栏「☁️ 链接」里（GitHub：`https://raw.githubusercontent.com/用户/仓库/main/data/formulas.json`；Gitee：`https://gitee.com/用户/仓库/raw/master/data/formulas.json`），确认后即把最新公式合并进当前设备，不需要 clone。适合手机或同事电脑临时取用最新版；若仓库/网络限制跨域，退回方案 C 用文件导入。

---

## 七、绑定 DeepSeek（可选，AI 自动化）

顶栏「🤖 AI」→ 粘贴 API Key（在 <https://platform.deepseek.com> 创建，`sk-` 开头）→「保存设置」。
Key 只存在**本机浏览器 localStorage**，不写入仓库、不上传服务器；换电脑需重新填。

- 详情页「✨ AI 解读」：让模型给出 一句话说明 / 详细说明 / 注意事项 / 参数标签，可「应用到这条公式」再保存；
- 编辑对话框「✨ 用 AI 补全说明」：按当前公式批量填充说明字段（只填空缺参数，不覆盖已有参数）；
- 后续自动化：页面已暴露全局 `aiChat(messages, opts)`，控制台或脚本可直接调用，`opts.json = true` 时要求模型输出 JSON；
- 模型：`deepseek-chat`（快、便宜）或 `deepseek-reasoner`（推理更强）；Base URL 默认 `https://api.deepseek.com`，该接口已开放浏览器跨域，无需后端代理。

> 也可用于批量生成说明：打开控制台，`for (const f of state.data.formulas) { ... }` 逐条调 `aiChat`，拿到 JSON 后写回 `f` 并 `persist()`。

---

## 八、文件说明

| 文件 | 作用 |
| --- | --- |
| `index.html` | 主程序，单文件（HTML+CSS+JS+种子数据），双击即用 |
| `data/formulas.json` | 公式数据（86 条），纳入 Git 管理 |
| `data/lambda-raw.tsv` | 原始三列数据（分类/名称/定义），便于改完重新生成 |
| `scripts/build-data.js` | 生成脚本：TSV → JSON → 同步种子数据 |
| `启动预览.bat` | 启动本地服务并打开浏览器 |
| `同步到Gitee.bat` | 一键 add/commit/push 到 Gitee |
| `一键推送GitHub.bat` | 首次推送/换仓库：重置 origin 并推送 |
| `同步到GitHub.bat` | 日常一键提交 + 推送（提交信息自动生成） |
| `README.md` | 本文档 |

---

## 九、常见问题

**Q：换浏览器/清缓存后数据没了？**
A：localStorage 与浏览器绑定。绑定文件后每次保存都会写回 `data/formulas.json`；建议每周「导出」备份，或在 Gitee 提交。多个来源并存时按 `updatedAt` 取较新的那份。

**Q：双击打开时提示读取不到 formulas.json？**
A：`file://` 协议禁止 fetch 本地文件，属浏览器安全限制。用 `启动预览.bat` 即可，不影响内置种子数据展示。

**Q：粘贴到 WPS/Excel 后公式报错？**
A：确认参数逗号是英文 `,`；文本型条件要带英文双引号（`">=2026-01-01"`）；检查占位符是否都被替换；LAMBDA 需要 365/2021+ 或 WPS 新版。

**Q：LAMBDA 公式太长，复制时会不会带格式？**
A：不会。复制按钮复制的是原始单行字符串，缩进与高亮只在页面上呈现。

**Q：多台电脑同时编辑会冲突吗？**
A：会。Git 冲突时按 `updatedAt` 与版本记录人工合并；更稳的是同一时间只在一台机器上编辑后 push。

**Q：怎么删除一条公式？**
A：详情页底部「🗑 删除」，二次确认；删除后保存并同步。

---

## 十、后续可扩展

- 收藏/常用置顶、按项目分组
- 公式示例截图与「一键在 Excel 中试算」
- 版本发布标签（stable / beta）
- 与 Excel 加载宏（VBA）共用同一份 JSON
- 全量数据校验（括号配平、id 唯一、版本号连续性）

---

*最后更新：2026-12-12*
