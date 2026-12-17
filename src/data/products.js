/**
 * 图书商品 mock 数据。
 *
 * 只做前端演示：字段结构与真实电商商品一致（价格、划线价、销量、评分、标签、规格），
 * 后续接接口时把 `products` 换成请求结果即可，页面无需改结构。
 *
 * 封面说明：早期版本只有 10 张封面图，靠「取模循环」分配给所有书，
 * 书一多就会出现多本书共用封面、甚至书名与封面不符。现在改由 `covers.js`
 * 按书名 / 作者 / 分类即时生成 SVG 封面，一本一图、互不重复。
 */
import { makeCover } from './covers'

export const CATEGORIES = [
  { key: 'all', label: '全部图书' },
  { key: 'literature', label: '文学小说' },
  { key: 'life', label: '生活' },
  { key: 'art', label: '文艺' },
  { key: 'social', label: '人文社科' },
  { key: 'tech', label: '科技' },
  { key: 'kids', label: '少儿教育' },
  { key: 'journal', label: '音响/期刊' },
]

export const CATEGORY_MAP = CATEGORIES.reduce((acc, item) => {
  acc[item.key] = item.label
  return acc
}, {})

export const PRICE_RANGES = [
  { key: 'all', label: '价格不限', min: 0, max: Infinity },
  { key: 'lt30', label: '30 元以下', min: 0, max: 30 },
  { key: '30to60', label: '30 - 60 元', min: 30, max: 60 },
  { key: '60to100', label: '60 - 100 元', min: 60, max: 100 },
  { key: 'gt100', label: '100 元以上', min: 100, max: Infinity },
]

export const SORT_OPTIONS = [
  { key: 'default', label: '综合排序' },
  { key: 'sales', label: '销量优先' },
  { key: 'priceAsc', label: '价格从低到高' },
  { key: 'priceDesc', label: '价格从高到低' },
  { key: 'rating', label: '评分优先' },
]

export const SERVICE_TAGS = ['正品保障', '满 100 减 20', '七天无理由', '次日达']

