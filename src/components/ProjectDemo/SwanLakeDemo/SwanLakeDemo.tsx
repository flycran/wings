import { useState } from 'react'
import shared from '../demo.module.css'
import styles from './SwanLakeDemo.module.css'

type ToolId = 'vdom' | 'runtime' | 'slice' | 'compare'
type Tone = 'ok' | 'warn' | 'muted'

interface DemoLine {
  text: string
  tone?: Tone
}

interface ToolDemo {
  id: ToolId
  label: string
  call: string
  code?: string[]
  lines: DemoLine[]
}

/** 参数名与返回格式对齐 swan-lake 的 docs/tools.md 与工具实现 */
const tools: ToolDemo[] = [
  {
    id: 'vdom',
    label: 'getDesignVdom',
    call: 'getDesignVdom({ project_id, image_id, include_image: false })',
    lines: [
      { text: '<view lid="7:2" style="width: 750px; height: 1624px; position: relative;">' },
      {
        text: '  <view lid="7:9" style="width: 630px; height: 960px; position: absolute; transform: translate(60px, 120px);">',
      },
      {
        text: '    <text lid="7:3" style="width: 460px; height: 96px; position: absolute; transform: translate(0px, 40px); font-family: PingFang SC, PingFang SC; font-size: 64px; font-weight: 600; color: #1C1A17; line-height: 96px;">Swan Lake</text>',
      },
      {
        text: '    <view lid="7:12" slice="png svg" style="width: 320px; height: 224px; position: absolute; transform: translate(0px, 180px); background: #FFFFFF; border-radius: 24px;"></view>',
      },
      { text: '  </view>' },
      { text: '</view>' },
    ],
  },
  {
    id: 'runtime',
    label: 'runDesignRuntime',
    call: 'runDesignRuntime({ project_id, image_id, code })',
    code: [
      'console.table(',
      "  [...root.querySelectorAll('[slice]')].map((el) => ({",
      "    lid: el.getAttribute('lid'),",
      '    width: el.style.width,',
      '    height: el.style.height,',
      '  })),',
      ')',
    ],
    lines: [
      { text: '| lid | width | height |' },
      { text: '| --- | --- | --- |' },
      { text: '| 7:12 | 320px | 224px |', tone: 'ok' },
    ],
  },
  {
    id: 'slice',
    label: 'downloadDesignSlice',
    call: "downloadDesignSlice({ project_id, image_id, lids: ['7:12'], output: 'path' })",
    lines: [{ text: '7:12: /tmp/swan-lake/slice-<image_id>-7-12-2x-<hash>.png', tone: 'ok' }],
  },
  {
    id: 'compare',
    label: 'compareDesignImage',
    call: "compareDesignImage({ project_id, image_id, screenshot_path: '/tmp/home.png' })",
    lines: [
      { text: '## 对比摘要' },
      { text: '- 差异像素：12,480 / 1,218,000 = 1.02%', tone: 'warn' },
      { text: '- 差异包围盒：(60,320) 320×224' },
      { text: '- 3×3 差异分布（%）：' },
      { text: ' 0.00  0.00  0.00' },
      { text: ' 0.00  0.00  4.80', tone: 'warn' },
      { text: ' 0.00  0.00  0.00' },
      { text: '## 差异区域 Top 1（共 1 个）' },
      {
        text: '| 1 | (60,320) 320×224 | (60.0,320.0) 320.0×224.0 | 11,200 | 0.92% | 卡片 (shape, lid=7:12) |',
        tone: 'ok',
      },
    ],
  },
]

export default function SwanLakeDemo() {
  const [active, setActive] = useState<ToolId>('runtime')
  const tool = tools.find((item) => item.id === active) ?? tools[0]

  return (
    <div className={shared.demo}>
      <div className={shared.head}>
        <span>SAMPLE / swan-lake</span>
        <span className={styles.badge}>lanhu → AI</span>
      </div>

      <div className={styles.tabs}>
        {tools.map((item) => (
          <button
            key={item.id}
            className={`${styles.tab}${item.id === active ? ` ${styles.tabActive}` : ''}`}
            type="button"
            aria-pressed={item.id === active}
            onClick={() => setActive(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className={styles.pane}>
        <code className={styles.call}>{tool.call}</code>

        {tool.code && (
          <pre className={styles.code}>
            {tool.code.map((line, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: 静态示例行按位置展示，不参与重排
              <span key={index}>{line}</span>
            ))}
          </pre>
        )}

        <pre className={styles.output} aria-live="polite">
          {tool.lines.map((line, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: 静态示例行按位置展示，不参与重排
            <span key={index} className={line.tone ? styles[line.tone] : undefined}>
              {line.text || ' '}
            </span>
          ))}
        </pre>
      </div>
    </div>
  )
}
