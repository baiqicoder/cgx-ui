/* eslint-disable */
/**
 * 本文件由 scripts/gen-api.mjs 自动生成，请勿手改。
 * 重新生成：npm run gen:api
 */
export interface ApiProp {
  name: string
  type: string
  required: boolean
  default: string
  description: string
}
export interface ApiEvent {
  name: string
  params: string
  description: string
}
export interface ApiSlot {
  name: string
}
export interface ComponentApi {
  name: string
  file: string
  props: ApiProp[]
  events: ApiEvent[]
  slots: ApiSlot[]
  methods: string[]
}
export const API: Record<string, ComponentApi> = {
  "affix": {
    "name": "CgxAffix",
    "file": "src/components/affix/Affix.vue",
    "props": [
      {
        "name": "offsetTop",
        "type": "number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "offsetBottom",
        "type": "number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "target",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "zIndex",
        "type": "number",
        "required": false,
        "default": "100",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "change",
        "params": "fixed: boolean",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": [
      "update"
    ]
  },
  "alert": {
    "name": "CgxAlert",
    "file": "src/components/alert/Alert.vue",
    "props": [
      {
        "name": "type",
        "type": "'success' | 'info' | 'warning' | 'danger'",
        "required": false,
        "default": "'info'",
        "description": ""
      },
      {
        "name": "title",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "description",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "closable",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "showIcon",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "effect",
        "type": "'light' | 'soft' | 'outline'",
        "required": false,
        "default": "'light'",
        "description": ""
      },
      {
        "name": "banner",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "center",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "icon",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "close",
        "params": "event: MouseEvent",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "title"
      },
      {
        "name": "default"
      },
      {
        "name": "action"
      }
    ],
    "methods": []
  },
  "analog-clock": {
    "name": "CgxAnalogClock",
    "file": "src/components/analog-clock/AnalogClock.vue",
    "props": [
      {
        "name": "size",
        "type": "number | string",
        "required": false,
        "default": "180",
        "description": ""
      },
      {
        "name": "variant",
        "type": "'classic' | 'minimal' | 'lumen'",
        "required": false,
        "default": "'classic'",
        "description": ""
      },
      {
        "name": "showSecond",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "showNumbers",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "showDate",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "smooth",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "value",
        "type": "Date | number",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [],
    "slots": [],
    "methods": []
  },
  "anchor": {
    "name": "CgxAnchor",
    "file": "src/components/anchor/Anchor.vue",
    "props": [
      {
        "name": "items",
        "type": "AnchorItem[]",
        "required": true,
        "default": "",
        "description": ""
      },
      {
        "name": "offset",
        "type": "number",
        "required": false,
        "default": "80",
        "description": ""
      },
      {
        "name": "container",
        "type": "string | HTMLElement | null",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "line",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "affix",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "affixOffset",
        "type": "number",
        "required": false,
        "default": "0",
        "description": ""
      },
      {
        "name": "smooth",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "change",
        "params": "href: string",
        "description": ""
      }
    ],
    "slots": [],
    "methods": [
      "scrollTo",
      "update",
      "activeHref"
    ]
  },
  "autocomplete": {
    "name": "CgxAutocomplete",
    "file": "src/components/autocomplete/Autocomplete.vue",
    "props": [
      {
        "name": "modelValue",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "options",
        "type": "Array<AutocompleteItem | string>",
        "required": false,
        "default": "() => []",
        "description": ""
      },
      {
        "name": "fetch",
        "type": "(keyword: string) => Promise<Array<AutocompleteItem | string>>",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "placeholder",
        "type": "string",
        "required": false,
        "default": "'输入以搜索'",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "'md'",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "clearable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "debounce",
        "type": "number",
        "required": false,
        "default": "260",
        "description": ""
      },
      {
        "name": "emptyText",
        "type": "string",
        "required": false,
        "default": "'没有匹配项'",
        "description": ""
      },
      {
        "name": "limit",
        "type": "number",
        "required": false,
        "default": "8",
        "description": ""
      },
      {
        "name": "status",
        "type": "'default' | 'error'",
        "required": false,
        "default": "'default'",
        "description": ""
      },
      {
        "name": "name",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "value: string",
        "description": ""
      },
      {
        "name": "input",
        "params": "value: string",
        "description": ""
      },
      {
        "name": "select",
        "params": "item: AutocompleteItem",
        "description": ""
      },
      {
        "name": "search",
        "params": "keyword: string",
        "description": ""
      },
      {
        "name": "clear",
        "params": "",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "option"
      }
    ],
    "methods": [
      "focus",
      "blur"
    ]
  },
  "avatar": {
    "name": "CgxAvatar",
    "file": "src/components/avatar/Avatar.vue",
    "props": [
      {
        "name": "src",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "alt",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "size",
        "type": "number | string | 'sm' | 'md' | 'lg'",
        "required": false,
        "default": "'md'",
        "description": ""
      },
      {
        "name": "shape",
        "type": "'circle' | 'square'",
        "required": false,
        "default": "'circle'",
        "description": ""
      },
      {
        "name": "fit",
        "type": "'cover' | 'contain' | 'fill'",
        "required": false,
        "default": "'cover'",
        "description": ""
      },
      {
        "name": "fallback",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "lazy",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "status",
        "type": "'online' | 'offline' | 'busy' | null",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "fallback"
      }
    ],
    "methods": []
  },
  "avatar-group": {
    "name": "CgxAvatarGroup",
    "file": "src/components/avatar/AvatarGroup.vue",
    "props": [
      {
        "name": "max",
        "type": "number",
        "required": false,
        "default": "4",
        "description": ""
      },
      {
        "name": "size",
        "type": "number | string | 'sm' | 'md' | 'lg'",
        "required": false,
        "default": "'md'",
        "description": ""
      },
      {
        "name": "shape",
        "type": "'circle' | 'square'",
        "required": false,
        "default": "'circle'",
        "description": ""
      },
      {
        "name": "direction",
        "type": "'left' | 'right'",
        "required": false,
        "default": "'left'",
        "description": ""
      },
      {
        "name": "expandable",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "total",
        "type": "number",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "expand",
        "params": "",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "backtop": {
    "name": "CgxBacktop",
    "file": "src/components/backtop/Backtop.vue",
    "props": [
      {
        "name": "visibilityHeight",
        "type": "number",
        "required": false,
        "default": "240",
        "description": ""
      },
      {
        "name": "right",
        "type": "number",
        "required": false,
        "default": "32",
        "description": ""
      },
      {
        "name": "bottom",
        "type": "number",
        "required": false,
        "default": "40",
        "description": ""
      },
      {
        "name": "duration",
        "type": "number",
        "required": false,
        "default": "420",
        "description": ""
      },
      {
        "name": "target",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "showProgress",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      }
    ],
    "events": [],
    "slots": [],
    "methods": []
  },
  "badge": {
    "name": "CgxBadge",
    "file": "src/components/badge/Badge.vue",
    "props": [
      {
        "name": "value",
        "type": "number | string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "max",
        "type": "number",
        "required": false,
        "default": "99",
        "description": ""
      },
      {
        "name": "dot",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "hidden",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "type",
        "type": "'primary' | 'success' | 'warning' | 'danger' | 'info'",
        "required": false,
        "default": "'danger'",
        "description": ""
      },
      {
        "name": "showZero",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "offset",
        "type": "[number, number]",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "standalone",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "barcode": {
    "name": "CgxBarcode",
    "file": "src/components/barcode/Barcode.vue",
    "props": [
      {
        "name": "value",
        "type": "string",
        "required": false,
        "default": "''",
        "description": ""
      },
      {
        "name": "format",
        "type": "BarcodeFormat",
        "required": false,
        "default": "'CODE128'",
        "description": ""
      },
      {
        "name": "width",
        "type": "number",
        "required": false,
        "default": "2",
        "description": ""
      },
      {
        "name": "height",
        "type": "number",
        "required": false,
        "default": "60",
        "description": ""
      },
      {
        "name": "margin",
        "type": "number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "color",
        "type": "string",
        "required": false,
        "default": "'#000000'",
        "description": ""
      },
      {
        "name": "bgColor",
        "type": "string",
        "required": false,
        "default": "'#ffffff'",
        "description": ""
      },
      {
        "name": "showText",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "text",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "fontSize",
        "type": "number",
        "required": false,
        "default": "12",
        "description": ""
      },
      {
        "name": "bordered",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "label",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "error",
        "params": "error: Error",
        "description": ""
      }
    ],
    "slots": [],
    "methods": [
      "toDataURL",
      "download",
      "svgRef"
    ]
  },
  "barrage": {
    "name": "CgxBarrage",
    "file": "src/components/barrage/Barrage.vue",
    "props": [
      {
        "name": "items",
        "type": "BarrageSource[]",
        "required": false,
        "default": "() => []",
        "description": ""
      },
      {
        "name": "lanes",
        "type": "number",
        "required": false,
        "default": "3",
        "description": ""
      },
      {
        "name": "speed",
        "type": "number",
        "required": false,
        "default": "58",
        "description": ""
      },
      {
        "name": "duration",
        "type": "number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "height",
        "type": "number | string",
        "required": false,
        "default": "132",
        "description": ""
      },
      {
        "name": "rounds",
        "type": "number",
        "required": false,
        "default": "2",
        "description": ""
      },
      {
        "name": "pauseOnHover",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "loop",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "colorful",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "colors",
        "type": "string[]",
        "required": false,
        "default": "() => []",
        "description": ""
      },
      {
        "name": "mask",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "bordered",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md'",
        "required": false,
        "default": "'md'",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "item-click",
        "params": "item: BarrageSource, index: number",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "item"
      }
    ],
    "methods": [
      "measure"
    ]
  },
  "breadcrumb": {
    "name": "CgxBreadcrumb",
    "file": "src/components/breadcrumb/Breadcrumb.vue",
    "props": [
      {
        "name": "separator",
        "type": "string",
        "required": false,
        "default": "'/'",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md'",
        "required": false,
        "default": "'md'",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "breadcrumb-item": {
    "name": "CgxBreadcrumbItem",
    "file": "src/components/breadcrumb/BreadcrumbItem.vue",
    "props": [
      {
        "name": "href",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "to",
        "type": "string | Record<string, unknown>",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "replace",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "icon",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "click",
        "params": "event: MouseEvent",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "button": {
    "name": "CgxButton",
    "file": "src/components/button/Button.vue",
    "props": [
      {
        "name": "type",
        "type": "'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'text' | 'ghost'",
        "required": false,
        "default": "'default'",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "plain",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "round",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "circle",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "block",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "loading",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "loadingText",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "nativeType",
        "type": "'button' | 'submit' | 'reset'",
        "required": false,
        "default": "'button'",
        "description": ""
      },
      {
        "name": "tag",
        "type": "string",
        "required": false,
        "default": "'button'",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "click",
        "params": "event: MouseEvent",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "icon"
      },
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "calendar": {
    "name": "CgxCalendar",
    "file": "src/components/calendar/Calendar.vue",
    "props": [
      {
        "name": "modelValue",
        "type": "Date | string | number | null",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "panelDate",
        "type": "Date | string | number | null",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "firstDayOfWeek",
        "type": "number",
        "required": false,
        "default": "1",
        "description": ""
      },
      {
        "name": "disabledDate",
        "type": "(date: Date) => boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "minDate",
        "type": "Date | string | number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "maxDate",
        "type": "Date | string | number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "showToday",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "compact",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "showWeekNumber",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "highlightToday",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "dateCellRender",
        "type": "(date: Date) => string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "quickSelect",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "date: Date | null",
        "description": ""
      },
      {
        "name": "update:panelDate",
        "params": "date: Date",
        "description": ""
      },
      {
        "name": "change",
        "params": "date: Date | null",
        "description": ""
      },
      {
        "name": "select",
        "params": "date: Date",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "header"
      },
      {
        "name": "footer"
      }
    ],
    "methods": [
      "shiftMonth",
      "shiftYear",
      "goToday",
      "cursor",
      "panel"
    ]
  },
  "card": {
    "name": "CgxCard",
    "file": "src/components/card/Card.vue",
    "props": [
      {
        "name": "title",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "subtitle",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "shadow",
        "type": "'never' | 'hover' | 'always'",
        "required": false,
        "default": "'hover'",
        "description": ""
      },
      {
        "name": "bordered",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "hoverable",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "padding",
        "type": "number | string",
        "required": false,
        "default": "20",
        "description": ""
      },
      {
        "name": "grain",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "scrollable",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "height",
        "type": "number | string",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "header"
      },
      {
        "name": "extra"
      },
      {
        "name": "cover"
      },
      {
        "name": "default"
      },
      {
        "name": "footer"
      }
    ],
    "methods": []
  },
  "carousel": {
    "name": "CgxCarousel",
    "file": "src/components/carousel/Carousel.vue",
    "props": [
      {
        "name": "modelValue",
        "type": "number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "autoplay",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "interval",
        "type": "number",
        "required": false,
        "default": "4000",
        "description": ""
      },
      {
        "name": "loop",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "indicator",
        "type": "'inside' | 'outside' | 'none'",
        "required": false,
        "default": "'inside'",
        "description": ""
      },
      {
        "name": "arrows",
        "type": "'always' | 'hover' | 'never'",
        "required": false,
        "default": "'hover'",
        "description": ""
      },
      {
        "name": "vertical",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "height",
        "type": "number | string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "effect",
        "type": "'slide' | 'fade'",
        "required": false,
        "default": "'slide'",
        "description": ""
      },
      {
        "name": "pauseOnHover",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "showCounter",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "index: number",
        "description": ""
      },
      {
        "name": "change",
        "params": "index: number, prevIndex: number",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": [
      "next",
      "prev",
      "goTo",
      "active"
    ]
  },
  "carousel-item": {
    "name": "CgxCarouselItem",
    "file": "src/components/carousel/CarouselItem.vue",
    "props": [
      {
        "name": "href",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "click",
        "params": "event: MouseEvent",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "cascader": {
    "name": "CgxCascader",
    "file": "src/components/cascader/Cascader.vue",
    "props": [
      {
        "name": "options",
        "type": "CascaderOption[]",
        "required": true,
        "default": "",
        "description": ""
      },
      {
        "name": "modelValue",
        "type": "CascaderValue[]",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "placeholder",
        "type": "string",
        "required": false,
        "default": "'请选择'",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "'md'",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "clearable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "separator",
        "type": "string",
        "required": false,
        "default": "' / '",
        "description": ""
      },
      {
        "name": "columnHeight",
        "type": "number",
        "required": false,
        "default": "208",
        "description": ""
      },
      {
        "name": "changeOnSelect",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "filterable",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "emptyText",
        "type": "string",
        "required": false,
        "default": "'没有可选项'",
        "description": ""
      },
      {
        "name": "status",
        "type": "'default' | 'error'",
        "required": false,
        "default": "'default'",
        "description": ""
      },
      {
        "name": "name",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "values: CascaderValue[]",
        "description": ""
      },
      {
        "name": "change",
        "params": "values: CascaderValue[], nodes: CascaderOption[]",
        "description": ""
      },
      {
        "name": "clear",
        "params": "",
        "description": ""
      }
    ],
    "slots": [],
    "methods": [
      "open",
      "close"
    ]
  },
  "area-chart": {
    "name": "CgxAreaChart",
    "file": "src/components/chart/AreaChart.vue",
    "props": [
      {
        "name": "series",
        "type": "AreaSeriesInput[]",
        "required": true,
        "default": "",
        "description": ""
      },
      {
        "name": "xAxis",
        "type": "ChartOption['xAxis']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "yAxis",
        "type": "ChartOption['yAxis']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "title",
        "type": "ChartOption['title']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "legend",
        "type": "ChartOption['legend']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "grid",
        "type": "ChartOption['grid']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "tooltip",
        "type": "ChartOption['tooltip']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "color",
        "type": "string[]",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "height",
        "type": "number | string",
        "required": false,
        "default": "300",
        "description": ""
      },
      {
        "name": "animation",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "animationDuration",
        "type": "number",
        "required": false,
        "default": "640",
        "description": ""
      },
      {
        "name": "showTooltip",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "legendClickable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "smooth",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "opacity",
        "type": "number",
        "required": false,
        "default": "0.32",
        "description": ""
      },
      {
        "name": "lineWidth",
        "type": "number",
        "required": false,
        "default": "2",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "item-click",
        "params": "hit: ChartHit",
        "description": ""
      }
    ],
    "slots": [],
    "methods": []
  },
  "bar-chart": {
    "name": "CgxBarChart",
    "file": "src/components/chart/BarChart.vue",
    "props": [
      {
        "name": "series",
        "type": "BarSeriesInput[]",
        "required": true,
        "default": "",
        "description": ""
      },
      {
        "name": "xAxis",
        "type": "ChartOption['xAxis']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "yAxis",
        "type": "ChartOption['yAxis']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "title",
        "type": "ChartOption['title']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "legend",
        "type": "ChartOption['legend']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "grid",
        "type": "ChartOption['grid']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "tooltip",
        "type": "ChartOption['tooltip']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "color",
        "type": "string[]",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "height",
        "type": "number | string",
        "required": false,
        "default": "300",
        "description": ""
      },
      {
        "name": "animation",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "animationDuration",
        "type": "number",
        "required": false,
        "default": "640",
        "description": ""
      },
      {
        "name": "showTooltip",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "legendClickable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "borderRadius",
        "type": "number",
        "required": false,
        "default": "3",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "item-click",
        "params": "hit: ChartHit",
        "description": ""
      }
    ],
    "slots": [],
    "methods": []
  },
  "chart": {
    "name": "CgxChart",
    "file": "src/components/chart/Chart.vue",
    "props": [
      {
        "name": "option",
        "type": "ChartOption",
        "required": true,
        "default": "",
        "description": ""
      },
      {
        "name": "height",
        "type": "number | string",
        "required": false,
        "default": "300",
        "description": ""
      },
      {
        "name": "animation",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "animationDuration",
        "type": "number",
        "required": false,
        "default": "640",
        "description": ""
      },
      {
        "name": "showTooltip",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "legendClickable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "item-click",
        "params": "hit: ChartHit",
        "description": ""
      }
    ],
    "slots": [],
    "methods": [
      "canvas",
      "render",
      "resize",
      "toDataURL",
      "replay"
    ]
  },
  "funnel-chart": {
    "name": "CgxFunnelChart",
    "file": "src/components/chart/FunnelChart.vue",
    "props": [
      {
        "name": "data",
        "type": "ChartFunnelDataItem[]",
        "required": true,
        "default": "",
        "description": ""
      },
      {
        "name": "sort",
        "type": "'descending' | 'ascending' | 'none'",
        "required": false,
        "default": "'descending'",
        "description": ""
      },
      {
        "name": "gap",
        "type": "number",
        "required": false,
        "default": "2",
        "description": ""
      },
      {
        "name": "minSize",
        "type": "string",
        "required": false,
        "default": "'22%'",
        "description": ""
      },
      {
        "name": "maxSize",
        "type": "string",
        "required": false,
        "default": "'100%'",
        "description": ""
      },
      {
        "name": "labelPosition",
        "type": "'inside' | 'right' | 'left'",
        "required": false,
        "default": "'inside'",
        "description": ""
      },
      {
        "name": "labelFormatter",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "title",
        "type": "ChartOption['title']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "legend",
        "type": "ChartOption['legend']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "tooltip",
        "type": "ChartOption['tooltip']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "color",
        "type": "string[]",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "height",
        "type": "number | string",
        "required": false,
        "default": "300",
        "description": ""
      },
      {
        "name": "animation",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "animationDuration",
        "type": "number",
        "required": false,
        "default": "640",
        "description": ""
      },
      {
        "name": "showTooltip",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "legendClickable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "seriesName",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "item-click",
        "params": "hit: ChartHit",
        "description": ""
      }
    ],
    "slots": [],
    "methods": []
  },
  "gauge-chart": {
    "name": "CgxGaugeChart",
    "file": "src/components/chart/GaugeChart.vue",
    "props": [
      {
        "name": "data",
        "type": "ChartGaugeDataItem[]",
        "required": true,
        "default": "",
        "description": ""
      },
      {
        "name": "min",
        "type": "number",
        "required": false,
        "default": "0",
        "description": ""
      },
      {
        "name": "max",
        "type": "number",
        "required": false,
        "default": "100",
        "description": ""
      },
      {
        "name": "startAngle",
        "type": "number",
        "required": false,
        "default": "225",
        "description": ""
      },
      {
        "name": "endAngle",
        "type": "number",
        "required": false,
        "default": "-45",
        "description": ""
      },
      {
        "name": "splitNumber",
        "type": "number",
        "required": false,
        "default": "5",
        "description": ""
      },
      {
        "name": "title",
        "type": "ChartOption['title']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "tooltip",
        "type": "ChartOption['tooltip']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "color",
        "type": "string[]",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "height",
        "type": "number | string",
        "required": false,
        "default": "300",
        "description": ""
      },
      {
        "name": "animation",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "animationDuration",
        "type": "number",
        "required": false,
        "default": "640",
        "description": ""
      },
      {
        "name": "showTooltip",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "progress",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "ringWidth",
        "type": "number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "pointer",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "axisTick",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "axisLabel",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "fontSize",
        "type": "number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "formatter",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "seriesName",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "item-click",
        "params": "hit: ChartHit",
        "description": ""
      }
    ],
    "slots": [],
    "methods": []
  },
  "line-chart": {
    "name": "CgxLineChart",
    "file": "src/components/chart/LineChart.vue",
    "props": [
      {
        "name": "series",
        "type": "LineSeriesInput[]",
        "required": true,
        "default": "",
        "description": ""
      },
      {
        "name": "xAxis",
        "type": "ChartOption['xAxis']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "yAxis",
        "type": "ChartOption['yAxis']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "title",
        "type": "ChartOption['title']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "legend",
        "type": "ChartOption['legend']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "grid",
        "type": "ChartOption['grid']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "tooltip",
        "type": "ChartOption['tooltip']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "color",
        "type": "string[]",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "height",
        "type": "number | string",
        "required": false,
        "default": "300",
        "description": ""
      },
      {
        "name": "animation",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "animationDuration",
        "type": "number",
        "required": false,
        "default": "640",
        "description": ""
      },
      {
        "name": "showTooltip",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "legendClickable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "smooth",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "area",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "item-click",
        "params": "hit: ChartHit",
        "description": ""
      }
    ],
    "slots": [],
    "methods": []
  },
  "pie-chart": {
    "name": "CgxPieChart",
    "file": "src/components/chart/PieChart.vue",
    "props": [
      {
        "name": "series",
        "type": "PieSeriesInput[]",
        "required": true,
        "default": "",
        "description": ""
      },
      {
        "name": "title",
        "type": "ChartOption['title']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "legend",
        "type": "ChartOption['legend']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "tooltip",
        "type": "ChartOption['tooltip']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "color",
        "type": "string[]",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "height",
        "type": "number | string",
        "required": false,
        "default": "300",
        "description": ""
      },
      {
        "name": "animation",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "animationDuration",
        "type": "number",
        "required": false,
        "default": "640",
        "description": ""
      },
      {
        "name": "showTooltip",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "legendClickable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "donut",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "innerRadius",
        "type": "string",
        "required": false,
        "default": "'58%'",
        "description": ""
      },
      {
        "name": "outerRadius",
        "type": "string",
        "required": false,
        "default": "'100%'",
        "description": ""
      },
      {
        "name": "roseType",
        "type": "'radius' | 'area' | false",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "showLabel",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "item-click",
        "params": "hit: ChartHit",
        "description": ""
      }
    ],
    "slots": [],
    "methods": []
  },
  "radar-chart": {
    "name": "CgxRadarChart",
    "file": "src/components/chart/RadarChart.vue",
    "props": [
      {
        "name": "indicator",
        "type": "ChartRadar['indicator']",
        "required": true,
        "default": "",
        "description": ""
      },
      {
        "name": "series",
        "type": "RadarSeriesInput[]",
        "required": true,
        "default": "",
        "description": ""
      },
      {
        "name": "title",
        "type": "ChartOption['title']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "legend",
        "type": "ChartOption['legend']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "tooltip",
        "type": "ChartOption['tooltip']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "color",
        "type": "string[]",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "height",
        "type": "number | string",
        "required": false,
        "default": "300",
        "description": ""
      },
      {
        "name": "animation",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "animationDuration",
        "type": "number",
        "required": false,
        "default": "640",
        "description": ""
      },
      {
        "name": "showTooltip",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "legendClickable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "shape",
        "type": "'polygon' | 'circle'",
        "required": false,
        "default": "'polygon'",
        "description": ""
      },
      {
        "name": "splitNumber",
        "type": "number",
        "required": false,
        "default": "4",
        "description": ""
      },
      {
        "name": "axisNameColor",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "area",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "item-click",
        "params": "hit: ChartHit",
        "description": ""
      }
    ],
    "slots": [],
    "methods": []
  },
  "rose-chart": {
    "name": "CgxRoseChart",
    "file": "src/components/chart/RoseChart.vue",
    "props": [
      {
        "name": "series",
        "type": "RoseSeriesInput[]",
        "required": true,
        "default": "",
        "description": ""
      },
      {
        "name": "title",
        "type": "ChartOption['title']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "legend",
        "type": "ChartOption['legend']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "tooltip",
        "type": "ChartOption['tooltip']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "color",
        "type": "string[]",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "height",
        "type": "number | string",
        "required": false,
        "default": "300",
        "description": ""
      },
      {
        "name": "animation",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "animationDuration",
        "type": "number",
        "required": false,
        "default": "640",
        "description": ""
      },
      {
        "name": "showTooltip",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "legendClickable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "roseType",
        "type": "'radius' | 'area'",
        "required": false,
        "default": "'radius'",
        "description": ""
      },
      {
        "name": "innerRadius",
        "type": "string",
        "required": false,
        "default": "'22%'",
        "description": ""
      },
      {
        "name": "outerRadius",
        "type": "string",
        "required": false,
        "default": "'100%'",
        "description": ""
      },
      {
        "name": "showLabel",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "item-click",
        "params": "hit: ChartHit",
        "description": ""
      }
    ],
    "slots": [],
    "methods": []
  },
  "scatter-chart": {
    "name": "CgxScatterChart",
    "file": "src/components/chart/ScatterChart.vue",
    "props": [
      {
        "name": "series",
        "type": "ScatterSeriesInput[]",
        "required": true,
        "default": "",
        "description": ""
      },
      {
        "name": "xAxis",
        "type": "ChartOption['xAxis']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "yAxis",
        "type": "ChartOption['yAxis']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "title",
        "type": "ChartOption['title']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "legend",
        "type": "ChartOption['legend']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "grid",
        "type": "ChartOption['grid']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "tooltip",
        "type": "ChartOption['tooltip']",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "color",
        "type": "string[]",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "height",
        "type": "number | string",
        "required": false,
        "default": "300",
        "description": ""
      },
      {
        "name": "animation",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "animationDuration",
        "type": "number",
        "required": false,
        "default": "640",
        "description": ""
      },
      {
        "name": "showTooltip",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "legendClickable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "symbolSize",
        "type": "number",
        "required": false,
        "default": "6",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "item-click",
        "params": "hit: ChartHit",
        "description": ""
      }
    ],
    "slots": [],
    "methods": []
  },
  "checkbox": {
    "name": "CgxCheckbox",
    "file": "src/components/checkbox/Checkbox.vue",
    "props": [
      {
        "name": "modelValue",
        "type": "boolean | Value",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "value",
        "type": "Value",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "label",
        "type": "string | number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "indeterminate",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "name",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "value: boolean | Value",
        "description": ""
      },
      {
        "name": "change",
        "params": "value: boolean | Value",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "checkbox-group": {
    "name": "CgxCheckboxGroup",
    "file": "src/components/checkbox/CheckboxGroup.vue",
    "props": [
      {
        "name": "modelValue",
        "type": "Value[]",
        "required": false,
        "default": "() => []",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "vertical",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "max",
        "type": "number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "min",
        "type": "number",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "value: Value[]",
        "description": ""
      },
      {
        "name": "change",
        "params": "value: Value[]",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "code-block": {
    "name": "CgxCodeBlock",
    "file": "src/components/code-block/CodeBlock.vue",
    "props": [
      {
        "name": "code",
        "type": "string",
        "required": false,
        "default": "''",
        "description": ""
      },
      {
        "name": "language",
        "type": "string",
        "required": false,
        "default": "'text'",
        "description": ""
      },
      {
        "name": "filename",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "showLineNumbers",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "copyable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "maxHeight",
        "type": "number | string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "wrap",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "highlightLines",
        "type": "number[]",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [],
    "slots": [],
    "methods": []
  },
  "collapse": {
    "name": "CgxCollapse",
    "file": "src/components/collapse/Collapse.vue",
    "props": [
      {
        "name": "modelValue",
        "type": "CollapseValue | CollapseValue[]",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "accordion",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "bordered",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "ghost",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "value: CollapseValue | CollapseValue[]",
        "description": ""
      },
      {
        "name": "change",
        "params": "value: CollapseValue | CollapseValue[]",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "collapse-item": {
    "name": "CgxCollapseItem",
    "file": "src/components/collapse/CollapseItem.vue",
    "props": [
      {
        "name": "name",
        "type": "CollapseValue",
        "required": true,
        "default": "",
        "description": ""
      },
      {
        "name": "title",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "iconPosition",
        "type": "'left' | 'right'",
        "required": false,
        "default": "'right'",
        "description": ""
      },
      {
        "name": "extra",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "title"
      },
      {
        "name": "extra"
      },
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "color-picker": {
    "name": "CgxColorPicker",
    "file": "src/components/color-picker/ColorPicker.vue",
    "props": [
      {
        "name": "modelValue",
        "type": "string",
        "required": false,
        "default": "''",
        "description": ""
      },
      {
        "name": "placeholder",
        "type": "string",
        "required": false,
        "default": "'选择颜色'",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "'md'",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "clearable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "presets",
        "type": "string[]",
        "required": false,
        "default": "() => [ '#8c4a3f', '#b23a2b', '#b1842f', '#55705a', '#55658c', '#6b8299', '#8e7bb5', '#c9a227', '#d19a6a', '#3a332c', ]",
        "description": ""
      },
      {
        "name": "showInput",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "showAlpha",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "showAlphaHint",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "eyedropper",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "status",
        "type": "'default' | 'error'",
        "required": false,
        "default": "'default'",
        "description": ""
      },
      {
        "name": "name",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "value: string",
        "description": ""
      },
      {
        "name": "change",
        "params": "value: string",
        "description": ""
      },
      {
        "name": "clear",
        "params": "",
        "description": ""
      }
    ],
    "slots": [],
    "methods": [
      "open",
      "close"
    ]
  },
  "command-palette": {
    "name": "CgxCommandPalette",
    "file": "src/components/command-palette/CommandPalette.vue",
    "props": [
      {
        "name": "modelValue",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "items",
        "type": "CommandItem[]",
        "required": true,
        "default": "",
        "description": ""
      },
      {
        "name": "placeholder",
        "type": "string",
        "required": false,
        "default": "'输入命令或搜索…'",
        "description": ""
      },
      {
        "name": "emptyText",
        "type": "string",
        "required": false,
        "default": "'没有匹配的命令'",
        "description": ""
      },
      {
        "name": "limit",
        "type": "number",
        "required": false,
        "default": "200",
        "description": ""
      },
      {
        "name": "listHeight",
        "type": "number",
        "required": false,
        "default": "320",
        "description": ""
      },
      {
        "name": "itemHeight",
        "type": "number",
        "required": false,
        "default": "46",
        "description": ""
      },
      {
        "name": "virtualThreshold",
        "type": "number",
        "required": false,
        "default": "30",
        "description": ""
      },
      {
        "name": "autofocus",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "value: boolean",
        "description": ""
      },
      {
        "name": "select",
        "params": "item: CommandItem",
        "description": ""
      },
      {
        "name": "search",
        "params": "keyword: string",
        "description": ""
      }
    ],
    "slots": [],
    "methods": []
  },
  "comment": {
    "name": "CgxComment",
    "file": "src/components/comment/Comment.vue",
    "props": [
      {
        "name": "author",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "avatar",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "content",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "datetime",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "depth",
        "type": "number",
        "required": false,
        "default": "0",
        "description": ""
      },
      {
        "name": "highlighted",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md'",
        "required": false,
        "default": "'md'",
        "description": ""
      },
      {
        "name": "avatarSize",
        "type": "number | string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "bordered",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "avatar"
      },
      {
        "name": "author"
      },
      {
        "name": "datetime"
      },
      {
        "name": "default"
      },
      {
        "name": "actions"
      }
    ],
    "methods": []
  },
  "config-provider": {
    "name": "CgxConfigProvider",
    "file": "src/components/config-provider/ConfigProvider.vue",
    "props": [
      {
        "name": "size",
        "type": "ComponentSize",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "locale",
        "type": "Partial<CgxLocale>",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "zIndex",
        "type": "number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "tag",
        "type": "string",
        "required": false,
        "default": "'div'",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "copy-text": {
    "name": "CgxCopyText",
    "file": "src/components/copy-text/CopyText.vue",
    "props": [
      {
        "name": "text",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "label",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "'md'",
        "description": ""
      },
      {
        "name": "type",
        "type": "'default' | 'primary'",
        "required": false,
        "default": "'default'",
        "description": ""
      },
      {
        "name": "showIcon",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "duration",
        "type": "number",
        "required": false,
        "default": "1800",
        "description": ""
      },
      {
        "name": "successText",
        "type": "string",
        "required": false,
        "default": "'已复制'",
        "description": ""
      },
      {
        "name": "errorText",
        "type": "string",
        "required": false,
        "default": "'复制失败'",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "copy",
        "params": "ok: boolean, text: string",
        "description": ""
      },
      {
        "name": "error",
        "params": "error: unknown",
        "description": ""
      }
    ],
    "slots": [],
    "methods": []
  },
  "count-to": {
    "name": "CgxCountTo",
    "file": "src/components/count-to/CountTo.vue",
    "props": [
      {
        "name": "value",
        "type": "number | string",
        "required": false,
        "default": "0",
        "description": ""
      },
      {
        "name": "from",
        "type": "number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "duration",
        "type": "number",
        "required": false,
        "default": "1200",
        "description": ""
      },
      {
        "name": "delay",
        "type": "number",
        "required": false,
        "default": "0",
        "description": ""
      },
      {
        "name": "effect",
        "type": "CountToEffect",
        "required": false,
        "default": "'roll'",
        "description": ""
      },
      {
        "name": "easing",
        "type": "CountToEasing",
        "required": false,
        "default": "'easeOutCubic'",
        "description": ""
      },
      {
        "name": "decimals",
        "type": "number",
        "required": false,
        "default": "0",
        "description": ""
      },
      {
        "name": "separator",
        "type": "string",
        "required": false,
        "default": "', '",
        "description": ""
      },
      {
        "name": "decimal",
        "type": "string",
        "required": false,
        "default": "'.'",
        "description": ""
      },
      {
        "name": "prefix",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "suffix",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "autoplay",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "step",
        "type": "number",
        "required": false,
        "default": "90",
        "description": ""
      },
      {
        "name": "fontSize",
        "type": "number | string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "color",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "mono",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "start",
        "params": "",
        "description": ""
      },
      {
        "name": "change",
        "params": "value: number",
        "description": ""
      },
      {
        "name": "finish",
        "params": "",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "prefix"
      },
      {
        "name": "suffix"
      }
    ],
    "methods": [
      "start",
      "pause",
      "reset",
      "finish"
    ]
  },
  "countdown": {
    "name": "CgxCountdown",
    "file": "src/components/countdown/Countdown.vue",
    "props": [
      {
        "name": "value",
        "type": "TimeValue",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "duration",
        "type": "number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "format",
        "type": "string",
        "required": false,
        "default": "'HH:mm:ss'",
        "description": ""
      },
      {
        "name": "autoStart",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "units",
        "type": "string[]",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "separator",
        "type": "string",
        "required": false,
        "default": "':'",
        "description": ""
      },
      {
        "name": "finishedText",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "variant",
        "type": "'default' | 'card' | 'simple'",
        "required": false,
        "default": "'default'",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "'md'",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "finish",
        "params": "",
        "description": ""
      },
      {
        "name": "change",
        "params": "remain: number",
        "description": ""
      }
    ],
    "slots": [],
    "methods": [
      "start",
      "pause",
      "reset",
      "restart",
      "remain"
    ]
  },
  "date-picker": {
    "name": "CgxDatePicker",
    "file": "src/components/date-picker/DatePicker.vue",
    "props": [
      {
        "name": "modelValue",
        "type": "Date | string | number | null",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "placeholder",
        "type": "string",
        "required": false,
        "default": "'选择日期'",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "'md'",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "clearable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "format",
        "type": "string",
        "required": false,
        "default": "'YYYY-MM-DD'",
        "description": ""
      },
      {
        "name": "minDate",
        "type": "Date | string | number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "maxDate",
        "type": "Date | string | number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "disabledDate",
        "type": "(date: Date) => boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "firstDayOfWeek",
        "type": "number",
        "required": false,
        "default": "1",
        "description": ""
      },
      {
        "name": "status",
        "type": "'default' | 'error'",
        "required": false,
        "default": "'default'",
        "description": ""
      },
      {
        "name": "name",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "editable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "date: Date | null",
        "description": ""
      },
      {
        "name": "change",
        "params": "date: Date | null",
        "description": ""
      },
      {
        "name": "clear",
        "params": "",
        "description": ""
      },
      {
        "name": "visible-change",
        "params": "visible: boolean",
        "description": ""
      }
    ],
    "slots": [],
    "methods": [
      "open",
      "close",
      "focus"
    ]
  },
  "date-range-picker": {
    "name": "CgxDateRangePicker",
    "file": "src/components/date-range-picker/DateRangePicker.vue",
    "props": [
      {
        "name": "modelValue",
        "type": "Array<Date | string | number | null> | null",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "placeholder",
        "type": "[string, string] | string",
        "required": false,
        "default": "() => ['开始日期', '结束日期']",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "'md'",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "clearable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "format",
        "type": "string",
        "required": false,
        "default": "'YYYY-MM-DD'",
        "description": ""
      },
      {
        "name": "minDate",
        "type": "Date | string | number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "maxDate",
        "type": "Date | string | number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "disabledDate",
        "type": "(date: Date) => boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "firstDayOfWeek",
        "type": "number",
        "required": false,
        "default": "1",
        "description": ""
      },
      {
        "name": "status",
        "type": "'default' | 'error'",
        "required": false,
        "default": "'default'",
        "description": ""
      },
      {
        "name": "name",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "closeOnComplete",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "value: [Date, Date] | null",
        "description": ""
      },
      {
        "name": "change",
        "params": "value: [Date, Date] | null",
        "description": ""
      },
      {
        "name": "clear",
        "params": "",
        "description": ""
      },
      {
        "name": "visible-change",
        "params": "visible: boolean",
        "description": ""
      }
    ],
    "slots": [],
    "methods": [
      "open",
      "close"
    ]
  },
  "descriptions": {
    "name": "CgxDescriptions",
    "file": "src/components/descriptions/Descriptions.vue",
    "props": [
      {
        "name": "title",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "column",
        "type": "number",
        "required": false,
        "default": "3",
        "description": ""
      },
      {
        "name": "bordered",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "direction",
        "type": "'horizontal' | 'vertical'",
        "required": false,
        "default": "'horizontal'",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "'md'",
        "description": ""
      },
      {
        "name": "labelWidth",
        "type": "number | string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "labelAlign",
        "type": "'left' | 'right'",
        "required": false,
        "default": "'left'",
        "description": ""
      },
      {
        "name": "columnMinWidth",
        "type": "number | string",
        "required": false,
        "default": "120",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "title"
      },
      {
        "name": "extra"
      },
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "descriptions-item": {
    "name": "CgxDescriptionsItem",
    "file": "src/components/descriptions/DescriptionsItem.vue",
    "props": [
      {
        "name": "label",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "span",
        "type": "number",
        "required": false,
        "default": "1",
        "description": ""
      },
      {
        "name": "labelWidth",
        "type": "number | string",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "label"
      },
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "digital-clock": {
    "name": "CgxDigitalClock",
    "file": "src/components/digital-clock/DigitalClock.vue",
    "props": [
      {
        "name": "variant",
        "type": "'card' | 'led' | 'plain'",
        "required": false,
        "default": "'card'",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "'md'",
        "description": ""
      },
      {
        "name": "showSecond",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "showDate",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "showWeek",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "hour12",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "flip",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "value",
        "type": "Date | number",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [],
    "slots": [],
    "methods": []
  },
  "divider": {
    "name": "CgxDivider",
    "file": "src/components/divider/Divider.vue",
    "props": [
      {
        "name": "direction",
        "type": "'horizontal' | 'vertical'",
        "required": false,
        "default": "'horizontal'",
        "description": ""
      },
      {
        "name": "dashed",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "contentPosition",
        "type": "'left' | 'center' | 'right'",
        "required": false,
        "default": "'center'",
        "description": ""
      },
      {
        "name": "variant",
        "type": "'solid' | 'dotted' | 'double'",
        "required": false,
        "default": "'solid'",
        "description": ""
      },
      {
        "name": "color",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "drawer": {
    "name": "CgxDrawer",
    "file": "src/components/drawer/Drawer.vue",
    "props": [
      {
        "name": "modelValue",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "title",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "placement",
        "type": "'left' | 'right' | 'top' | 'bottom'",
        "required": false,
        "default": "'right'",
        "description": ""
      },
      {
        "name": "size",
        "type": "number | string",
        "required": false,
        "default": "380",
        "description": ""
      },
      {
        "name": "closable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "maskClosable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "escClosable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "destroyOnClose",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "footer",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "padding",
        "type": "number | string",
        "required": false,
        "default": "20",
        "description": ""
      },
      {
        "name": "to",
        "type": "string",
        "required": false,
        "default": "'body'",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "value: boolean",
        "description": ""
      },
      {
        "name": "open",
        "params": "",
        "description": ""
      },
      {
        "name": "close",
        "params": "",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "header"
      },
      {
        "name": "default"
      },
      {
        "name": "footer"
      }
    ],
    "methods": []
  },
  "dropdown": {
    "name": "CgxDropdown",
    "file": "src/components/dropdown/Dropdown.vue",
    "props": [
      {
        "name": "items",
        "type": "DropdownItem[]",
        "required": false,
        "default": "() => []",
        "description": ""
      },
      {
        "name": "trigger",
        "type": "'click' | 'hover'",
        "required": false,
        "default": "'click'",
        "description": ""
      },
      {
        "name": "placement",
        "type": "Placement",
        "required": false,
        "default": "'bottom-end'",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "minWidth",
        "type": "number | string",
        "required": false,
        "default": "168",
        "description": ""
      },
      {
        "name": "closeOnSelect",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "to",
        "type": "string",
        "required": false,
        "default": "'body'",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "select",
        "params": "key: string, item: DropdownItem",
        "description": ""
      },
      {
        "name": "visible-change",
        "params": "visible: boolean",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "trigger"
      },
      {
        "name": "default"
      },
      {
        "name": "header"
      },
      {
        "name": "footer"
      }
    ],
    "methods": []
  },
  "ellipsis": {
    "name": "CgxEllipsis",
    "file": "src/components/ellipsis/Ellipsis.vue",
    "props": [
      {
        "name": "text",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "content",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "rows",
        "type": "number",
        "required": false,
        "default": "1",
        "description": ""
      },
      {
        "name": "expandable",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "expanded",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "expandText",
        "type": "string",
        "required": false,
        "default": "'展开'",
        "description": ""
      },
      {
        "name": "collapseText",
        "type": "string",
        "required": false,
        "default": "'收起'",
        "description": ""
      },
      {
        "name": "maxRows",
        "type": "number",
        "required": false,
        "default": "0",
        "description": ""
      },
      {
        "name": "tag",
        "type": "string",
        "required": false,
        "default": "'div'",
        "description": ""
      },
      {
        "name": "tooltip",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:expanded",
        "params": "value: boolean",
        "description": ""
      },
      {
        "name": "expand",
        "params": "",
        "description": ""
      },
      {
        "name": "collapse",
        "params": "",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "empty": {
    "name": "CgxEmpty",
    "file": "src/components/empty/Empty.vue",
    "props": [
      {
        "name": "description",
        "type": "string",
        "required": false,
        "default": "'这里空空的，像很多年前的那个下午'",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "'md'",
        "description": ""
      },
      {
        "name": "imageSize",
        "type": "number | string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "variant",
        "type": "'frame' | 'box' | 'simple'",
        "required": false,
        "default": "'frame'",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "image"
      },
      {
        "name": "description"
      },
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "flex": {
    "name": "CgxFlex",
    "file": "src/components/flex/Flex.vue",
    "props": [
      {
        "name": "direction",
        "type": "'horizontal' | 'vertical'",
        "required": false,
        "default": "'horizontal'",
        "description": ""
      },
      {
        "name": "vertical",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "wrap",
        "type": "boolean | 'wrap' | 'nowrap' | 'wrap-reverse'",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "justify",
        "type": "string",
        "required": false,
        "default": "'start'",
        "description": ""
      },
      {
        "name": "align",
        "type": "string",
        "required": false,
        "default": "'stretch'",
        "description": ""
      },
      {
        "name": "gap",
        "type": "'sm' | 'md' | 'lg' | number | [number, number]",
        "required": false,
        "default": "'md'",
        "description": ""
      },
      {
        "name": "flex",
        "type": "string | number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "tag",
        "type": "string",
        "required": false,
        "default": "'div'",
        "description": ""
      },
      {
        "name": "inline",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "block",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "flip-clock": {
    "name": "CgxFlipClock",
    "file": "src/components/flip-clock/FlipClock.vue",
    "props": [
      {
        "name": "variant",
        "type": "'classic' | 'light'",
        "required": false,
        "default": "'classic'",
        "description": ""
      },
      {
        "name": "size",
        "type": "number | string",
        "required": false,
        "default": "44",
        "description": ""
      },
      {
        "name": "showSecond",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "showDate",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "showWeek",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "hour12",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "flip",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "value",
        "type": "Date | number",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [],
    "slots": [],
    "methods": []
  },
  "float-button": {
    "name": "CgxFloatButton",
    "file": "src/components/float-button/FloatButton.vue",
    "props": [
      {
        "name": "icon",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "description",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "type",
        "type": "'default' | 'primary'",
        "required": false,
        "default": "'default'",
        "description": ""
      },
      {
        "name": "shape",
        "type": "'circle' | 'square'",
        "required": false,
        "default": "'circle'",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "'md'",
        "description": ""
      },
      {
        "name": "position",
        "type": "'right-bottom' | 'left-bottom' | 'right-top' | 'left-top'",
        "required": false,
        "default": "'right-bottom'",
        "description": ""
      },
      {
        "name": "offset",
        "type": "[number, number]",
        "required": false,
        "default": "() => [24, 24]",
        "description": ""
      },
      {
        "name": "backTop",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "backTopThreshold",
        "type": "number",
        "required": false,
        "default": "320",
        "description": ""
      },
      {
        "name": "fixed",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "horizontal",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "href",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "click",
        "params": "event: MouseEvent",
        "description": ""
      }
    ],
    "slots": [],
    "methods": []
  },
  "form": {
    "name": "CgxForm",
    "file": "src/components/form/Form.vue",
    "props": [
      {
        "name": "model",
        "type": "Record<string, unknown>",
        "required": true,
        "default": "",
        "description": ""
      },
      {
        "name": "rules",
        "type": "Record<string, FormRule | FormRule[]>",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "labelWidth",
        "type": "string | number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "labelPosition",
        "type": "'left' | 'right' | 'top'",
        "required": false,
        "default": "'right'",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "scrollToError",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "requiredAsterisk",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "submit",
        "params": "event: Event",
        "description": ""
      },
      {
        "name": "validate",
        "params": "prop: string | undefined, valid: boolean, message: string",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": [
      "validate",
      "validateField",
      "clearValidate",
      "resetFields"
    ]
  },
  "form-item": {
    "name": "CgxFormItem",
    "file": "src/components/form/FormItem.vue",
    "props": [
      {
        "name": "prop",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "label",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "rules",
        "type": "FormRule | FormRule[]",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "required",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "help",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "showMessage",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "labelWidth",
        "type": "string | number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "asterisk",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "label"
      },
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "col": {
    "name": "CgxCol",
    "file": "src/components/grid/Col.vue",
    "props": [
      {
        "name": "span",
        "type": "number",
        "required": false,
        "default": "24",
        "description": ""
      },
      {
        "name": "offset",
        "type": "number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "push",
        "type": "number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "pull",
        "type": "number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "xs",
        "type": "number | ColSize",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "sm",
        "type": "number | ColSize",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "md",
        "type": "number | ColSize",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "lg",
        "type": "number | ColSize",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "xl",
        "type": "number | ColSize",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "xxl",
        "type": "number | ColSize",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "tag",
        "type": "string",
        "required": false,
        "default": "'div'",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "row": {
    "name": "CgxRow",
    "file": "src/components/grid/Row.vue",
    "props": [
      {
        "name": "gutter",
        "type": "number | [number, number]",
        "required": false,
        "default": "0",
        "description": ""
      },
      {
        "name": "justify",
        "type": "'start' | 'center' | 'end' | 'space-between' | 'space-around' | 'space-evenly'",
        "required": false,
        "default": "'start'",
        "description": ""
      },
      {
        "name": "align",
        "type": "'top' | 'middle' | 'bottom' | 'stretch' | 'baseline'",
        "required": false,
        "default": "'top'",
        "description": ""
      },
      {
        "name": "wrap",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "tag",
        "type": "string",
        "required": false,
        "default": "'div'",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "highlight": {
    "name": "CgxHighlight",
    "file": "src/components/highlight/Highlight.vue",
    "props": [
      {
        "name": "text",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "keyword",
        "type": "string | string[]",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "caseSensitive",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "tag",
        "type": "string",
        "required": false,
        "default": "'mark'",
        "description": ""
      },
      {
        "name": "type",
        "type": "'default' | 'primary' | 'success' | 'warning' | 'danger'",
        "required": false,
        "default": "'default'",
        "description": ""
      }
    ],
    "events": [],
    "slots": [],
    "methods": []
  },
  "icon": {
    "name": "CgxIcon",
    "file": "src/components/icon/Icon.vue",
    "props": [
      {
        "name": "name",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "size",
        "type": "number | string",
        "required": false,
        "default": "16",
        "description": ""
      },
      {
        "name": "color",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "spin",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "strokeWidth",
        "type": "number | string",
        "required": false,
        "default": "1.6",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "image": {
    "name": "CgxImage",
    "file": "src/components/image/Image.vue",
    "props": [
      {
        "name": "src",
        "type": "string",
        "required": true,
        "default": "",
        "description": ""
      },
      {
        "name": "alt",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "width",
        "type": "number | string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "height",
        "type": "number | string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "fit",
        "type": "'cover' | 'contain' | 'fill' | 'none' | 'scale-down'",
        "required": false,
        "default": "'cover'",
        "description": ""
      },
      {
        "name": "radius",
        "type": "number | string",
        "required": false,
        "default": "8",
        "description": ""
      },
      {
        "name": "preview",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "previewList",
        "type": "string[]",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "lazy",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "fallbackText",
        "type": "string",
        "required": false,
        "default": "'图片走丢了'",
        "description": ""
      },
      {
        "name": "placeholder",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "load",
        "params": "event: Event",
        "description": ""
      },
      {
        "name": "error",
        "params": "event: Event",
        "description": ""
      },
      {
        "name": "click",
        "params": "event: MouseEvent",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "image-cropper": {
    "name": "CgxImageCropper",
    "file": "src/components/image-cropper/ImageCropper.vue",
    "props": [
      {
        "name": "src",
        "type": "string",
        "required": true,
        "default": "",
        "description": ""
      },
      {
        "name": "aspectRatio",
        "type": "number",
        "required": false,
        "default": "0",
        "description": ""
      },
      {
        "name": "shape",
        "type": "'rect' | 'circle'",
        "required": false,
        "default": "'rect'",
        "description": ""
      },
      {
        "name": "height",
        "type": "number | string",
        "required": false,
        "default": "320",
        "description": ""
      },
      {
        "name": "minZoom",
        "type": "number",
        "required": false,
        "default": "1",
        "description": ""
      },
      {
        "name": "maxZoom",
        "type": "number",
        "required": false,
        "default": "3",
        "description": ""
      },
      {
        "name": "outputWidth",
        "type": "number",
        "required": false,
        "default": "0",
        "description": ""
      },
      {
        "name": "outputType",
        "type": "'image/png' | 'image/jpeg' | 'image/webp'",
        "required": false,
        "default": "'image/png'",
        "description": ""
      },
      {
        "name": "outputQuality",
        "type": "number",
        "required": false,
        "default": "0.92",
        "description": ""
      },
      {
        "name": "showToolbar",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "grid",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "crossorigin",
        "type": "'' | 'anonymous' | 'use-credentials'",
        "required": false,
        "default": "'anonymous'",
        "description": ""
      },
      {
        "name": "alt",
        "type": "string",
        "required": false,
        "default": "'待裁剪图片'",
        "description": ""
      },
      {
        "name": "preview",
        "type": "boolean | number",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "wheelZoom",
        "type": "'auto' | 'always' | 'never'",
        "required": false,
        "default": "'auto'",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "change",
        "params": "dataURL: string, info: { width: number; height: number }",
        "description": ""
      },
      {
        "name": "ready",
        "params": "size: { width: number; height: number }",
        "description": ""
      },
      {
        "name": "error",
        "params": "error: unknown",
        "description": ""
      }
    ],
    "slots": [],
    "methods": [
      "crop",
      "reset",
      "zoomIn",
      "zoomOut",
      "setZoom"
    ]
  },
  "input": {
    "name": "CgxInput",
    "file": "src/components/input/Input.vue",
    "props": [
      {
        "name": "modelValue",
        "type": "string | number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "type",
        "type": "string",
        "required": false,
        "default": "'text'",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "placeholder",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "readonly",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "clearable",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "showPassword",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "maxlength",
        "type": "number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "showCount",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "formatCount",
        "type": "(count: number, maxlength?: number) => string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "autosize",
        "type": "boolean | { minRows?: number; maxRows?: number }",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "rows",
        "type": "number",
        "required": false,
        "default": "3",
        "description": ""
      },
      {
        "name": "status",
        "type": "'default' | 'error' | 'warning' | 'success'",
        "required": false,
        "default": "'default'",
        "description": ""
      },
      {
        "name": "round",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "autofocus",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "name",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "autocomplete",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "value: string",
        "description": ""
      },
      {
        "name": "input",
        "params": "value: string, event: Event",
        "description": ""
      },
      {
        "name": "change",
        "params": "value: string, event: Event",
        "description": ""
      },
      {
        "name": "focus",
        "params": "event: FocusEvent",
        "description": ""
      },
      {
        "name": "blur",
        "params": "event: FocusEvent",
        "description": ""
      },
      {
        "name": "clear",
        "params": "",
        "description": ""
      },
      {
        "name": "enter",
        "params": "event: KeyboardEvent",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "prefix"
      },
      {
        "name": "suffix"
      }
    ],
    "methods": [
      "focus",
      "blur",
      "resize",
      "inputRef",
      "textareaRef"
    ]
  },
  "input-number": {
    "name": "CgxInputNumber",
    "file": "src/components/input-number/InputNumber.vue",
    "props": [
      {
        "name": "modelValue",
        "type": "number | null",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "min",
        "type": "number",
        "required": false,
        "default": "-Infinity",
        "description": ""
      },
      {
        "name": "max",
        "type": "number",
        "required": false,
        "default": "Infinity",
        "description": ""
      },
      {
        "name": "step",
        "type": "number",
        "required": false,
        "default": "1",
        "description": ""
      },
      {
        "name": "precision",
        "type": "number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "readonly",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "placeholder",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "controls",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "controlsPosition",
        "type": "'both' | 'right'",
        "required": false,
        "default": "'both'",
        "description": ""
      },
      {
        "name": "pressStep",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "status",
        "type": "'default' | 'error'",
        "required": false,
        "default": "'default'",
        "description": ""
      },
      {
        "name": "align",
        "type": "'left' | 'center' | 'right'",
        "required": false,
        "default": "'center'",
        "description": ""
      },
      {
        "name": "name",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "prefix",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "suffix",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "value: number | null",
        "description": ""
      },
      {
        "name": "change",
        "params": "value: number | null, previous: number | null",
        "description": ""
      },
      {
        "name": "focus",
        "params": "event: FocusEvent",
        "description": ""
      },
      {
        "name": "blur",
        "params": "event: FocusEvent",
        "description": ""
      }
    ],
    "slots": [],
    "methods": []
  },
  "json-viewer": {
    "name": "CgxJsonViewer",
    "file": "src/components/json-viewer/JsonViewer.vue",
    "props": [
      {
        "name": "data",
        "type": "unknown",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "json",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "rootName",
        "type": "string",
        "required": false,
        "default": "'root'",
        "description": ""
      },
      {
        "name": "deep",
        "type": "number",
        "required": false,
        "default": "2",
        "description": ""
      },
      {
        "name": "indent",
        "type": "number",
        "required": false,
        "default": "16",
        "description": ""
      },
      {
        "name": "showToolbar",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "copyable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "bordered",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "theme",
        "type": "'light' | 'dark'",
        "required": false,
        "default": "'light'",
        "description": ""
      },
      {
        "name": "maxHeight",
        "type": "number | string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "highlight",
        "type": "string",
        "required": false,
        "default": "''",
        "description": ""
      },
      {
        "name": "sortKeys",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "compact",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "virtualThreshold",
        "type": "number",
        "required": false,
        "default": "300",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "copy",
        "params": "path: string, value: unknown",
        "description": ""
      },
      {
        "name": "error",
        "params": "error: unknown",
        "description": ""
      },
      {
        "name": "node-click",
        "params": "row: JsonRow",
        "description": ""
      }
    ],
    "slots": [],
    "methods": [
      "expandAll",
      "collapseAll",
      "setExpanded",
      "toggle",
      "rows",
      "parsed"
    ]
  },
  "kbd": {
    "name": "CgxKbd",
    "file": "src/components/kbd/Kbd.vue",
    "props": [
      {
        "name": "keys",
        "type": "string[]",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "separator",
        "type": "string",
        "required": false,
        "default": "' + '",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "'md'",
        "description": ""
      },
      {
        "name": "wide",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "content": {
    "name": "CgxContent",
    "file": "src/components/layout/Content.vue",
    "props": [
      {
        "name": "padding",
        "type": "number | string",
        "required": false,
        "default": "24",
        "description": ""
      },
      {
        "name": "maxWidth",
        "type": "number | string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "card",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "tag",
        "type": "string",
        "required": false,
        "default": "'main'",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "footer": {
    "name": "CgxFooter",
    "file": "src/components/layout/Footer.vue",
    "props": [
      {
        "name": "height",
        "type": "number | string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "padding",
        "type": "number | string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "bordered",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "tag",
        "type": "string",
        "required": false,
        "default": "'footer'",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "header": {
    "name": "CgxHeader",
    "file": "src/components/layout/Header.vue",
    "props": [
      {
        "name": "height",
        "type": "number | string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "maxWidth",
        "type": "number | string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "bordered",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "sticky",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "tag",
        "type": "string",
        "required": false,
        "default": "'header'",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "layout": {
    "name": "CgxLayout",
    "file": "src/components/layout/Layout.vue",
    "props": [
      {
        "name": "hasSider",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "tag",
        "type": "string",
        "required": false,
        "default": "'section'",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "sider": {
    "name": "CgxSider",
    "file": "src/components/layout/Sider.vue",
    "props": [
      {
        "name": "width",
        "type": "number | string",
        "required": false,
        "default": "220",
        "description": ""
      },
      {
        "name": "collapsedWidth",
        "type": "number | string",
        "required": false,
        "default": "64",
        "description": ""
      },
      {
        "name": "collapsed",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "collapsible",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "triggerPosition",
        "type": "'bottom' | 'none'",
        "required": false,
        "default": "'bottom'",
        "description": ""
      },
      {
        "name": "theme",
        "type": "'light' | 'dark' | 'transparent'",
        "required": false,
        "default": "'light'",
        "description": ""
      },
      {
        "name": "fixed",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "breakpoint",
        "type": "number",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:collapsed",
        "params": "value: boolean",
        "description": ""
      },
      {
        "name": "collapse",
        "params": "value: boolean",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "list": {
    "name": "CgxList",
    "file": "src/components/list/List.vue",
    "props": [
      {
        "name": "data",
        "type": "Row[]",
        "required": false,
        "default": "() => []",
        "description": ""
      },
      {
        "name": "rowKey",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "bordered",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "split",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "loading",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "'md'",
        "description": ""
      },
      {
        "name": "emptyText",
        "type": "string",
        "required": false,
        "default": "'这里什么都没有'",
        "description": ""
      },
      {
        "name": "grid",
        "type": "number | { xs?: number; sm?: number; md?: number; lg?: number }",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "striped",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "clickable",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "item-click",
        "params": "item: Row, index: number, event: MouseEvent",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "header"
      },
      {
        "name": "item"
      },
      {
        "name": "empty"
      },
      {
        "name": "footer"
      }
    ],
    "methods": []
  },
  "marquee": {
    "name": "CgxMarquee",
    "file": "src/components/marquee/Marquee.vue",
    "props": [
      {
        "name": "text",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "items",
        "type": "string[]",
        "required": false,
        "default": "() => []",
        "description": ""
      },
      {
        "name": "direction",
        "type": "'left' | 'up'",
        "required": false,
        "default": "'left'",
        "description": ""
      },
      {
        "name": "duration",
        "type": "number",
        "required": false,
        "default": "16",
        "description": ""
      },
      {
        "name": "pauseOnHover",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "closable",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "bordered",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "icon",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md'",
        "required": false,
        "default": "'md'",
        "description": ""
      },
      {
        "name": "height",
        "type": "number | string",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "close",
        "params": "",
        "description": ""
      },
      {
        "name": "item-click",
        "params": "item: string, index: number",
        "description": ""
      }
    ],
    "slots": [],
    "methods": []
  },
  "mentions": {
    "name": "CgxMentions",
    "file": "src/components/mentions/Mentions.vue",
    "props": [
      {
        "name": "modelValue",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "options",
        "type": "MentionOption[]",
        "required": false,
        "default": "() => []",
        "description": ""
      },
      {
        "name": "prefix",
        "type": "string",
        "required": false,
        "default": "'@'",
        "description": ""
      },
      {
        "name": "placeholder",
        "type": "string",
        "required": false,
        "default": "'输入 @ 提及某人'",
        "description": ""
      },
      {
        "name": "rows",
        "type": "number",
        "required": false,
        "default": "3",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "readonly",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "maxlength",
        "type": "number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "limit",
        "type": "number",
        "required": false,
        "default": "8",
        "description": ""
      },
      {
        "name": "fetch",
        "type": "(keyword: string) => Promise<MentionOption[]>",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "debounce",
        "type": "number",
        "required": false,
        "default": "240",
        "description": ""
      },
      {
        "name": "emptyText",
        "type": "string",
        "required": false,
        "default": "'没有找到相关的人'",
        "description": ""
      },
      {
        "name": "status",
        "type": "'default' | 'error'",
        "required": false,
        "default": "'default'",
        "description": ""
      },
      {
        "name": "name",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "autosize",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "value: string",
        "description": ""
      },
      {
        "name": "input",
        "params": "value: string",
        "description": ""
      },
      {
        "name": "select",
        "params": "option: MentionOption",
        "description": ""
      },
      {
        "name": "search",
        "params": "keyword: string, prefix: string",
        "description": ""
      },
      {
        "name": "focus",
        "params": "event: FocusEvent",
        "description": ""
      },
      {
        "name": "blur",
        "params": "event: FocusEvent",
        "description": ""
      }
    ],
    "slots": [],
    "methods": [
      "focus",
      "blur"
    ]
  },
  "menu": {
    "name": "CgxMenu",
    "file": "src/components/menu/Menu.vue",
    "props": [
      {
        "name": "modelValue",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "defaultActive",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "mode",
        "type": "MenuMode",
        "required": false,
        "default": "'vertical'",
        "description": ""
      },
      {
        "name": "openKeys",
        "type": "string[]",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "defaultOpenKeys",
        "type": "string[]",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "collapsed",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "accordion",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "indicator",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "ghost",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "'md'",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "key: string",
        "description": ""
      },
      {
        "name": "update:openKeys",
        "params": "keys: string[]",
        "description": ""
      },
      {
        "name": "select",
        "params": "key: string",
        "description": ""
      },
      {
        "name": "open-change",
        "params": "keys: string[]",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "menu-item": {
    "name": "CgxMenuItem",
    "file": "src/components/menu/MenuItem.vue",
    "props": [
      {
        "name": "name",
        "type": "string",
        "required": true,
        "default": "",
        "description": ""
      },
      {
        "name": "icon",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "badge",
        "type": "number | string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "href",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "click",
        "params": "key: string",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "sub-menu": {
    "name": "CgxSubMenu",
    "file": "src/components/menu/SubMenu.vue",
    "props": [
      {
        "name": "name",
        "type": "string",
        "required": true,
        "default": "",
        "description": ""
      },
      {
        "name": "title",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "icon",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "placement",
        "type": "'right' | 'bottom'",
        "required": false,
        "default": "'right'",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "title"
      },
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "message-container": {
    "name": "CgxMessageContainer",
    "file": "src/components/message/MessageContainer.vue",
    "props": [
      {
        "name": "items",
        "type": "MessageItem[]",
        "required": true,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "close",
        "params": "id: number",
        "description": ""
      },
      {
        "name": "pause",
        "params": "",
        "description": ""
      },
      {
        "name": "resume",
        "params": "",
        "description": ""
      }
    ],
    "slots": [],
    "methods": []
  },
  "modal": {
    "name": "CgxModal",
    "file": "src/components/modal/Modal.vue",
    "props": [
      {
        "name": "modelValue",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "title",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "subtitle",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "width",
        "type": "number | string",
        "required": false,
        "default": "480",
        "description": ""
      },
      {
        "name": "footer",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "confirmText",
        "type": "string",
        "required": false,
        "default": "'确定'",
        "description": ""
      },
      {
        "name": "cancelText",
        "type": "string",
        "required": false,
        "default": "'取消'",
        "description": ""
      },
      {
        "name": "confirmLoading",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "closable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "maskClosable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "escClosable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "centered",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "destroyOnClose",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "fullscreen",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "padding",
        "type": "number | string",
        "required": false,
        "default": "20",
        "description": ""
      },
      {
        "name": "showCloseIcon",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "to",
        "type": "string",
        "required": false,
        "default": "'body'",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "value: boolean",
        "description": ""
      },
      {
        "name": "open",
        "params": "",
        "description": ""
      },
      {
        "name": "close",
        "params": "",
        "description": ""
      },
      {
        "name": "confirm",
        "params": "",
        "description": ""
      },
      {
        "name": "cancel",
        "params": "",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "header"
      },
      {
        "name": "default"
      },
      {
        "name": "footer"
      }
    ],
    "methods": []
  },
  "notification-container": {
    "name": "CgxNotificationContainer",
    "file": "src/components/notification/NotificationContainer.vue",
    "props": [
      {
        "name": "items",
        "type": "NotificationItem[]",
        "required": true,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "close",
        "params": "id: number",
        "description": ""
      },
      {
        "name": "click",
        "params": "id: number",
        "description": ""
      },
      {
        "name": "pause",
        "params": "",
        "description": ""
      },
      {
        "name": "resume",
        "params": "",
        "description": ""
      }
    ],
    "slots": [],
    "methods": []
  },
  "page-header": {
    "name": "CgxPageHeader",
    "file": "src/components/page-header/PageHeader.vue",
    "props": [
      {
        "name": "title",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "subtitle",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "back",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "bordered",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "ghost",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "icon",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "back",
        "params": "event: MouseEvent",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "title"
      },
      {
        "name": "subtitle"
      },
      {
        "name": "extra"
      },
      {
        "name": "breadcrumb"
      },
      {
        "name": "tabs"
      },
      {
        "name": "content"
      }
    ],
    "methods": []
  },
  "pagination": {
    "name": "CgxPagination",
    "file": "src/components/pagination/Pagination.vue",
    "props": [
      {
        "name": "total",
        "type": "number",
        "required": true,
        "default": "",
        "description": ""
      },
      {
        "name": "modelValue",
        "type": "number",
        "required": false,
        "default": "1",
        "description": ""
      },
      {
        "name": "pageSize",
        "type": "number",
        "required": false,
        "default": "10",
        "description": ""
      },
      {
        "name": "pageSizeOptions",
        "type": "number[]",
        "required": false,
        "default": "() => [10, 20, 50, 100]",
        "description": ""
      },
      {
        "name": "pagerCount",
        "type": "number",
        "required": false,
        "default": "7",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "simple",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "showTotal",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "showSizeChanger",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "showJumper",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "prevText",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "nextText",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "page: number",
        "description": ""
      },
      {
        "name": "update:pageSize",
        "params": "size: number",
        "description": ""
      },
      {
        "name": "change",
        "params": "page: number, pageSize: number",
        "description": ""
      }
    ],
    "slots": [],
    "methods": []
  },
  "pin-input": {
    "name": "CgxPinInput",
    "file": "src/components/pin-input/PinInput.vue",
    "props": [
      {
        "name": "modelValue",
        "type": "string",
        "required": false,
        "default": "''",
        "description": ""
      },
      {
        "name": "length",
        "type": "number",
        "required": false,
        "default": "4",
        "description": ""
      },
      {
        "name": "type",
        "type": "'text' | 'number'",
        "required": false,
        "default": "'text'",
        "description": ""
      },
      {
        "name": "mask",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "'md'",
        "description": ""
      },
      {
        "name": "status",
        "type": "'default' | 'error' | 'warning' | 'success'",
        "required": false,
        "default": "'default'",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "readonly",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "autofocus",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "otp",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "groupSize",
        "type": "number",
        "required": false,
        "default": "0",
        "description": ""
      },
      {
        "name": "separator",
        "type": "string",
        "required": false,
        "default": "'-'",
        "description": ""
      },
      {
        "name": "autoBlur",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "label",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "value: string",
        "description": ""
      },
      {
        "name": "change",
        "params": "value: string",
        "description": ""
      },
      {
        "name": "complete",
        "params": "value: string",
        "description": ""
      },
      {
        "name": "focus",
        "params": "event: FocusEvent",
        "description": ""
      },
      {
        "name": "blur",
        "params": "event: FocusEvent",
        "description": ""
      }
    ],
    "slots": [],
    "methods": [
      "focus",
      "clear",
      "value"
    ]
  },
  "popconfirm": {
    "name": "CgxPopconfirm",
    "file": "src/components/popconfirm/Popconfirm.vue",
    "props": [
      {
        "name": "title",
        "type": "string",
        "required": false,
        "default": "'确定要执行这个操作吗？'",
        "description": ""
      },
      {
        "name": "description",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "confirmText",
        "type": "string",
        "required": false,
        "default": "'确定'",
        "description": ""
      },
      {
        "name": "cancelText",
        "type": "string",
        "required": false,
        "default": "'取消'",
        "description": ""
      },
      {
        "name": "placement",
        "type": "Placement",
        "required": false,
        "default": "'top'",
        "description": ""
      },
      {
        "name": "type",
        "type": "'primary' | 'danger' | 'warning'",
        "required": false,
        "default": "'primary'",
        "description": ""
      },
      {
        "name": "icon",
        "type": "string",
        "required": false,
        "default": "'warning'",
        "description": ""
      },
      {
        "name": "loading",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "closeOnOutside",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "width",
        "type": "number",
        "required": false,
        "default": "240",
        "description": ""
      },
      {
        "name": "offset",
        "type": "number",
        "required": false,
        "default": "10",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "confirm",
        "params": "",
        "description": ""
      },
      {
        "name": "cancel",
        "params": "",
        "description": ""
      },
      {
        "name": "update:modelValue",
        "params": "value: boolean",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "reference"
      },
      {
        "name": "default"
      },
      {
        "name": "description"
      }
    ],
    "methods": [
      "show",
      "hide",
      "toggle"
    ]
  },
  "popover": {
    "name": "CgxPopover",
    "file": "src/components/popover/Popover.vue",
    "props": [
      {
        "name": "modelValue",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "title",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "content",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "placement",
        "type": "Placement",
        "required": false,
        "default": "'bottom'",
        "description": ""
      },
      {
        "name": "trigger",
        "type": "'hover' | 'click' | 'focus' | 'manual'",
        "required": false,
        "default": "'click'",
        "description": ""
      },
      {
        "name": "width",
        "type": "number | string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "offset",
        "type": "number",
        "required": false,
        "default": "10",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "arrow",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "closeOnOutside",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "dark",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "to",
        "type": "string",
        "required": false,
        "default": "'body'",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "value: boolean",
        "description": ""
      },
      {
        "name": "show",
        "params": "",
        "description": ""
      },
      {
        "name": "hide",
        "params": "",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "reference"
      },
      {
        "name": "default"
      },
      {
        "name": "title"
      },
      {
        "name": "content"
      },
      {
        "name": "footer"
      }
    ],
    "methods": [
      "show",
      "hide",
      "toggle"
    ]
  },
  "progress": {
    "name": "CgxProgress",
    "file": "src/components/progress/Progress.vue",
    "props": [
      {
        "name": "percentage",
        "type": "number",
        "required": false,
        "default": "0",
        "description": ""
      },
      {
        "name": "type",
        "type": "'line' | 'circle'",
        "required": false,
        "default": "'line'",
        "description": ""
      },
      {
        "name": "status",
        "type": "'normal' | 'success' | 'warning' | 'error' | 'danger' | 'info'",
        "required": false,
        "default": "'normal'",
        "description": ""
      },
      {
        "name": "strokeWidth",
        "type": "number",
        "required": false,
        "default": "8",
        "description": ""
      },
      {
        "name": "variant",
        "type": "'solid' | 'dashed' | 'gradient'",
        "required": false,
        "default": "'solid'",
        "description": ""
      },
      {
        "name": "showText",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "text",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "indeterminate",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "size",
        "type": "number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "gap",
        "type": "number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "color",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "striped",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "animated",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "text"
      }
    ],
    "methods": []
  },
  "qrcode": {
    "name": "CgxQRCode",
    "file": "src/components/qrcode/QRCode.vue",
    "props": [
      {
        "name": "value",
        "type": "string",
        "required": false,
        "default": "''",
        "description": ""
      },
      {
        "name": "size",
        "type": "number | string",
        "required": false,
        "default": "160",
        "description": ""
      },
      {
        "name": "level",
        "type": "QRLevel",
        "required": false,
        "default": "'M'",
        "description": ""
      },
      {
        "name": "version",
        "type": "number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "margin",
        "type": "number",
        "required": false,
        "default": "2",
        "description": ""
      },
      {
        "name": "color",
        "type": "string",
        "required": false,
        "default": "'#000000'",
        "description": ""
      },
      {
        "name": "bgColor",
        "type": "string",
        "required": false,
        "default": "'#ffffff'",
        "description": ""
      },
      {
        "name": "icon",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "iconSize",
        "type": "number",
        "required": false,
        "default": "0.22",
        "description": ""
      },
      {
        "name": "bordered",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "status",
        "type": "'active' | 'loading' | 'expired'",
        "required": false,
        "default": "'active'",
        "description": ""
      },
      {
        "name": "loadingText",
        "type": "string",
        "required": false,
        "default": "'生成中…'",
        "description": ""
      },
      {
        "name": "expiredText",
        "type": "string",
        "required": false,
        "default": "'二维码已失效'",
        "description": ""
      },
      {
        "name": "label",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "refresh",
        "params": "",
        "description": ""
      },
      {
        "name": "error",
        "params": "error: Error",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": [
      "toDataURL",
      "download",
      "svgRef"
    ]
  },
  "radio": {
    "name": "CgxRadio",
    "file": "src/components/radio/Radio.vue",
    "props": [
      {
        "name": "modelValue",
        "type": "Value",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "value",
        "type": "Value",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "label",
        "type": "string | number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "button",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "name",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "value: Value",
        "description": ""
      },
      {
        "name": "change",
        "params": "value: Value",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "radio-group": {
    "name": "CgxRadioGroup",
    "file": "src/components/radio/RadioGroup.vue",
    "props": [
      {
        "name": "modelValue",
        "type": "Value",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "vertical",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "button",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "name",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "value: Value",
        "description": ""
      },
      {
        "name": "change",
        "params": "value: Value",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "rate": {
    "name": "CgxRate",
    "file": "src/components/rate/Rate.vue",
    "props": [
      {
        "name": "modelValue",
        "type": "number",
        "required": false,
        "default": "0",
        "description": ""
      },
      {
        "name": "count",
        "type": "number",
        "required": false,
        "default": "5",
        "description": ""
      },
      {
        "name": "allowHalf",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "readonly",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "clearable",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "size",
        "type": "number | 'sm' | 'md' | 'lg'",
        "required": false,
        "default": "'md'",
        "description": ""
      },
      {
        "name": "showText",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "texts",
        "type": "string[]",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "colors",
        "type": "string[]",
        "required": false,
        "default": "() => ['#c9a227', '#d19a6a', '#b23a2b']",
        "description": ""
      },
      {
        "name": "voidColor",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "icon",
        "type": "string",
        "required": false,
        "default": "'star'",
        "description": ""
      },
      {
        "name": "voidIcon",
        "type": "string",
        "required": false,
        "default": "'star'",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "value: number",
        "description": ""
      },
      {
        "name": "change",
        "params": "value: number",
        "description": ""
      }
    ],
    "slots": [],
    "methods": []
  },
  "result": {
    "name": "CgxResult",
    "file": "src/components/result/Result.vue",
    "props": [
      {
        "name": "status",
        "type": "'success' | 'error' | 'warning' | 'info' | '404' | '403' | '500'",
        "required": false,
        "default": "'info'",
        "description": ""
      },
      {
        "name": "title",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "subtitle",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "compact",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "icon"
      },
      {
        "name": "title"
      },
      {
        "name": "subtitle"
      },
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "rich-text-editor": {
    "name": "CgxRichTextEditor",
    "file": "src/components/rich-text-editor/RichTextEditor.vue",
    "props": [
      {
        "name": "modelValue",
        "type": "string",
        "required": false,
        "default": "''",
        "description": ""
      },
      {
        "name": "placeholder",
        "type": "string",
        "required": false,
        "default": "''",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "readonly",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "minHeight",
        "type": "number | string",
        "required": false,
        "default": "160",
        "description": ""
      },
      {
        "name": "maxHeight",
        "type": "number | string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "toolbar",
        "type": "RichTextTool[] | false",
        "required": false,
        "default": "() => DEFAULT_TOOLS",
        "description": ""
      },
      {
        "name": "showCount",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "maxlength",
        "type": "number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "pasteAsPlainText",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "status",
        "type": "'default' | 'error'",
        "required": false,
        "default": "'default'",
        "description": ""
      },
      {
        "name": "upload",
        "type": "(file: File, kind: RichTextMediaKind) => Promise<string> | string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "imageAccept",
        "type": "string",
        "required": false,
        "default": "'image/*'",
        "description": ""
      },
      {
        "name": "videoAccept",
        "type": "string",
        "required": false,
        "default": "'video/*'",
        "description": ""
      },
      {
        "name": "audioAccept",
        "type": "string",
        "required": false,
        "default": "'audio/*'",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "value: string",
        "description": ""
      },
      {
        "name": "change",
        "params": "value: string",
        "description": ""
      },
      {
        "name": "focus",
        "params": "event: FocusEvent",
        "description": ""
      },
      {
        "name": "blur",
        "params": "event: FocusEvent",
        "description": ""
      },
      {
        "name": "limit",
        "params": "max: number",
        "description": ""
      },
      {
        "name": "upload-error",
        "params": "payload: { file: File; kind: RichTextMediaKind; error: unknown }",
        "description": ""
      }
    ],
    "slots": [],
    "methods": [
      "focus",
      "blur",
      "clear",
      "getHTML",
      "getText",
      "setHtml",
      "exec",
      "getEditor",
      "insertHtml",
      "insertImage",
      "insertMedia",
      "insertTable",
      "insertCodeBlock",
      "pickMedia",
      "undo",
      "redo",
      "setColor",
      "setLineHeight"
    ]
  },
  "ring-clock": {
    "name": "CgxRingClock",
    "file": "src/components/ring-clock/RingClock.vue",
    "props": [
      {
        "name": "size",
        "type": "number | string",
        "required": false,
        "default": "180",
        "description": ""
      },
      {
        "name": "showSecond",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "showDate",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "smooth",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "strokeWidth",
        "type": "number",
        "required": false,
        "default": "2.6",
        "description": ""
      },
      {
        "name": "value",
        "type": "Date | number",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [],
    "slots": [],
    "methods": []
  },
  "scroll-view": {
    "name": "CgxScrollView",
    "file": "src/components/scroll-view/ScrollView.vue",
    "props": [
      {
        "name": "height",
        "type": "number | string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "maxHeight",
        "type": "number | string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "direction",
        "type": "ScrollViewDirection",
        "required": false,
        "default": "'vertical'",
        "description": ""
      },
      {
        "name": "scrollbar",
        "type": "ScrollViewScrollbarMode",
        "required": false,
        "default": "'hover'",
        "description": ""
      },
      {
        "name": "scrollbarSize",
        "type": "number",
        "required": false,
        "default": "10",
        "description": ""
      },
      {
        "name": "fade",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "fadeSize",
        "type": "number",
        "required": false,
        "default": "24",
        "description": ""
      },
      {
        "name": "smooth",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "reachOffset",
        "type": "number",
        "required": false,
        "default": "4",
        "description": ""
      },
      {
        "name": "drag",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "dragThreshold",
        "type": "number",
        "required": false,
        "default": "3",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "scroll",
        "params": "state: ScrollViewState",
        "description": ""
      },
      {
        "name": "reach-top",
        "params": "",
        "description": ""
      },
      {
        "name": "reach-bottom",
        "params": "",
        "description": ""
      },
      {
        "name": "reach-left",
        "params": "",
        "description": ""
      },
      {
        "name": "reach-right",
        "params": "",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": [
      "scrollTo",
      "scrollToTop",
      "scrollToBottom",
      "scrollToLeft",
      "scrollToRight",
      "scrollIntoView",
      "update",
      "getView",
      "getState"
    ]
  },
  "scrollbar": {
    "name": "CgxScrollbar",
    "file": "src/components/scrollbar/Scrollbar.vue",
    "props": [
      {
        "name": "height",
        "type": "number | string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "maxHeight",
        "type": "number | string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "size",
        "type": "number",
        "required": false,
        "default": "10",
        "description": ""
      },
      {
        "name": "always",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "minThumb",
        "type": "number",
        "required": false,
        "default": "24",
        "description": ""
      },
      {
        "name": "idleHide",
        "type": "number",
        "required": false,
        "default": "900",
        "description": ""
      },
      {
        "name": "drag",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "dragThreshold",
        "type": "number",
        "required": false,
        "default": "3",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "scroll",
        "params": "event: Event",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": [
      "scrollTo",
      "viewRef",
      "update"
    ]
  },
  "segmented": {
    "name": "CgxSegmented",
    "file": "src/components/segmented/Segmented.vue",
    "props": [
      {
        "name": "modelValue",
        "type": "SegmentedValue",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "options",
        "type": "Array<SegmentedOption | SegmentedValue>",
        "required": false,
        "default": "() => []",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "'md'",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "block",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "round",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "value: SegmentedValue",
        "description": ""
      },
      {
        "name": "change",
        "params": "value: SegmentedValue",
        "description": ""
      }
    ],
    "slots": [],
    "methods": []
  },
  "select": {
    "name": "CgxSelect",
    "file": "src/components/select/Select.vue",
    "props": [
      {
        "name": "modelValue",
        "type": "SelectValue | SelectValue[] | null",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "options",
        "type": "SelectOption[]",
        "required": false,
        "default": "() => []",
        "description": ""
      },
      {
        "name": "multiple",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "clearable",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "filterable",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "placeholder",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "maxTagCount",
        "type": "number",
        "required": false,
        "default": "3",
        "description": ""
      },
      {
        "name": "dropdownHeight",
        "type": "number",
        "required": false,
        "default": "264",
        "description": ""
      },
      {
        "name": "virtualThreshold",
        "type": "number",
        "required": false,
        "default": "40",
        "description": ""
      },
      {
        "name": "itemHeight",
        "type": "number",
        "required": false,
        "default": "34",
        "description": ""
      },
      {
        "name": "remote",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "loading",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "emptyText",
        "type": "string",
        "required": false,
        "default": "'没有可选项'",
        "description": ""
      },
      {
        "name": "status",
        "type": "'default' | 'error'",
        "required": false,
        "default": "'default'",
        "description": ""
      },
      {
        "name": "name",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "dropdownMinWidth",
        "type": "number",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "value: SelectValue | SelectValue[] | null",
        "description": ""
      },
      {
        "name": "change",
        "params": "value: SelectValue | SelectValue[] | null, option: SelectOption | null",
        "description": ""
      },
      {
        "name": "search",
        "params": "keyword: string",
        "description": ""
      },
      {
        "name": "clear",
        "params": "",
        "description": ""
      },
      {
        "name": "visible-change",
        "params": "visible: boolean",
        "description": ""
      }
    ],
    "slots": [],
    "methods": []
  },
  "signature": {
    "name": "CgxSignature",
    "file": "src/components/signature/Signature.vue",
    "props": [
      {
        "name": "modelValue",
        "type": "string",
        "required": false,
        "default": "''",
        "description": ""
      },
      {
        "name": "width",
        "type": "number",
        "required": false,
        "default": "480",
        "description": ""
      },
      {
        "name": "height",
        "type": "number",
        "required": false,
        "default": "200",
        "description": ""
      },
      {
        "name": "color",
        "type": "string",
        "required": false,
        "default": "'#1f1b16'",
        "description": ""
      },
      {
        "name": "lineWidth",
        "type": "number",
        "required": false,
        "default": "2.4",
        "description": ""
      },
      {
        "name": "bgColor",
        "type": "string",
        "required": false,
        "default": "''",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "trim",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "exportType",
        "type": "'image/png' | 'image/jpeg' | 'image/webp'",
        "required": false,
        "default": "'image/png'",
        "description": ""
      },
      {
        "name": "exportQuality",
        "type": "number",
        "required": false,
        "default": "0.92",
        "description": ""
      },
      {
        "name": "maxHistory",
        "type": "number",
        "required": false,
        "default": "30",
        "description": ""
      },
      {
        "name": "placeholder",
        "type": "string",
        "required": false,
        "default": "'在此签名'",
        "description": ""
      },
      {
        "name": "showToolbar",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "smooth",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "value: string",
        "description": ""
      },
      {
        "name": "change",
        "params": "value: string, empty: boolean",
        "description": ""
      },
      {
        "name": "start",
        "params": "",
        "description": ""
      },
      {
        "name": "end",
        "params": "value: string",
        "description": ""
      },
      {
        "name": "clear",
        "params": "",
        "description": ""
      },
      {
        "name": "undo",
        "params": "",
        "description": ""
      }
    ],
    "slots": [],
    "methods": [
      "clear",
      "undo",
      "toDataURL",
      "isEmpty",
      "redraw"
    ]
  },
  "skeleton": {
    "name": "CgxSkeleton",
    "file": "src/components/skeleton/Skeleton.vue",
    "props": [
      {
        "name": "loading",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "rows",
        "type": "number",
        "required": false,
        "default": "3",
        "description": ""
      },
      {
        "name": "avatar",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "avatarSize",
        "type": "number | string",
        "required": false,
        "default": "44",
        "description": ""
      },
      {
        "name": "title",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "titleWidth",
        "type": "number | string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "animated",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "widths",
        "type": "Array<number | string>",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "rowHeight",
        "type": "number",
        "required": false,
        "default": "14",
        "description": ""
      },
      {
        "name": "rowGap",
        "type": "number",
        "required": false,
        "default": "12",
        "description": ""
      },
      {
        "name": "rounded",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "slider": {
    "name": "CgxSlider",
    "file": "src/components/slider/Slider.vue",
    "props": [
      {
        "name": "modelValue",
        "type": "SliderValue",
        "required": false,
        "default": "0",
        "description": ""
      },
      {
        "name": "min",
        "type": "number",
        "required": false,
        "default": "0",
        "description": ""
      },
      {
        "name": "max",
        "type": "number",
        "required": false,
        "default": "100",
        "description": ""
      },
      {
        "name": "step",
        "type": "number",
        "required": false,
        "default": "1",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "vertical",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "height",
        "type": "number | string",
        "required": false,
        "default": "200",
        "description": ""
      },
      {
        "name": "showTooltip",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "formatTooltip",
        "type": "(value: number) => string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "marks",
        "type": "Record<string, string>",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "showStops",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "range",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "value: SliderValue",
        "description": ""
      },
      {
        "name": "change",
        "params": "value: SliderValue",
        "description": ""
      }
    ],
    "slots": [],
    "methods": []
  },
  "space": {
    "name": "CgxSpace",
    "file": "src/components/space/Space.vue",
    "props": [
      {
        "name": "direction",
        "type": "'horizontal' | 'vertical'",
        "required": false,
        "default": "'horizontal'",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg' | number | [number, number]",
        "required": false,
        "default": "'md'",
        "description": ""
      },
      {
        "name": "wrap",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "align",
        "type": "'start' | 'center' | 'end' | 'baseline' | 'stretch'",
        "required": false,
        "default": "'center'",
        "description": ""
      },
      {
        "name": "justify",
        "type": "'start' | 'center' | 'end' | 'space-between' | 'space-around'",
        "required": false,
        "default": "'start'",
        "description": ""
      },
      {
        "name": "split",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "inline",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "spin": {
    "name": "CgxSpin",
    "file": "src/components/spin/Spin.vue",
    "props": [
      {
        "name": "spinning",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "'md'",
        "description": ""
      },
      {
        "name": "tip",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "wrapper",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "fullscreen",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "delay",
        "type": "number",
        "required": false,
        "default": "0",
        "description": ""
      },
      {
        "name": "color",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "variant",
        "type": "'ring' | 'dots' | 'pulse' | 'bars'",
        "required": false,
        "default": "'ring'",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "splitter": {
    "name": "CgxSplitter",
    "file": "src/components/splitter/Splitter.vue",
    "props": [
      {
        "name": "modelValue",
        "type": "number[]",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "direction",
        "type": "'horizontal' | 'vertical'",
        "required": false,
        "default": "'horizontal'",
        "description": ""
      },
      {
        "name": "gutterSize",
        "type": "number",
        "required": false,
        "default": "6",
        "description": ""
      },
      {
        "name": "minSize",
        "type": "number",
        "required": false,
        "default": "10",
        "description": ""
      },
      {
        "name": "height",
        "type": "number | string",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "sizes: number[]",
        "description": ""
      },
      {
        "name": "resize-start",
        "params": "index: number",
        "description": ""
      },
      {
        "name": "resize",
        "params": "sizes: number[]",
        "description": ""
      },
      {
        "name": "resize-end",
        "params": "sizes: number[]",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": [
      "normalize",
      "sizes",
      "setSizes"
    ]
  },
  "splitter-panel": {
    "name": "CgxSplitterPanel",
    "file": "src/components/splitter/SplitterPanel.vue",
    "props": [
      {
        "name": "minSize",
        "type": "number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "size",
        "type": "number",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "statistic": {
    "name": "CgxStatistic",
    "file": "src/components/statistic/Statistic.vue",
    "props": [
      {
        "name": "value",
        "type": "number | string",
        "required": false,
        "default": "0",
        "description": ""
      },
      {
        "name": "title",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "precision",
        "type": "number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "separator",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "prefix",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "suffix",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "countUp",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "duration",
        "type": "number",
        "required": false,
        "default": "900",
        "description": ""
      },
      {
        "name": "color",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "'md'",
        "description": ""
      },
      {
        "name": "mono",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "title"
      },
      {
        "name": "prefix"
      },
      {
        "name": "suffix"
      },
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "step": {
    "name": "CgxStep",
    "file": "src/components/steps/Step.vue",
    "props": [
      {
        "name": "title",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "description",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "status",
        "type": "StepStatus",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "icon",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "index",
        "type": "number",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "icon"
      },
      {
        "name": "title"
      },
      {
        "name": "description"
      }
    ],
    "methods": []
  },
  "steps": {
    "name": "CgxSteps",
    "file": "src/components/steps/Steps.vue",
    "props": [
      {
        "name": "active",
        "type": "number",
        "required": false,
        "default": "0",
        "description": ""
      },
      {
        "name": "direction",
        "type": "'horizontal' | 'vertical'",
        "required": false,
        "default": "'horizontal'",
        "description": ""
      },
      {
        "name": "processStatus",
        "type": "'process' | 'error' | 'finish'",
        "required": false,
        "default": "'process'",
        "description": ""
      },
      {
        "name": "finishStatus",
        "type": "'finish' | 'success'",
        "required": false,
        "default": "'finish'",
        "description": ""
      },
      {
        "name": "simple",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "labelPlacement",
        "type": "'horizontal' | 'vertical'",
        "required": false,
        "default": "'horizontal'",
        "description": ""
      },
      {
        "name": "clickable",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "space",
        "type": "number | string",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "change",
        "params": "index: number",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "switch": {
    "name": "CgxSwitch",
    "file": "src/components/switch/Switch.vue",
    "props": [
      {
        "name": "modelValue",
        "type": "Value",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "activeValue",
        "type": "Value",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "inactiveValue",
        "type": "Value",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "loading",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "inlinePrompt",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "activeText",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "inactiveText",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "status",
        "type": "'default' | 'error'",
        "required": false,
        "default": "'default'",
        "description": ""
      },
      {
        "name": "name",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "value: Value",
        "description": ""
      },
      {
        "name": "change",
        "params": "value: Value",
        "description": ""
      }
    ],
    "slots": [],
    "methods": []
  },
  "table": {
    "name": "CgxTable",
    "file": "src/components/table/Table.vue",
    "props": [
      {
        "name": "columns",
        "type": "TableColumn[]",
        "required": true,
        "default": "",
        "description": ""
      },
      {
        "name": "data",
        "type": "Row[]",
        "required": true,
        "default": "",
        "description": ""
      },
      {
        "name": "rowKey",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "'md'",
        "description": ""
      },
      {
        "name": "stripe",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "bordered",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "resizable",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "minColumnWidth",
        "type": "number",
        "required": false,
        "default": "72",
        "description": ""
      },
      {
        "name": "height",
        "type": "number | string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "maxHeight",
        "type": "number | string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "virtual",
        "type": "'auto' | boolean",
        "required": false,
        "default": "'auto'",
        "description": ""
      },
      {
        "name": "virtualThreshold",
        "type": "number",
        "required": false,
        "default": "60",
        "description": ""
      },
      {
        "name": "rowHeight",
        "type": "number",
        "required": false,
        "default": "44",
        "description": ""
      },
      {
        "name": "loading",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "emptyText",
        "type": "string",
        "required": false,
        "default": "'暂无数据'",
        "description": ""
      },
      {
        "name": "selectable",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "selectedKeys",
        "type": "Array<string | number>",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "selectionWidth",
        "type": "number",
        "required": false,
        "default": "44",
        "description": ""
      },
      {
        "name": "rowSelectable",
        "type": "(row: Row, index: number) => boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "columnSettings",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "persistKey",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "columnState",
        "type": "Partial<TableColumnState>",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "cardMode",
        "type": "boolean | 'auto'",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "cardBreakpoint",
        "type": "number",
        "required": false,
        "default": "640",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "row-click",
        "params": "row: Row, index: number, event: MouseEvent",
        "description": ""
      },
      {
        "name": "sort-change",
        "params": "key: string, order: SortOrder",
        "description": ""
      },
      {
        "name": "column-resize",
        "params": "key: string, width: number",
        "description": ""
      },
      {
        "name": "update:selectedKeys",
        "params": "keys: Array<string | number>",
        "description": ""
      },
      {
        "name": "selection-change",
        "params": "keys: Array<string | number>, rows: Row[]",
        "description": ""
      },
      {
        "name": "column-change",
        "params": "state: TableColumnState",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "toolbar"
      },
      {
        "name": "`cell-${col.key}`"
      },
      {
        "name": "empty"
      },
      {
        "name": "card-title"
      },
      {
        "name": "card-extra"
      },
      {
        "name": "card"
      }
    ],
    "methods": [
      "clearSelection",
      "selectedKeys",
      "resetColumnState"
    ]
  },
  "tab-pane": {
    "name": "CgxTabPane",
    "file": "src/components/tabs/TabPane.vue",
    "props": [
      {
        "name": "name",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "label",
        "type": "string",
        "required": false,
        "default": "''",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "closable",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "lazy",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "tabs": {
    "name": "CgxTabs",
    "file": "src/components/tabs/Tabs.vue",
    "props": [
      {
        "name": "modelValue",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "defaultActive",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "type",
        "type": "'line' | 'card' | 'segment'",
        "required": false,
        "default": "'line'",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "'md'",
        "description": ""
      },
      {
        "name": "position",
        "type": "'top' | 'bottom' | 'left' | 'right'",
        "required": false,
        "default": "'top'",
        "description": ""
      },
      {
        "name": "centered",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "scrollable",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "stretch",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "padded",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "value: string",
        "description": ""
      },
      {
        "name": "change",
        "params": "value: string",
        "description": ""
      },
      {
        "name": "tab-close",
        "params": "value: string",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "tag": {
    "name": "CgxTag",
    "file": "src/components/tag/Tag.vue",
    "props": [
      {
        "name": "type",
        "type": "'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info'",
        "required": false,
        "default": "'default'",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "plain",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "round",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "closable",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "bordered",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "color",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "checkable",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "checked",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "close",
        "params": "event: MouseEvent",
        "description": ""
      },
      {
        "name": "update:checked",
        "params": "checked: boolean",
        "description": ""
      },
      {
        "name": "change",
        "params": "checked: boolean, event: MouseEvent | KeyboardEvent",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "icon"
      },
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "tag-input": {
    "name": "CgxTagInput",
    "file": "src/components/tag-input/TagInput.vue",
    "props": [
      {
        "name": "modelValue",
        "type": "string[]",
        "required": false,
        "default": "() => []",
        "description": ""
      },
      {
        "name": "placeholder",
        "type": "string",
        "required": false,
        "default": "'输入后按回车'",
        "description": ""
      },
      {
        "name": "maxCount",
        "type": "number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "maxlength",
        "type": "number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "delimiters",
        "type": "string[]",
        "required": false,
        "default": "() => [', ', '，', ';', '；']",
        "description": ""
      },
      {
        "name": "allowDuplicate",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "addOnBlur",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "validator",
        "type": "(value: string) => boolean | string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "'md'",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "readonly",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "clearable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "status",
        "type": "'default' | 'error'",
        "required": false,
        "default": "'default'",
        "description": ""
      },
      {
        "name": "tagType",
        "type": "'default' | 'primary' | 'success' | 'warning' | 'danger'",
        "required": false,
        "default": "'default'",
        "description": ""
      },
      {
        "name": "name",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "value: string[]",
        "description": ""
      },
      {
        "name": "change",
        "params": "value: string[]",
        "description": ""
      },
      {
        "name": "add",
        "params": "value: string",
        "description": ""
      },
      {
        "name": "remove",
        "params": "value: string, index: number",
        "description": ""
      },
      {
        "name": "exceed",
        "params": "value: string",
        "description": ""
      },
      {
        "name": "clear",
        "params": "",
        "description": ""
      },
      {
        "name": "focus",
        "params": "event: FocusEvent",
        "description": ""
      },
      {
        "name": "blur",
        "params": "event: FocusEvent",
        "description": ""
      }
    ],
    "slots": [],
    "methods": [
      "focus",
      "clear"
    ]
  },
  "time-picker": {
    "name": "CgxTimePicker",
    "file": "src/components/time-picker/TimePicker.vue",
    "props": [
      {
        "name": "modelValue",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "format",
        "type": "string",
        "required": false,
        "default": "'HH:mm:ss'",
        "description": ""
      },
      {
        "name": "placeholder",
        "type": "string",
        "required": false,
        "default": "'选择时间'",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "'md'",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "clearable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "hourStep",
        "type": "number",
        "required": false,
        "default": "1",
        "description": ""
      },
      {
        "name": "minuteStep",
        "type": "number",
        "required": false,
        "default": "1",
        "description": ""
      },
      {
        "name": "secondStep",
        "type": "number",
        "required": false,
        "default": "1",
        "description": ""
      },
      {
        "name": "minTime",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "maxTime",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "status",
        "type": "'default' | 'error'",
        "required": false,
        "default": "'default'",
        "description": ""
      },
      {
        "name": "name",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "editable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "value: string",
        "description": ""
      },
      {
        "name": "change",
        "params": "value: string",
        "description": ""
      },
      {
        "name": "clear",
        "params": "",
        "description": ""
      }
    ],
    "slots": [],
    "methods": [
      "open",
      "close"
    ]
  },
  "time-range-picker": {
    "name": "CgxTimeRangePicker",
    "file": "src/components/time-range-picker/TimeRangePicker.vue",
    "props": [
      {
        "name": "modelValue",
        "type": "[string, string] | null",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "format",
        "type": "string",
        "required": false,
        "default": "'HH:mm:ss'",
        "description": ""
      },
      {
        "name": "placeholder",
        "type": "[string, string] | string",
        "required": false,
        "default": "() => ['开始时间', '结束时间']",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "'md'",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "clearable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "hourStep",
        "type": "number",
        "required": false,
        "default": "1",
        "description": ""
      },
      {
        "name": "minuteStep",
        "type": "number",
        "required": false,
        "default": "1",
        "description": ""
      },
      {
        "name": "secondStep",
        "type": "number",
        "required": false,
        "default": "1",
        "description": ""
      },
      {
        "name": "minTime",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "maxTime",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "status",
        "type": "'default' | 'error'",
        "required": false,
        "default": "'default'",
        "description": ""
      },
      {
        "name": "name",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "autoSwap",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "emitPartial",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "value: [string, string] | null",
        "description": ""
      },
      {
        "name": "change",
        "params": "value: [string, string] | null",
        "description": ""
      },
      {
        "name": "clear",
        "params": "",
        "description": ""
      }
    ],
    "slots": [],
    "methods": []
  },
  "timeline": {
    "name": "CgxTimeline",
    "file": "src/components/timeline/Timeline.vue",
    "props": [
      {
        "name": "reverse",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "timeLabel",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "alternate",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "lineStyle",
        "type": "'solid' | 'dashed' | 'dotted'",
        "required": false,
        "default": "'solid'",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "timeline-item": {
    "name": "CgxTimelineItem",
    "file": "src/components/timeline/TimelineItem.vue",
    "props": [
      {
        "name": "color",
        "type": "'primary' | 'success' | 'warning' | 'danger' | 'info' | 'default' | string",
        "required": false,
        "default": "'primary'",
        "description": ""
      },
      {
        "name": "time",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "hollow",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "size",
        "type": "number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "icon",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "hideLine",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "dot"
      },
      {
        "name": "time"
      },
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "tooltip": {
    "name": "CgxTooltip",
    "file": "src/components/tooltip/Tooltip.vue",
    "props": [
      {
        "name": "content",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "placement",
        "type": "Placement",
        "required": false,
        "default": "'top'",
        "description": ""
      },
      {
        "name": "delay",
        "type": "number",
        "required": false,
        "default": "120",
        "description": ""
      },
      {
        "name": "hideDelay",
        "type": "number",
        "required": false,
        "default": "80",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "trigger",
        "type": "'hover' | 'focus' | 'click'",
        "required": false,
        "default": "'hover'",
        "description": ""
      },
      {
        "name": "maxWidth",
        "type": "number | string",
        "required": false,
        "default": "260",
        "description": ""
      },
      {
        "name": "offset",
        "type": "number",
        "required": false,
        "default": "8",
        "description": ""
      },
      {
        "name": "arrow",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "theme",
        "type": "'dark' | 'light'",
        "required": false,
        "default": "'dark'",
        "description": ""
      },
      {
        "name": "visible",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "to",
        "type": "string",
        "required": false,
        "default": "'body'",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "default"
      },
      {
        "name": "content"
      }
    ],
    "methods": []
  },
  "tour": {
    "name": "CgxTour",
    "file": "src/components/tour/Tour.vue",
    "props": [
      {
        "name": "modelValue",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "steps",
        "type": "TourStep[]",
        "required": true,
        "default": "",
        "description": ""
      },
      {
        "name": "startIndex",
        "type": "number",
        "required": false,
        "default": "0",
        "description": ""
      },
      {
        "name": "padding",
        "type": "number",
        "required": false,
        "default": "6",
        "description": ""
      },
      {
        "name": "spotlightRadius",
        "type": "number",
        "required": false,
        "default": "8",
        "description": ""
      },
      {
        "name": "offset",
        "type": "number",
        "required": false,
        "default": "12",
        "description": ""
      },
      {
        "name": "closable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "maskOpacity",
        "type": "number",
        "required": false,
        "default": "0.62",
        "description": ""
      },
      {
        "name": "prevText",
        "type": "string",
        "required": false,
        "default": "'上一步'",
        "description": ""
      },
      {
        "name": "nextText",
        "type": "string",
        "required": false,
        "default": "'下一步'",
        "description": ""
      },
      {
        "name": "finishText",
        "type": "string",
        "required": false,
        "default": "'完成'",
        "description": ""
      },
      {
        "name": "maskClosable",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "escClosable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "scrollIntoView",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "lockScroll",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "value: boolean",
        "description": ""
      },
      {
        "name": "change",
        "params": "index: number, step: TourStep",
        "description": ""
      },
      {
        "name": "finish",
        "params": "",
        "description": ""
      },
      {
        "name": "close",
        "params": "",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "transfer": {
    "name": "CgxTransfer",
    "file": "src/components/transfer/Transfer.vue",
    "props": [
      {
        "name": "data",
        "type": "TransferItem[]",
        "required": true,
        "default": "",
        "description": ""
      },
      {
        "name": "modelValue",
        "type": "TransferKey[]",
        "required": false,
        "default": "() => []",
        "description": ""
      },
      {
        "name": "titles",
        "type": "[string, string]",
        "required": false,
        "default": "() => ['待选', '已选']",
        "description": ""
      },
      {
        "name": "filterable",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "height",
        "type": "number",
        "required": false,
        "default": "300",
        "description": ""
      },
      {
        "name": "itemHeight",
        "type": "number",
        "required": false,
        "default": "36",
        "description": ""
      },
      {
        "name": "virtualThreshold",
        "type": "number",
        "required": false,
        "default": "40",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "emptyText",
        "type": "[string, string]",
        "required": false,
        "default": "() => ['没有可选数据', '还没有选中任何项']",
        "description": ""
      },
      {
        "name": "showButtons",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "keys: TransferKey[]",
        "description": ""
      },
      {
        "name": "change",
        "params": "keys: TransferKey[], direction: 'left' | 'right'",
        "description": ""
      }
    ],
    "slots": [],
    "methods": [
      "moveLeft",
      "moveRight"
    ]
  },
  "tree": {
    "name": "CgxTree",
    "file": "src/components/tree/Tree.vue",
    "props": [
      {
        "name": "data",
        "type": "TreeNode[]",
        "required": true,
        "default": "",
        "description": ""
      },
      {
        "name": "expandedKeys",
        "type": "Key[]",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "checkedKeys",
        "type": "Key[]",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "selectedKey",
        "type": "Key | null",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "checkable",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "defaultExpandAll",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "defaultExpandedKeys",
        "type": "Key[]",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "checkStrictly",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "showLine",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "indent",
        "type": "number",
        "required": false,
        "default": "18",
        "description": ""
      },
      {
        "name": "height",
        "type": "number | string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "itemHeight",
        "type": "number",
        "required": false,
        "default": "34",
        "description": ""
      },
      {
        "name": "virtualThreshold",
        "type": "number",
        "required": false,
        "default": "80",
        "description": ""
      },
      {
        "name": "emptyText",
        "type": "string",
        "required": false,
        "default": "'没有内容'",
        "description": ""
      },
      {
        "name": "lazy",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "loadData",
        "type": "(node: TreeNode) => Promise<unknown> | unknown",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "selectable",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "animated",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:expandedKeys",
        "params": "keys: Key[]",
        "description": ""
      },
      {
        "name": "update:checkedKeys",
        "params": "keys: Key[]",
        "description": ""
      },
      {
        "name": "update:selectedKey",
        "params": "key: Key | null",
        "description": ""
      },
      {
        "name": "node-click",
        "params": "node: TreeNode, flat: FlatTreeNode",
        "description": ""
      },
      {
        "name": "check",
        "params": "keys: Key[], node: TreeNode, checked: boolean",
        "description": ""
      },
      {
        "name": "expand",
        "params": "keys: Key[], node: TreeNode, expanded: boolean",
        "description": ""
      },
      {
        "name": "load-error",
        "params": "node: TreeNode, error: unknown",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "label"
      },
      {
        "name": "extra"
      },
      {
        "name": "empty"
      }
    ],
    "methods": [
      "expandAll",
      "collapseAll",
      "checkAll",
      "clearChecked",
      "scrollToKey",
      "expandedKeys",
      "checkedKeys"
    ]
  },
  "tree-select": {
    "name": "CgxTreeSelect",
    "file": "src/components/tree-select/TreeSelect.vue",
    "props": [
      {
        "name": "modelValue",
        "type": "Key | Key[] | null",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "data",
        "type": "TreeNode[]",
        "required": true,
        "default": "",
        "description": ""
      },
      {
        "name": "multiple",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "checkable",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "clearable",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "placeholder",
        "type": "string",
        "required": false,
        "default": "'请选择'",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "'md'",
        "description": ""
      },
      {
        "name": "maxTagCount",
        "type": "number",
        "required": false,
        "default": "3",
        "description": ""
      },
      {
        "name": "dropdownHeight",
        "type": "number",
        "required": false,
        "default": "300",
        "description": ""
      },
      {
        "name": "virtualThreshold",
        "type": "number",
        "required": false,
        "default": "80",
        "description": ""
      },
      {
        "name": "emptyText",
        "type": "string",
        "required": false,
        "default": "'没有可选项'",
        "description": ""
      },
      {
        "name": "lazy",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "loadData",
        "type": "(node: TreeNode) => Promise<unknown> | unknown",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "status",
        "type": "'default' | 'error'",
        "required": false,
        "default": "'default'",
        "description": ""
      },
      {
        "name": "name",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "closeOnSelect",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:modelValue",
        "params": "value: Key | Key[] | null",
        "description": ""
      },
      {
        "name": "change",
        "params": "value: Key | Key[] | null, node: TreeNode | null",
        "description": ""
      },
      {
        "name": "clear",
        "params": "",
        "description": ""
      },
      {
        "name": "visible-change",
        "params": "visible: boolean",
        "description": ""
      },
      {
        "name": "load-error",
        "params": "node: TreeNode, error: unknown",
        "description": ""
      }
    ],
    "slots": [],
    "methods": [
      "open",
      "close"
    ]
  },
  "link": {
    "name": "CgxLink",
    "file": "src/components/typography/Link.vue",
    "props": [
      {
        "name": "href",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "type",
        "type": "'default' | 'primary' | 'success' | 'warning' | 'danger'",
        "required": false,
        "default": "'primary'",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "underline",
        "type": "'auto' | 'always' | 'never'",
        "required": false,
        "default": "'auto'",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "external",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "target",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "click",
        "params": "event: MouseEvent",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "paragraph": {
    "name": "CgxParagraph",
    "file": "src/components/typography/Paragraph.vue",
    "props": [
      {
        "name": "ellipsis",
        "type": "boolean | number | { rows?: number }",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "type",
        "type": "'default' | 'secondary'",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "indent",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "lineHeight",
        "type": "number",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "tag",
        "type": "string",
        "required": false,
        "default": "'p'",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "text": {
    "name": "CgxText",
    "file": "src/components/typography/Text.vue",
    "props": [
      {
        "name": "type",
        "type": "'default' | 'secondary' | 'success' | 'warning' | 'danger' | 'mark'",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "strong",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "italic",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "underline",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "delete",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "code",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "keyboard",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "ellipsis",
        "type": "boolean | number | { rows?: number }",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "copyable",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "tag",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "title": {
    "name": "CgxTitle",
    "file": "src/components/typography/Title.vue",
    "props": [
      {
        "name": "level",
        "type": "1 | 2 | 3 | 4 | 5",
        "required": false,
        "default": "1",
        "description": ""
      },
      {
        "name": "type",
        "type": "'default' | 'secondary' | 'success' | 'warning' | 'danger'",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "ellipsis",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "copyable",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "mark",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "tag",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "upload": {
    "name": "CgxUpload",
    "file": "src/components/upload/Upload.vue",
    "props": [
      {
        "name": "action",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "name",
        "type": "string",
        "required": false,
        "default": "'file'",
        "description": ""
      },
      {
        "name": "headers",
        "type": "Record<string, string>",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "data",
        "type": "Record<string, string>",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "accept",
        "type": "string",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "multiple",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "limit",
        "type": "number",
        "required": false,
        "default": "0",
        "description": ""
      },
      {
        "name": "maxSize",
        "type": "number",
        "required": false,
        "default": "0",
        "description": ""
      },
      {
        "name": "drag",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "disabled",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "autoUpload",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "fileList",
        "type": "UploadFile[]",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "showFileList",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "httpRequest",
        "type": "UploadRequestFn",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "beforeUpload",
        "type": "(file: File) => boolean | Promise<boolean>",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "tip",
        "type": "string",
        "required": false,
        "default": "''",
        "description": ""
      },
      {
        "name": "listType",
        "type": "'text' | 'card'",
        "required": false,
        "default": "'text'",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "update:fileList",
        "params": "files: UploadFile[]",
        "description": ""
      },
      {
        "name": "change",
        "params": "files: UploadFile[]",
        "description": ""
      },
      {
        "name": "success",
        "params": "response: unknown, file: UploadFile",
        "description": ""
      },
      {
        "name": "error",
        "params": "error: Error, file: UploadFile",
        "description": ""
      },
      {
        "name": "progress",
        "params": "percent: number, file: UploadFile",
        "description": ""
      },
      {
        "name": "remove",
        "params": "file: UploadFile",
        "description": ""
      },
      {
        "name": "exceed",
        "params": "files: File[]",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": [
      "openPicker",
      "addFiles",
      "remove",
      "submit"
    ]
  },
  "virtual-list": {
    "name": "CgxVirtualList",
    "file": "src/components/virtual-list/VirtualList.vue",
    "props": [
      {
        "name": "items",
        "type": "T[]",
        "required": true,
        "default": "",
        "description": ""
      },
      {
        "name": "itemHeight",
        "type": "number",
        "required": false,
        "default": "44",
        "description": ""
      },
      {
        "name": "height",
        "type": "number | string",
        "required": false,
        "default": "320",
        "description": ""
      },
      {
        "name": "overscan",
        "type": "number",
        "required": false,
        "default": "6",
        "description": ""
      },
      {
        "name": "loadMoreThreshold",
        "type": "number",
        "required": false,
        "default": "120",
        "description": ""
      },
      {
        "name": "hasMore",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "emptyText",
        "type": "string",
        "required": false,
        "default": "'暂无数据'",
        "description": ""
      }
    ],
    "events": [
      {
        "name": "load-more",
        "params": "",
        "description": ""
      },
      {
        "name": "scroll",
        "params": "event: Event",
        "description": ""
      }
    ],
    "slots": [
      {
        "name": "default"
      },
      {
        "name": "empty"
      },
      {
        "name": "footer"
      }
    ],
    "methods": [
      "scrollToIndex",
      "scrollToTop",
      "viewportRef"
    ]
  },
  "watermark": {
    "name": "CgxWatermark",
    "file": "src/components/watermark/Watermark.vue",
    "props": [
      {
        "name": "content",
        "type": "string | string[]",
        "required": false,
        "default": "'逝去的美好'",
        "description": ""
      },
      {
        "name": "fontSize",
        "type": "number",
        "required": false,
        "default": "14",
        "description": ""
      },
      {
        "name": "color",
        "type": "string",
        "required": false,
        "default": "'rgba(58, 51, 44, 0.16)'",
        "description": ""
      },
      {
        "name": "opacity",
        "type": "number",
        "required": false,
        "default": "1",
        "description": ""
      },
      {
        "name": "rotate",
        "type": "number",
        "required": false,
        "default": "-22",
        "description": ""
      },
      {
        "name": "gap",
        "type": "[number, number]",
        "required": false,
        "default": "() => [100, 100]",
        "description": ""
      },
      {
        "name": "fontFamily",
        "type": "string",
        "required": false,
        "default": "'Noto Serif SC, Songti SC, serif'",
        "description": ""
      },
      {
        "name": "bold",
        "type": "boolean",
        "required": false,
        "default": "",
        "description": ""
      },
      {
        "name": "zIndex",
        "type": "number",
        "required": false,
        "default": "9",
        "description": ""
      },
      {
        "name": "absolute",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      }
    ],
    "events": [],
    "slots": [
      {
        "name": "default"
      }
    ],
    "methods": []
  },
  "word-clock": {
    "name": "CgxWordClock",
    "file": "src/components/word-clock/WordClock.vue",
    "props": [
      {
        "name": "size",
        "type": "'sm' | 'md' | 'lg'",
        "required": false,
        "default": "'md'",
        "description": ""
      },
      {
        "name": "showSecond",
        "type": "boolean",
        "required": false,
        "default": "false",
        "description": ""
      },
      {
        "name": "showDate",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "showWeek",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "showPeriod",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "animate",
        "type": "boolean",
        "required": false,
        "default": "true",
        "description": ""
      },
      {
        "name": "value",
        "type": "Date | number",
        "required": false,
        "default": "",
        "description": ""
      }
    ],
    "events": [],
    "slots": [],
    "methods": []
  }
}