const RAW_BOOKS = [
  [
    '算法导论（原书第 3 版）',
    'Thomas H. Cormen',
    '机械工业出版社',
    'tech',
    128,
    149,
    4820,
    4.9,
    '计算机科学经典教材，系统讲解算法设计与复杂度分析。',
  ],
  [
    '深入理解计算机系统',
    'Randal E. Bryant',
    '机械工业出版社',
    'tech',
    108,
    139,
    3610,
    4.8,
    '从程序员视角理解计算机系统，覆盖汇编、内存与并发。',
  ],
  [
    'JavaScript 高级程序设计（第 4 版）',
    'Matt Frisbie',
    '人民邮电出版社',
    'tech',
    89,
    109,
    5240,
    4.9,
    '前端开发必读，全面覆盖 ES6+ 与浏览器 API。',
  ],
  [
    'Vue.js 设计与实现',
    '霍春阳',
    '人民邮电出版社',
    'tech',
    79,
    99,
    4120,
    4.9,
    '深入 Vue 3 响应式系统、渲染器与编译器实现原理。',
  ],
  [
    '计算机网络（第 7 版）',
    '谢希仁',
    '电子工业出版社',
    'tech',
    45,
    56,
    2870,
    4.6,
    '国内高校广泛采用的计算机网络教材，协议讲解清晰。',
  ],
  [
    '操作系统概念',
    'Abraham Silberschatz',
    '机械工业出版社',
    'tech',
    96,
    118,
    1980,
    4.7,
    '进程、内存、文件系统与并发控制的系统化讲解。',
  ],
  [
    '活着',
    '余华',
    '作家出版社',
    'literature',
    28,
    35,
    12800,
    4.9,
    '一个人和他命运之间的友情，讲述生命承受苦难的力量。',
  ],
  [
    '百年孤独',
    '加西亚·马尔克斯',
    '南海出版公司',
    'literature',
    39,
    55,
    9600,
    4.8,
    '魔幻现实主义代表作，布恩迪亚家族七代人的百年兴衰。',
  ],
  [
    '围城',
    '钱钟书',
    '人民文学出版社',
    'literature',
    32,
    42,
    7300,
    4.8,
    '婚姻像围城，城外的人想进去，城里的人想出来。',
  ],
  [
    '平凡的世界（全三册）',
    '路遥',
    '北京十月文艺出版社',
    'literature',
    98,
    128,
    8800,
    4.9,
    '普通人在时代洪流中的奋斗与坚持，茅盾文学奖作品。',
  ],
  [
    '人类简史',
    '尤瓦尔·赫拉利',
    '中信出版社',
    'social',
    49,
    68,
    10400,
    4.7,
    '从认知革命到科学革命，重新理解人类的过去与未来。',
  ],
  [
    '乡土中国',
    '费孝通',
    '北京大学出版社',
    'social',
    22,
    30,
    5600,
    4.8,
    '理解中国基层社会结构的经典社会学著作。',
  ],
  [
    '枪炮、病菌与钢铁',
    '贾雷德·戴蒙德',
    '中信出版社',
    'social',
    56,
    72,
    3900,
    4.6,
    '人类社会命运差异的地理与生态解释。',
  ],
  [
    '万历十五年',
    '黄仁宇',
    '中华书局',
    'social',
    36,
    45,
    6200,
    4.7,
    '以 1587 年为切口，观察明代政治与制度的深层困境。',
  ],
  [
    '苏东坡传',
    '林语堂',
    '湖南文艺出版社',
    'art',
    42,
    52,
    2800,
    4.7,
    '一位旷达文人的一生，兼顾文学赏析与历史细节。',
  ],
  [
    '美的历程',
    '李泽厚',
    '生活·读书·新知三联书店',
    'art',
    46,
    58,
    3100,
    4.8,
    '从远古到明清的中国美学巡礼，文字与图像并重。',
  ],
  [
    '艺术的故事',
    '贡布里希',
    '广西美术出版社',
    'art',
    168,
    199,
    2100,
    4.9,
    '西方艺术史入门经典，图文并茂、可读性极强。',
  ],
  [
    '断舍离',
    '山下英子',
    '湖南文艺出版社',
    'life',
    29,
    38,
    4600,
    4.4,
    '通过整理物品重新梳理与自我的关系。',
  ],
  [
    '把日子过成诗',
    '李菁',
    '江苏凤凰文艺出版社',
    'life',
    33,
    45,
    1500,
    4.3,
    '记录日常里的细小欢喜，给生活加一点仪式感。',
  ],
  [
    '中国居民膳食指南',
    '中国营养学会',
    '人民卫生出版社',
    'life',
    58,
    72,
    2600,
    4.6,
    '科学饮食的权威参考，含不同人群膳食建议。',
  ],
  [
    '小王子',
    '圣埃克苏佩里',
    '人民文学出版社',
    'kids',
    19.9,
    25,
    15800,
    4.9,
    '写给大人的童话，关于爱、责任与驯养。',
  ],
  [
    '窗边的小豆豆',
    '黑柳彻子',
    '南海出版公司',
    'kids',
    26,
    36,
    6900,
    4.8,
    '一所特别的小学，一段被理解与尊重的童年。',
  ],
  [
    '神奇校车（全 12 册）',
    '乔安娜·柯尔',
    '贵州人民出版社',
    'kids',
    128,
    168,
    3400,
    4.8,
    '把科学知识装进校车冒险，适合亲子共读。',
  ],
  [
    '读库 2024 套装',
    '读库编辑部',
    '新星出版社',
    'journal',
    88,
    108,
    900,
    4.5,
    '一年六册的人文阅读合集，题材广、装帧讲究。',
  ],
  [
    '雾港拾光',
    '陈之遥',
    '南方文艺出版社',
    'literature',
    36,
    48,
    4210,
    4.7,
    '海边小城的十二个短篇，写缓慢的日常、旧友与一次次告别。',
  ],
  [
    '我们的第三次相遇',
    '林漾',
    '春潮文艺出版社',
    'literature',
    42,
    56,
    3860,
    4.6,
    '两个人在三座城市里三次重逢，关于错过，也关于重新开始。',
  ],
  [
    '码上生长：一个前端团队的十年',
    '沈立川',
    '电子科技出版社',
    'tech',
    78,
    98,
    1620,
    4.8,
    '从五个人到两百人，一家前端团队的工程化演进实录。',
  ],
  [
    '把算法讲给普通人听',
    '陆知远',
    '知行科技出版社',
    'tech',
    65,
    82,
    2740,
    4.7,
    '用排队、找书、推荐商品这些日常场景，讲清算法的思路。',
  ],
  [
    '一个人的厨房练习',
    '阿桃',
    '半夏生活出版社',
    'life',
    45,
    58,
    3320,
    4.5,
    '从一颗鸡蛋开始的独居食谱，附一周备菜清单与厨具挑选。',
  ],
  [
    '周末去山里',
    '周野',
    '山海生活出版社',
    'life',
    52,
    66,
    1980,
    4.4,
    '十二条近郊徒步路线，配装备清单与四季观察笔记。',
  ],
  [
    '看见颜色的人',
    '沈砚',
    '西岸美术出版社',
    'art',
    76,
    96,
    1430,
    4.7,
    '从颜料史到调色实践，重新学习如何「看见」颜色。',
  ],
  [
    '城市的表情',
    '何书白',
    '光影美术出版社',
    'art',
    88,
    110,
    1120,
    4.6,
    '一百二十幅城市速写，记录街角、招牌与擦肩而过的人。',
  ],
  [
    '小小观测站（全 8 册）',
    '米粒',
    '星星少儿出版社',
    'kids',
    24.9,
    32,
    5400,
    4.8,
    '给孩子的一套自然观察手册，每月一个主题小实验。',
  ],
  [
    '纸上博物馆（2025 春夏合订）',
    '纸上编辑部',
    '图景出版社',
    'journal',
    96,
    120,
    760,
    4.6,
    '两季展览图文合订，含策展人手记与展品细节图。',
  ],
]

