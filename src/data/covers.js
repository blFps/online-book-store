/**
 * 图书封面生成器（前端模拟）。
 *
 * 背景：`src/assets/images/book-1 ~ book-10.png` 只有 10 张，书本数量一旦超过 10 本，
 * 循环取图就会让不同书共用同一张封面，甚至出现「书名与封面不符」的穿帮。
 *
 * 做法：按「分类色板 + 书名 / 作者 / 出版社 + 版式」即时拼一张 600×800 的 SVG 封面，
 * 用 data URI 塞进 <img src>，因此：
 * 1. 每本书都有唯一封面（书名、作者、出版社都画在封面上，天然不会错配）；
 * 2. 不新增任何位图资源，构建产物不变大（10 张旧封面共 916KB，改为按需生成后可不再打包）；
 * 3. 换书、加书无需找图，`products.js` 里加一行数据即可。
 *
 * 注意：`makeCover` 必须是纯函数（同样的入参产出同样的字符串），
 * 否则订单 / 购物车从 localStorage 读回时会因封面变化造成闪烁。
 */

// 分类对应的英文刊头，用于封面顶部小字
const CATEGORY_LABEL = {
  tech: 'TECHNOLOGY',
  literature: 'LITERATURE',
  life: 'LIFESTYLE',
  art: 'ART & AESTHETICS',
  social: 'SOCIAL SCIENCE',
  kids: 'CHILDREN',
  journal: 'PERIODICAL',
}

/**
 * 每个分类多套配色，靠书名哈希轮换。
 * from / to 是背景渐变两端，ink 是文字色，accent 是装饰线条与高光色。
 */
const PALETTES = {
  tech: [
    { from: '#0b1b2b', to: '#1d4e6f', ink: '#eef6fb', accent: '#67c7f0' },
    { from: '#101f2e', to: '#0f5c56', ink: '#eafaf6', accent: '#5fdfc0' },
    { from: '#161a2b', to: '#33456e', ink: '#eef1fa', accent: '#9fb4f0' },
    { from: '#1a1f1c', to: '#3f5a45', ink: '#f0f5ee', accent: '#a9d18a' },
  ],
  literature: [
    { from: '#2a1618', to: '#6d3b3a', ink: '#f7ece2', accent: '#e8b48d' },
    { from: '#1e2721', to: '#44584a', ink: '#f2f0e6', accent: '#d9c98f' },
    { from: '#221d2b', to: '#4b3f63', ink: '#f2edf7', accent: '#c3aede' },
    { from: '#2b2416', to: '#5f4f2c', ink: '#f8f1df', accent: '#e0c37a' },
  ],
  life: [
    { from: '#33211a', to: '#9c5735', ink: '#fff2e6', accent: '#ffc190' },
    { from: '#3a2a1c', to: '#8a6a3c', ink: '#fdf4e3', accent: '#f0cf8e' },
    { from: '#1f2a26', to: '#3f6b5c', ink: '#eef7f1', accent: '#9ad9bd' },
    { from: '#2d1f2b', to: '#6f3f5c', ink: '#fbeef5', accent: '#e9a3c4' },
  ],
  art: [
    { from: '#231a30', to: '#5a3d76', ink: '#f4eefb', accent: '#cbaaf0' },
    { from: '#1a2233', to: '#3d5078', ink: '#eef2fb', accent: '#a8c2f5' },
    { from: '#2b1a1f', to: '#7a3446', ink: '#fbeef1', accent: '#f0a2b3' },
    { from: '#1c2528', to: '#3c5b60', ink: '#eef7f8', accent: '#93d3da' },
  ],
  social: [
    { from: '#20262a', to: '#4a565c', ink: '#f2f4f5', accent: '#cbb98d' },
    { from: '#2a2320', to: '#59504a', ink: '#f6f1ec', accent: '#d8b98f' },
    { from: '#1d2420', to: '#3f5548', ink: '#f0f5f1', accent: '#a4c9a8' },
    { from: '#232029', to: '#4b4459', ink: '#f3f0f7', accent: '#b8aad4' },
  ],
  kids: [
    { from: '#0f4a46', to: '#2fa79c', ink: '#f0fffb', accent: '#ffe08a' },
    { from: '#4a2c1f', to: '#c07a3d', ink: '#fff6ea', accent: '#ffe0a0' },
    { from: '#203a5c', to: '#3f7fbf', ink: '#f0f7ff', accent: '#ffd96b' },
    { from: '#4a2340', to: '#a2508f', ink: '#fdf0f8', accent: '#ffd07a' },
  ],
  journal: [
    { from: '#1b1b1b', to: '#3a3a3a', ink: '#f5f2ec', accent: '#e0574a' },
    { from: '#232120', to: '#4a4540', ink: '#f5f2ec', accent: '#d9b26a' },
    { from: '#1a2024', to: '#3c4a52', ink: '#f0f4f6', accent: '#7fc0c8' },
    { from: '#241f1a', to: '#4f4237', ink: '#f6f0e6', accent: '#c8a06a' },
  ],
}

