# LattieBlog 写作与排版速查（Writing Guide）

## 1. 新建文章与笔记的位置

- **深度长文（Essays）**：放到 `src/content/essays/<slug>.mdx`（或 `.md`），访问路径 `/essays/<slug>/`。
- **轻量工作笔记（Notes）**：放到 `src/content/notes/<slug>.mdx`（或 `.md`），访问路径 `/notes/<slug>/`。
- **配图存放**：可在同目录下新建同名子文件夹（例如 `src/content/essays/my-essay/diagram.png`），在文章里直接用相对路径 `./diagram.png` 引用。构建时会自动压缩为 WebP，点击图片自动全屏 Lightbox 放大。

---

## 2. Frontmatter 元数据模板

### Essay Frontmatter
```yaml
---
title: "Your Essay Title"
abstract: "One or two concise sentences summarizing the core thesis."
publishedAt: 2026-12-10
# updatedAt: 2026-12-12   # 可选
topics: ["AI", "Math"]     # 至少选 1 个，支持 CS / AI / Math 多选
tags: ["quantization", "tinyml"]
# series:                  # 可选：系列连载上下篇自动串联
#   name: "Edge Inference Notes"
#   order: 1
featured: true             # true 会优先出现在首页 Selected Essays（最多 3 篇）
comments: true             # false 可在单篇文章关闭 Giscus
draft: false               # true 时完全不会参与构建、搜索索引与 RSS
---
```

### Note Frontmatter
```yaml
---
title: "A Short Note Title"
excerpt: "Brief summary shown on the Home / Notes index."
publishedAt: 2026-12-10
status: "seed"             # seed（萌芽） | budding（生长中） | evergreen（成熟）
# readingTime: 80           # 可选：手动指定阅读分钟数（正文不含主要内容时用，如嵌入的幻灯片）
topics: ["CS"]
tags: ["embedded", "c"]
comments: true
draft: false
---
```

---

## 3. 学术表达语法（无需手动 import，`.mdx` 开箱即用）

### LaTeX 数学公式（构建期 KaTeX 渲染）
- 行内公式：`$p = \operatorname{softmax}(s / \tau)$`
- 块级公式与自动右对齐编号（`\tag{n}`）：
```latex
$$
\alpha^*(q) = \arg\max_{p \in \Delta^{n-1}} \langle p, s \rangle - \tau H(p) \tag{1}
$$
```

### 学术语义环境（`.mdx` 自动注入）
```mdx
<Definition n="1" title="Tempered Softmax">
  For logits $s \in \mathbb{R}^n$ and temperature $\tau > 0$ ...
</Definition>

<Theorem n="1" title="Jacobian Curvature">
  ...
</Theorem>

<Lemma n="1">...</Lemma>

<Proof of="Theorem 1">
  ...（最后一行末尾会自动附带证毕符号 ∎）
</Proof>

<Remark>...</Remark>
```

### 右侧 Tufte 旁注（Sidenote，`.mdx` 自动注入）
宽屏自动排在右侧边栏，手机端点击角标原地展开：
```mdx
Scaled dot-product attention preserves unit variance.<Sidenote>Vaswani et al. (2017) motivate $1/\sqrt{d_k}$ via inner-product variance scaling.</Sidenote>
```

### Obsidian 风格 Callout
支持 `note`、`intuition`、`warning`、`tip` 等类型：
```markdown
> [!intuition] Why Rank Collapse Happens
> When multiple queries align toward shared keys ...
```

### Shiki 增强代码块与 Mermaid 图表
代码块支持文件名头、行号与高亮行范围（并自带右上角一键复制）：
````markdown
```python title="attention_entropy.py" showLineNumbers {3-4}
def simplex_attention(q, k, v, tau=1.0):
    logits = (q @ k.transpose(-2, -1)) / (tau * (q.shape[-1] ** 0.5))
    weights = logits.softmax(dim=-1)
    return weights @ v
```
````

Mermaid 流程图/状态图（仅在包含图表的页面按需加载，并自动跟随暖纸/暗纸主题切换）：
````markdown
```mermaid
flowchart LR
  Logits --> Softmax --> Simplex
```
````

### 按需嵌入 React 交互组件
交互式数学/可视化组件可放到 `src/components/interactive/`，只在需要的那篇 `.mdx` 里按需 import 并加 `client:visible`（没有引入组件的普通文章保持 0 KB React 运行时开销）：
```mdx
import SoftmaxEntropyWidget from '../../components/interactive/SoftmaxEntropyWidget';

<SoftmaxEntropyWidget client:visible />
```