// 同一分类内按顺序轮转封面配色，避免相邻商品撞色撞版式
const categoryCursor = Object.create(null)

export const products = RAW_BOOKS.map((item, index) => {
  const [title, author, publisher, category, price, originalPrice, sales, rating, desc] = item
  const id = `b${String(index + 1).padStart(2, '0')}`
  const variant = categoryCursor[category] || 0
  categoryCursor[category] = variant + 1
  return {
    id,
    title,
    author,
    publisher,
    category,
    price,
    originalPrice,
    sales,
    rating,
    reviews: Math.round(sales * 0.18),
    desc,
    // 一本书对应一张封面，由书名 / 作者 / 分类 / 分类内序号共同决定，不会与其他书重复
    cover: makeCover({ title, author, publisher, category, variant }),
    // 前 4 本参与「限时特惠」，带折扣角标
    promo: index < 4 ? `限时 ${Math.round((price / originalPrice) * 10)} 折` : '',
    tags: [
      index % 3 === 0 ? '自营' : '旗舰店',
      originalPrice - price >= 15 ? '满 100 减 20' : '包邮',
      index % 4 === 0 ? '次日达' : '七天无理由',
    ],
    stock: 30 + ((index * 37) % 200),
    specs: ['平装', '2024 年新版', '16 开'].slice(0, 2 + (index % 2)),
  }
})

export function getProductById(id) {
  return products.find((item) => item.id === id) || null
}

/**
 * 取一条「购物车 / 订单明细」记录可用的封面地址。
 *
 * 历史缓存里存的是早期 10 张位图的 URL，那批图片现已不再打包，
 * 直接渲染会 404；这里统一回落到当前按 id 生成的最新封面。
 */
export function resolveCover(item) {
  if (!item) return ''
  if (typeof item.cover === 'string' && item.cover.startsWith('data:image/')) return item.cover
  const product = getProductById(item.id)
  return product ? product.cover : ''
}

export function getRelatedProducts(product, size = 5) {
  if (!product) return products.slice(0, size)
  const sameCategory = products.filter(
    (item) => item.category === product.category && item.id !== product.id,
  )
  const rest = products.filter(
    (item) => item.category !== product.category && item.id !== product.id,
  )
  return [...sameCategory, ...rest].slice(0, size)
}

export function filterProducts({
  keyword = '',
  category = 'all',
  price = 'all',
  tags = [],
  onlyStock = false,
  sort = 'default',
}) {
  const range = PRICE_RANGES.find((item) => item.key === price) || PRICE_RANGES[0]
  const kw = keyword.trim().toLowerCase()

  const list = products.filter((item) => {
    if (category !== 'all' && item.category !== category) return false
    if (item.price < range.min || item.price >= range.max) return false
    if (onlyStock && item.stock <= 0) return false
    if (tags.length && !tags.every((tag) => item.tags.includes(tag))) return false
    if (!kw) return true
    return [item.title, item.author, item.publisher, CATEGORY_MAP[item.category]]
      .join(' ')
      .toLowerCase()
      .includes(kw)
  })

  const sorters = {
    sales: (a, b) => b.sales - a.sales,
    priceAsc: (a, b) => a.price - b.price,
    priceDesc: (a, b) => b.price - a.price,
    rating: (a, b) => b.rating - a.rating,
  }
  return sorters[sort] ? [...list].sort(sorters[sort]) : list
}

// 首页「猜你喜欢」：按销量取前 8 本
export const recommendProducts = [...products].sort((a, b) => b.sales - a.sales).slice(0, 8)

// 首页秒杀：折扣最深的前 4 本
export const flashProducts = [...products]
  .sort((a, b) => a.price / a.originalPrice - b.price / b.originalPrice)
  .slice(0, 4)