const SERIF = '"Source Han Serif SC", "Noto Serif SC", "Songti SC", SimSun, Georgia, serif'
const SANS = '"PingFang SC", "Microsoft YaHei", "Hiragino Sans GB", sans-serif'

// 正文区左右留白，书脊（左侧 46px 阴影）会让视觉重心偏左，所以内容整体略右移
const CONTENT_X = 326
// 预留 10px 给 letter-spacing，避免最长一行贴边
const CONTENT_W = 420

/** 稳定哈希：同一本书每次构建都拿到同一套配色与版式 */
function hashCode(text) {
  let hash = 0
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) % 99991
  }
  return Math.abs(hash)
}

function escapeXml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

/** 单字宽度估算：中文 / 全角按 1 个字高，ASCII 约 0.56，空格更窄 */
function glyphWidth(char, fontSize) {
  if (/\s/.test(char)) return fontSize * 0.3
  if (/[\u4e00-\u9fa5\u3000-\u303f\uff00-\uffef]/.test(char)) return fontSize
  return fontSize * 0.56
}

function measure(text, fontSize) {
  return [...text].reduce((sum, char) => sum + glyphWidth(char, fontSize), 0)
}

/** 行首避头点：行首是标点时，把上一行最后一个字拉到下一行 */
function avoidLeadingPunctuation(lines) {
  const PUNCT = '，。、；：？！）】」』》”’%'
  for (let i = 1; i < lines.length; i += 1) {
    const current = lines[i]
    if (current && PUNCT.includes(current[0])) {
      const prev = lines[i - 1]
      if (prev.length > 1) {
        lines[i - 1] = prev.slice(0, -1)
        lines[i] = prev.slice(-1) + current
      }
    }
  }
  return lines
}

