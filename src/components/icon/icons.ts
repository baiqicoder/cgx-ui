/**
 * 内置图标（24×24 线性图标，stroke 用 currentColor）
 * 只收录常用的一小套，保证体积可控；需要更多请用 <CgxIcon> 的默认插槽塞自定义 svg
 */
export const ICONS: Record<string, string> = {
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  check: '<path d="M4.5 12.5l5 5L19.5 6.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  'chevron-down': '<path d="M6 9.5l6 6 6-6"/>',
  'chevron-up': '<path d="M6 14.5l6-6 6 6"/>',
  'chevron-left': '<path d="M14.5 6l-6 6 6 6"/>',
  'chevron-right': '<path d="M9.5 6l6 6-6 6"/>',
  'arrow-right': '<path d="M4 12h15M13 6l6 6-6 6"/>',
  'arrow-left': '<path d="M20 12H5M11 18l-6-6 6-6"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  heart:
    '<path d="M12 20.5S4.5 16 4.5 10.6A4.6 4.6 0 0 1 12 7.4a4.6 4.6 0 0 1 7.5 3.2c0 5.4-7.5 9.9-7.5 9.9z"/>',
  star:
    '<path d="M12 3.6l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17.6l-5.4 2.9 1-6.1L3.2 10l6.1-.9z"/>',
  clock: '<circle cx="12" cy="12" r="8.2"/><path d="M12 7.4V12l3.2 2"/>',
  calendar:
    '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M8 3.5v3M16 3.5v3M3.5 10h17"/>',
  mail:
    '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.6 7l8.4 6 8.4-6"/>',
  camera:
    '<path d="M3 8.5h3l1.6-2.5h8.8L18 8.5h3v11H3z"/><circle cx="12" cy="13.6" r="3.4"/>',
  photo:
    '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="8.6" cy="10" r="1.5"/><path d="M4 17.2l4.8-4.8 3.9 3.9 3-2.5 4.3 4.2"/>',
  film:
    '<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="M7.5 4.5v15M16.5 4.5v15M3 12h18M3 8.2h4.5M3 15.8h4.5M16.5 8.2H21M16.5 15.8H21"/>',
  music:
    '<path d="M9 18V6.2l10-2v11.6"/><circle cx="6.4" cy="18" r="2.6"/><circle cx="16.4" cy="15.8" r="2.6"/>',
  moon: '<path d="M20 14.6A8.6 8.6 0 0 1 9.4 4a8.6 8.6 0 1 0 10.6 10.6z"/>',
  sun:
    '<circle cx="12" cy="12" r="4"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7"/>',
  book:
    '<path d="M4 5.6A2.6 2.6 0 0 1 6.6 3H20v14.6H6.6A2.6 2.6 0 0 0 4 20.2z"/><path d="M4 20.2V5.6"/>',
  feather:
    '<path d="M20.2 3.8c-6.4 0-9.6 3.4-10 9.6l-2 2-3.4 4.6 4.6-3.4 2-2c6.2-.4 8.8-4.4 8.8-10.8z"/><path d="M4.5 19.5L13 11"/>',
  info: '<circle cx="12" cy="12" r="8.4"/><path d="M12 11.2v5.2"/><circle cx="12" cy="7.9" r=".9" fill="currentColor" stroke="none"/>',
  warning:
    '<path d="M12 3.8l8.6 15.4H3.4z"/><path d="M12 9.6v4.6"/><circle cx="12" cy="16.8" r=".9" fill="currentColor" stroke="none"/>',
  success: '<circle cx="12" cy="12" r="8.4"/><path d="M8 12.2l2.8 2.8L16 9.8"/>',
  error: '<circle cx="12" cy="12" r="8.4"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
  more: '<circle cx="6" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="18" cy="12" r="1.3" fill="currentColor" stroke="none"/>',
  edit: '<path d="M4 20h4.2L19.6 8.6a2 2 0 0 0 0-2.8l-1.4-1.4a2 2 0 0 0-2.8 0L4 15.8z"/>',
  trash:
    '<path d="M4.5 7h15M9.2 7V4.8h5.6V7M6.6 7l1 13h8.8l1-13"/>',
  download: '<path d="M12 4v10.4M8 11l4 4 4-4M4.8 19.4h14.4"/>',
  upload: '<path d="M12 19.6V9.2M8 12.4l4-4 4 4M4.8 4.6h14.4"/>',
  eye:
    '<path d="M2.6 12S6.2 6.2 12 6.2 21.4 12 21.4 12 17.8 17.8 12 17.8 2.6 12 2.6 12z"/><circle cx="12" cy="12" r="2.8"/>',
  lock:
    '<rect x="4.6" y="10.4" width="14.8" height="10" rx="2"/><path d="M8.2 10.4V8a3.8 3.8 0 0 1 7.6 0v2.4"/>',
  user:
    '<circle cx="12" cy="8.4" r="3.8"/><path d="M4.6 20.2c1.2-3.6 4-5.4 7.4-5.4s6.2 1.8 7.4 5.4"/>',
  tag: '<path d="M4 11.4V4.6h6.8L20 13.8 13.8 20z"/><circle cx="8" cy="8" r="1.2"/>',
  folder:
    '<path d="M3.5 7.4a2 2 0 0 1 2-2h3.8l2 2h7.2a2 2 0 0 1 2 2v8.2a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
  play: '<path d="M8 5.4l11 6.6-11 6.6z"/>',
  pause: '<path d="M9 5.5v13M15 5.5v13"/>',
  refresh:
    '<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v4.4h-4.4"/>',
  paperclip:
    '<path d="M19 11.5l-7.6 7.6a4.6 4.6 0 0 1-6.5-6.5l8-8a3.2 3.2 0 0 1 4.5 4.5l-7.6 7.6a1.8 1.8 0 0 1-2.5-2.5l6.6-6.6"/>',
  copy:
    '<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M15 5.8A1.8 1.8 0 0 0 13.2 4H5.8A1.8 1.8 0 0 0 4 5.8v7.4A1.8 1.8 0 0 0 5.8 15"/>',
  /** 吸管取色 */
  pipette:
    '<path d="M15.4 4.2l4.4 4.4M17.6 6.4l-8.2 8.2-3.4.8.8-3.4 8.2-8.2a1.6 1.6 0 0 1 2.6 2.6z"/><path d="M9.4 14.6l-4.8 4.8"/>',
  'eye-off':
    '<path d="M4 4l16 16"/><path d="M9.6 5.3A9.4 9.4 0 0 1 12 5c5.8 0 9.4 7 9.4 7a16 16 0 0 1-2.9 3.7"/><path d="M6.2 7.4A15.7 15.7 0 0 0 2.6 12S6.2 19 12 19a9.6 9.6 0 0 0 3.9-.8"/><path d="M9.9 10.1a3 3 0 0 0 4.1 4.2"/>',
  filter: '<path d="M3.5 5.5h17l-6.6 7.6V20l-3.8-2.2v-4.7z"/>',
  settings:
    '<circle cx="12" cy="12" r="3"/><path d="M12 3.2v2.2M12 18.6v2.2M4.8 7.9l1.9 1.1M17.3 15l1.9 1.1M19.2 7.9l-1.9 1.1M6.7 15l-1.9 1.1"/>',
  grid: '<rect x="4" y="4" width="6.4" height="6.4" rx="1.4"/><rect x="13.6" y="4" width="6.4" height="6.4" rx="1.4"/><rect x="4" y="13.6" width="6.4" height="6.4" rx="1.4"/><rect x="13.6" y="13.6" width="6.4" height="6.4" rx="1.4"/>',
  list: '<path d="M8.6 6.4h11M8.6 12h11M8.6 17.6h11"/><circle cx="4.6" cy="6.4" r="1.2" fill="currentColor" stroke="none"/><circle cx="4.6" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="4.6" cy="17.6" r="1.2" fill="currentColor" stroke="none"/>',
  menu: '<path d="M4 6.5h16M4 12h16M4 17.5h16"/>',
  'external-link':
    '<path d="M13.4 4.6H19.4v6"/><path d="M19.4 4.6l-8.2 8.2"/><path d="M18 14v4.4a1.6 1.6 0 0 1-1.6 1.6H5.6A1.6 1.6 0 0 1 4 18.4V7.6A1.6 1.6 0 0 1 5.6 6H10"/>',
  save: '<path d="M4.6 5.6A1.6 1.6 0 0 1 6.2 4h9l4.2 4.2v10.2a1.6 1.6 0 0 1-1.6 1.6H6.2a1.6 1.6 0 0 1-1.6-1.6z"/><path d="M8 4v5h6.4V4"/><rect x="7.6" y="13" width="8.8" height="7"/>',
  phone:
    '<path d="M6.4 3.8h3l1.4 3.6-2 1.4a10.6 10.6 0 0 0 5.4 5.4l1.4-2 3.6 1.4v3a2 2 0 0 1-2.2 2A16.6 16.6 0 0 1 4.4 6a2 2 0 0 1 2-2.2z"/>',
  location:
    '<path d="M12 21c4.2-4.6 6.4-8 6.4-11A6.4 6.4 0 0 0 5.6 10c0 3 2.2 6.4 6.4 11z"/><circle cx="12" cy="10" r="2.4"/>',
  sort: '<path d="M8 8.6L12 4l4 4.6M8 15.4L12 20l4-4.6"/>',
  /** 拖动把手 */
  drag: '<circle cx="9" cy="6" r="1.3" fill="currentColor" stroke="none"/><circle cx="15" cy="6" r="1.3" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="9" cy="18" r="1.3" fill="currentColor" stroke="none"/><circle cx="15" cy="18" r="1.3" fill="currentColor" stroke="none"/>',
}

export type IconName = keyof typeof ICONS
