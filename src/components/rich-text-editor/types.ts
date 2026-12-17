import { zhCN } from '../config-provider/locales'

/** 工具栏按钮标识；'|' 是分隔符 */
export type RichTextTool =
  | '|'
  | 'undo'
  | 'redo'
  | 'bold'
  | 'italic'
  | 'underline'
  | 'strike'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'paragraph'
  | 'ul'
  | 'ol'
  | 'quote'
  | 'code'
  | 'inline-code'
  | 'hr'
  | 'align-left'
  | 'align-center'
  | 'align-right'
  | 'color'
  | 'line-height'
  | 'link'
  | 'unlink'
  | 'image'
  | 'video'
  | 'audio'
  | 'table'
  | 'clear'

/** 可上传并插入编辑器的媒体类型 */
export type RichTextMediaKind = 'image' | 'video' | 'audio'

/** 默认工具栏顺序 */
export const DEFAULT_TOOLS: RichTextTool[] = [
  'undo',
  'redo',
  '|',
  'bold',
  'italic',
  'underline',
  'strike',
  '|',
  'h1',
  'h2',
  'h3',
  'paragraph',
  '|',
  'ul',
  'ol',
  'quote',
  'code',
  'inline-code',
  'hr',
  '|',
  'image',
  'video',
  'audio',
  'table',
  '|',
  'align-left',
  'align-center',
  'align-right',
  'line-height',
  '|',
  'color',
  '|',
  'link',
  'unlink',
  '|',
  'clear',
]

/** 按钮上的文字 / 图标路径（viewBox 24×24 线性图标，与 CgxIcon 风格一致） */
export interface RichTextToolDef {
  /** 无障碍标题，也用作 tooltip；默认取中文文案包的 richTextTools，运行时由 locale 覆盖 */
  label: string
  /** 图标路径；文字类按钮（B / I / H1）用 text */
  path?: string
  text?: string
}

export const TOOL_DEFS: Record<Exclude<RichTextTool, '|'>, RichTextToolDef> = {
  undo: { label: zhCN.richTextTools.undo ?? 'undo', path: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>' },
  redo: { label: zhCN.richTextTools.redo ?? 'redo', path: '<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>' },
  bold: { label: zhCN.richTextTools.bold ?? 'bold', text: 'B' },
  italic: { label: zhCN.richTextTools.italic ?? 'italic', text: 'I' },
  underline: { label: zhCN.richTextTools.underline ?? 'underline', text: 'U' },
  strike: { label: zhCN.richTextTools.strike ?? 'strike', text: 'S' },
  h1: { label: zhCN.richTextTools.h1 ?? 'h1', text: 'H1' },
  h2: { label: zhCN.richTextTools.h2 ?? 'h2', text: 'H2' },
  h3: { label: zhCN.richTextTools.h3 ?? 'h3', text: 'H3' },
  paragraph: { label: zhCN.richTextTools.paragraph ?? 'paragraph', text: 'P' },
  ul: { label: zhCN.richTextTools.ul ?? 'ul', path: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>' },
  ol: { label: zhCN.richTextTools.ol ?? 'ol', path: '<path d="M10 6h10M10 12h10M10 18h10"/><path d="M4 4.5h1V9"/><path d="M3.5 12.2c0-.7.6-1.2 1.2-1.2s1.1.5 1.1 1.1c0 1.1-2.3 1.6-2.3 3h2.4"/><path d="M3.6 16.4h2.2l-1.1 1.5c.8 0 1.3.5 1.3 1.1s-.5 1.1-1.2 1.1-1.1-.3-1.2-.8"/>' },
  quote: { label: zhCN.richTextTools.quote ?? 'quote', path: '<path d="M7 7H4v6h3v-3"/><path d="M7 10c0 3-1 4.5-3 5.5"/><path d="M16 7h-3v6h3v-3"/><path d="M16 10c0 3-1 4.5-3 5.5"/>' },
  code: {
    label: zhCN.richTextTools.code ?? 'code',
    path: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 9l-3 3 3 3"/><path d="M15 9l3 3-3 3"/>',
  },
  'inline-code': { label: zhCN.richTextTools['inline-code'] ?? 'inline-code', path: '<path d="M9 8l-4 4 4 4"/><path d="M15 8l4 4-4 4"/>' },
  color: {
    label: zhCN.richTextTools.color ?? 'color',
    path: '<path d="M6.5 16.5L11 5h2l4.5 11.5"/><path d="M8.3 12.8h7.4"/>',
  },
  'line-height': {
    label: zhCN.richTextTools['line-height'] ?? 'line-height',
    path: '<path d="M9.5 6h11M9.5 12h11M9.5 18h11"/><path d="M4 6v12"/><path d="M2.4 8.4L4 6l1.6 2.4M2.4 15.6L4 18l1.6-2.4"/>',
  },
  hr: { label: zhCN.richTextTools.hr ?? 'hr', path: '<path d="M4 12h16"/><path d="M7 7h10"/><path d="M7 17h10"/>' },
  'align-left': { label: zhCN.richTextTools['align-left'] ?? 'align-left', path: '<path d="M4 6h16M4 12h10M4 18h13"/>' },
  'align-center': { label: zhCN.richTextTools['align-center'] ?? 'align-center', path: '<path d="M4 6h16M7 12h10M6 18h12"/>' },
  'align-right': { label: zhCN.richTextTools['align-right'] ?? 'align-right', path: '<path d="M4 6h16M10 12h10M7 18h13"/>' },
  link: { label: zhCN.richTextTools.link ?? 'link', path: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>' },
  unlink: { label: zhCN.richTextTools.unlink ?? 'unlink', path: '<path d="M9 15l-1 1a4 4 0 0 1-5.7-5.7l1-1"/><path d="M15 9l1-1a4 4 0 0 1 5.7 5.7l-1 1"/><path d="M4 4l16 16"/>' },
  image: {
    label: zhCN.richTextTools.image ?? 'image',
    path: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.5"/><path d="M21 15l-4.5-4.5L9 18"/>',
  },
  video: {
    label: zhCN.richTextTools.video ?? 'video',
    path: '<rect x="3" y="6" width="12" height="12" rx="2"/><path d="M15 11l6-3v8l-6-3z"/>',
  },
  audio: {
    label: zhCN.richTextTools.audio ?? 'audio',
    path: '<path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2"/>',
  },
  table: {
    label: zhCN.richTextTools.table ?? 'table',
    path: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M3 15h18M9 5v14M15 5v14"/>',
  },
  clear: { label: zhCN.richTextTools.clear ?? 'clear', path: '<path d="M6 5h13"/><path d="M13 5l-4 14"/><path d="M5 19h7"/><path d="M17 14l4 4M21 14l-4 4"/>' },
}