/** 按宽度折行，英文单词不拆开（超长单词才硬断） */
function wrapText(text, fontSize, maxWidth) {
  const tokens = text.match(/[A-Za-z0-9][A-Za-z0-9.+#&/-]*|\s+|[^\s]/g) || []
  const lines = []
  let line = ''
  let width = 0

  tokens.forEach((token) => {
    if (!line && /^\s+$/.test(token)) return
    const tokenWidth = measure(token, fontSize)
    if (width + tokenWidth > maxWidth && line && !/^\s+$/.test(token)) {
      lines.push(line.trimEnd())
      line = token.trimStart()
      width = measure(line, fontSize)
      return
    }
    line += token
    width += tokenWidth
  })

  if (line.trim()) lines.push(line.trimEnd())
  return avoidLeadingPunctuation(lines.length ? lines : [''])
}

/** 在 maxWidth 内把总宽摊平到每一行，让多行标题左右长度接近，而不是首行塞满、末行只剩一两个字 */
function wrapBalanced(text, fontSize, maxWidth) {
  const greedy = wrapText(text, fontSize, maxWidth)
  if (greedy.length <= 1) return greedy

  const perLine = measure(text, fontSize) / greedy.length
  let target = Math.min(maxWidth, perLine * 1.04)
  let lines = wrapText(text, fontSize, target)

  // 收窄宽度可能把内容挤成更多行，此时逐步放宽，直到行数与贪婪排版一致
  while (lines.length > greedy.length && target < maxWidth) {
    target = Math.min(maxWidth, target * 1.06)
    lines = wrapText(text, fontSize, target)
  }
  return lines
}

/**
 * 选字号与断行，优先级：能一行放下就一行（衬线大标题最有书感）；
 * 其次两行且左右均衡；最后才允许三行，避免长标题被压到看不清。
 */
function layoutTitle(text, maxWidth) {
  // 9 个字以内的标题尽量压成一行，避免中文被拦腰拆开成「深入理解计 / 算机系统」；
  // 上限放到 104px，缩略到商品卡片（约 200px 宽）时书名仍有辨识度
  for (let size = 104; size >= 46; size -= 2) {
    const lines = wrapText(text, size, maxWidth)
    if (lines.length <= 1) return { size, lines }
  }

  for (let size = 96; size >= 52; size -= 2) {
    const lines = wrapBalanced(text, size, maxWidth)
    if (lines.length <= 2) return { size, lines }
  }

  let size = 72
  while (size > 34 && wrapText(text, size, maxWidth).length > 3) {
    size -= 2
  }
  return { size, lines: wrapText(text, size, maxWidth) }
}

/** 把「书名（副标题）」拆成主标题与括注，主标题做大字，括注做小字 */
function splitTitle(title) {
  const matched = title.match(/^(.+?)[（(]([^）)]+)[）)]\s*$/)
  if (!matched) return { main: title, sub: '' }
  return { main: matched[1].trim(), sub: matched[2].trim() }
}

/** 三种装饰版式，按哈希轮换，让同分类的书也不会长得一样 */
function decorations(layout, accent) {
  if (layout === 0) {
    // 同心圆环 + 顶部细色带
    return `
  <g fill="none" stroke="${accent}" stroke-width="1.5">
    <circle cx="556" cy="96" r="228" stroke-opacity="0.26" />
    <circle cx="556" cy="96" r="172" stroke-opacity="0.36" />
    <circle cx="556" cy="96" r="118" stroke-opacity="0.18" />
  </g>
  <circle cx="556" cy="96" r="62" fill="${accent}" fill-opacity="0.22" />
  <rect x="0" y="0" width="600" height="10" fill="${accent}" fill-opacity="0.55" />`
  }
  if (layout === 1) {
    // 左下斜线组 + 右下细方框
    return `
  <g stroke="${accent}" stroke-opacity="0.34" stroke-width="1.5">
    <line x1="-30" y1="742" x2="196" y2="522" />
    <line x1="-30" y1="806" x2="252" y2="528" />
    <line x1="56" y1="836" x2="308" y2="534" />
  </g>
  <rect x="396" y="604" width="150" height="150" fill="none" stroke="${accent}" stroke-opacity="0.3" />
  <rect x="420" y="628" width="150" height="150" fill="none" stroke="${accent}" stroke-opacity="0.16" />
  <rect x="0" y="790" width="600" height="10" fill="${accent}" fill-opacity="0.5" />`
  }
  // 版式 2：大圆弧 + 底部短线
  return `
  <path d="M600 300 A 300 300 0 0 0 0 300 L 0 0 L 600 0 Z" fill="${accent}" fill-opacity="0.12" />
  <path d="M600 386 A 386 386 0 0 0 0 386" fill="none" stroke="${accent}" stroke-opacity="0.34" stroke-width="1.5" />
  <g stroke="${accent}" stroke-opacity="0.45" stroke-width="2.5">
    <line x1="56" y1="742" x2="146" y2="742" />
    <line x1="56" y1="760" x2="112" y2="760" />
  </g>
  <rect x="0" y="0" width="600" height="10" fill="${accent}" fill-opacity="0.45" />`
}

/**
 * 生成一张封面。
 *
 * @param {object} book
 * @param {string} book.title      书名，含「（……）」时自动拆成主标题 + 括注
 * @param {string} book.author     作者
 * @param {string} book.publisher  出版社
 * @param {string} book.category   分类 key，决定配色与刊头
 * @param {number} [book.variant]  同分类内的序号；传了就按序号轮转配色，
 *                                 保证相邻商品不会撞色（不传则按书名哈希取）
 * @returns {string} 可直接给 <img src> 用的 data URI
 */
export function makeCover({
  title = '',
  author = '',
  publisher = '',
  category = 'literature',
  variant,
}) {
  const paletteList = PALETTES[category] || PALETTES.literature
  const seed = hashCode(`${title}${author}`)
  const paletteIndex =
    Number.isInteger(variant) && variant >= 0
      ? variant % paletteList.length
      : seed % paletteList.length
  const palette = paletteList[paletteIndex]
  // 配色已经被序号占满时，用版式与渐变方向继续拉开差异
  const layout = Math.floor(seed / paletteList.length + paletteIndex) % 3
  const { from, to, ink, accent } = palette

  const { main, sub } = splitTitle(title)
  const { size: fontSize, lines } = layoutTitle(main, CONTENT_W)
  const lineHeight = fontSize * 1.24

  // 标题块在画面上半部垂直居中
  const blockHeight = (lines.length - 1) * lineHeight
  const firstBaseline = 402 - blockHeight / 2
  const lastBaseline = firstBaseline + blockHeight

  const titleLines = lines
    .map(
      (line, index) =>
        `<text x="${CONTENT_X}" y="${Math.round(firstBaseline + index * lineHeight)}" font-size="${fontSize}" font-weight="700" letter-spacing="1">${escapeXml(line)}</text>`,
    )
    .join('\n    ')

  // 括注（版次、册数等）跟在主标题下方
  const subText = sub
    ? `<text x="${CONTENT_X}" y="${Math.round(lastBaseline + fontSize * 0.62 + 30)}" font-size="19" fill-opacity="0.6" letter-spacing="2">${escapeXml(
        `（${sub}）`,
      )}</text>`
    : ''

  const ruleY = Math.round(lastBaseline + (sub ? fontSize * 0.62 + 74 : 60))
  const authorY = ruleY + 46

  // 渐变方向与高光位置也随配色序号变化，避免两本同色系的书并排看着像同一张图
  const GRADIENTS = [
    ['0', '0', '0.82', '1', 520, 120],
    ['0', '1', '0.9', '0.1', 120, 90],
    ['0', '0', '1', '0.92', 470, 190],
    ['0.15', '0', '0.95', '1', 560, 260],
  ]
  const [x1, y1, x2, y2, glowX, glowY] = GRADIENTS[(paletteIndex + layout) % GRADIENTS.length]

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">
  <defs>
    <linearGradient id="bg" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">
      <stop offset="0" stop-color="${from}" />
      <stop offset="1" stop-color="${to}" />
    </linearGradient>
    <linearGradient id="spine" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#000000" stop-opacity="0.36" />
      <stop offset="0.55" stop-color="#000000" stop-opacity="0.12" />
      <stop offset="1" stop-color="#000000" stop-opacity="0" />
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="${accent}" stop-opacity="0.26" />
      <stop offset="1" stop-color="${accent}" stop-opacity="0" />
    </radialGradient>
  </defs>

  <rect width="600" height="800" fill="url(#bg)" />
  <circle cx="${glowX}" cy="${glowY}" r="300" fill="url(#glow)" />
  ${decorations(layout, accent)}

  <!-- 书脊 -->
  <rect x="0" y="0" width="46" height="800" fill="url(#spine)" />
  <line x1="46" y1="0" x2="46" y2="800" stroke="#000000" stroke-opacity="0.16" />

  <!-- 刊头 -->
  <text x="${CONTENT_X}" y="88" font-family='${SANS}' font-size="11" letter-spacing="5" fill="${ink}" fill-opacity="0.62" text-anchor="middle">${escapeXml(CATEGORY_LABEL[category] || 'BOOK')}</text>
  <line x1="${CONTENT_X - 40}" y1="112" x2="${CONTENT_X + 40}" y2="112" stroke="${accent}" stroke-opacity="0.7" stroke-width="1.5" />

  <!-- 书名 -->
  <g font-family='${SERIF}' fill="${ink}" text-anchor="middle" text-rendering="geometricPrecision">
    ${titleLines}
    ${subText}
  </g>

  <!-- 作者 -->
  <line x1="${CONTENT_X - 26}" y1="${ruleY}" x2="${CONTENT_X + 26}" y2="${ruleY}" stroke="${accent}" stroke-opacity="0.55" stroke-width="1" />
  <text x="${CONTENT_X}" y="${authorY}" font-family='${SERIF}' font-size="24" letter-spacing="2" fill="${ink}" fill-opacity="0.9" text-anchor="middle">${escapeXml(author)}</text>

  <!-- 出版社 -->
  <text x="${CONTENT_X}" y="742" font-family='${SANS}' font-size="15" letter-spacing="2" fill="${ink}" fill-opacity="0.55" text-anchor="middle">${escapeXml(publisher)}</text>
</svg>`

  // 去掉换行缩进后再编码，控制 data URI 体积；encodeURIComponent 可安全处理中文与引号
  const compact = svg.replace(/\n\s*/g, ' ').trim()
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(compact)}`
}
