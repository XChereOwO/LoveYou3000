/**
 * 页面注册表：全站页面的唯一数据来源。
 * 路由、标签页标题、左下角导航按钮都由这里驱动，
 * 新增页面通常只需要在 pages 数组里追加一个条目。
 */

/** 出现在左下角扇形导航里的按钮信息。 */
export interface PageNav {
  /** 导航按钮下方显示的文字名称。 */
  label: string
  /** Font Awesome 图标 class，例如 "fa-solid fa-circle-info"。 */
  icon: string
}

/** 所有页面定义的公共字段。 */
interface PageBase {
  /** 页面唯一标识，用于 React key 等场景。 */
  id: string
  /** 哈希路由路径，以 "#/" 开头，例如 "#/about/site"。 */
  path: string
  /** 页面标题；浏览器标签页显示为 "页面标题 · 网站名"。首页此字段为空串（直接用网站名）。 */
  title: string
  /** 有值时该页面出现在左下角导航中。 */
  nav?: PageNav
}

/** 首页：居中的玻璃卡片（昵称、宣言、计时器）。 */
export interface HomePageDefinition extends PageBase {
  type: 'home'
}

/**
 * post 类型页面：文章式页面。
 * TODO: 正式的 post 排版样式待后续任务实现，当前只渲染一行正文占位。
 */
export interface PostPageDefinition extends PageBase {
  type: 'post'
  post: {
    /** 正文文字；当前为占位内容。 */
    content: string
  }
}

/**
 * 页面定义的判别联合。
 * 以后新增页面类型（例如相册、留言板）时，在这里扩充联合成员，
 * 并在 PageView.tsx 里增加对应的渲染分支。
 */
export type PageDefinition = HomePageDefinition | PostPageDefinition

/** 首页定义。首页标签页标题就是网站名，因此 title 为空串。 */
export const homePage: HomePageDefinition = {
  id: 'home',
  type: 'home',
  path: '#/',
  title: '',
}

/** 全站内容页注册表。新增 post 页面只需在此追加一个条目。 */
export const pages: readonly PostPageDefinition[] = [
  {
    id: 'about-site',
    type: 'post',
    path: '#/about/site',
    title: '关于本站',
    nav: { label: '关于本站', icon: 'fa-solid fa-circle-info' },
    post: { content: '这个页面还在建设中，敬请期待。' },
  },
  {
    id: 'about-us',
    type: 'post',
    path: '#/about/us',
    title: '关于我们',
    nav: { label: '关于我们', icon: 'fa-solid fa-user-group' },
    post: { content: '这个页面还在建设中，敬请期待。' },
  },
]

/** 按哈希路径解析页面；空 hash / "#" 视为首页，未注册路径也回退到首页。 */
export function findPageByPath(hash: string): PageDefinition {
  const normalized = hash === '' || hash === '#' ? '#/' : hash
  return pages.find((page) => page.path === normalized) ?? homePage
}
