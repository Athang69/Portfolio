'use client'

import { useState } from 'react'
import { ArrowLeft, ArrowUpRight, Github } from 'lucide-react'
import { PROJECT_LIST, type DiagramId, type FileId } from '@/lib/ide-data'
import { diagrams } from './diagrams'
import styles from './architecture.module.css'

const colors = ['accent', 'blue', 'cyan', 'orange', 'green', 'purple']

// Card centres sit on a three-column grid in a 980 × 380 viewBox.
function connection(x: number, y: number, endX: number, endY: number) {
  const dx = Math.sign(endX - x)
  if (!dx) {
    const dy = Math.sign(endY - y)
    return { path: `M${x} ${y + dy * 60} V${endY - dy * 65}`, labelX: x + 54, labelY: (y + endY) / 2 + 5 }
  }
  const start = x + dx * 103
  const end = endX - dx * 108
  if (endY === y) {
    return { path: `M${start} ${y} H${end}`, labelX: (x + endX) / 2, labelY: y - 12 }
  }
  // Route diagonal connections through the gap between rows.
  if (dx < 0) {
    const middle = (y + endY) / 2
    return {
      path: `M${x - 62} ${y + 60} V${middle} H${endX} V${endY - 65}`,
      labelX: (x - 62 + endX) / 2, labelY: middle - 8,
    }
  }
  const bend = start + 44
  const r = Math.sign(endY - y) * 14
  return {
    path: `M${start} ${y} H${bend - 14} Q${bend} ${y} ${bend} ${y + r} V${endY - r} Q${bend} ${endY} ${bend + 14} ${endY} H${end}`,
    labelX: (bend + end) / 2 + 5, labelY: endY - 12,
  }
}

export function ArchitecturePane({ id, onOpen }: { id: DiagramId; onOpen: (id: FileId) => void }) {
  const [selected, setSelected] = useState(1)
  const { title, steps, edges } = diagrams[id]
  const project = PROJECT_LIST.find((p) => p.architecture === id)!
  const current = steps[selected - 1]
  const positions = steps.map(({ column, row }) => ({ x: 146 + column * 344, y: 98 + row * 184 }))
  const number = (n: number) => String(n).padStart(2, '0')

  return (
    <section className="anim-fade flex min-h-0 flex-1 overflow-y-auto bg-bg scroll-thin">
      <div className="m-auto w-[94%] max-w-[1080px] py-5">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className={styles.label}>System architecture</p>
            <h1 className="display my-2 text-[clamp(22px,2.25vw,36px)] text-bright">{title}</h1>
          </div>
          <button className={styles.link} onClick={() => onOpen('projects')}><ArrowLeft size={14} /> Projects</button>
        </header>
        <p className="text-[12px] text-text">Select a component to trace its connections and view its source.</p>

        <ul className="sr-only" aria-label="Connections">
          {edges.map(([from, to, label]) => (
            <li key={from + '-' + to}>{steps[from - 1].title} → {steps[to - 1].title} ({label})</li>
          ))}
        </ul>
        <div className={styles.board}>
          <div className={styles.canvas}>
            <svg className="absolute inset-0 size-full" viewBox="0 0 980 380" aria-hidden>
              <defs>
                <marker id="flow-arrow" refX="7" refY="4" markerWidth="8" markerHeight="8" orient="auto">
                  <path d="M0 0L8 4L0 8Z" fill="var(--dim)" />
                </marker>
              </defs>
              {edges.map(([from, to, label]) => {
                const a = positions[from - 1]
                const b = positions[to - 1]
                const { path, labelX, labelY } = connection(a.x, a.y, b.x, b.y)
                return (
                  <g key={from + '-' + to}>
                    <path d={path} fill="none" markerEnd="url(#flow-arrow)"
                      className={selected === from || selected === to ? styles.flow : styles.edge} />
                    <text x={labelX} y={labelY} textAnchor="middle" fontSize="13" fill="var(--text)">{label}</text>
                  </g>
                )
              })}
            </svg>
            {steps.map(({ title, subtitle, icon: Icon }, i) => (
              <button
                key={title}
                aria-pressed={selected === i + 1}
                aria-describedby={selected === i + 1 ? 'flow-detail' : undefined}
                className={styles.card}
                style={{
                  left: positions[i].x / 980 * 100 + '%',
                  top: positions[i].y / 380 * 100 + '%',
                  color: `var(--${colors[i]})`,
                }}
                onClick={() => setSelected(i + 1)}
              >
                <span className="flex items-center justify-between">
                  <Icon size="3cqw" strokeWidth={1.7} />
                  <span className="text-[1.3cqw] text-dim">{number(i + 1)}</span>
                </span>
                <strong className="mt-[1cqw] block text-[1.95cqw] text-bright">{title}</strong>
                <span className="text-[1.45cqw] text-dim">{subtitle}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-start justify-between gap-4 px-1">
          <div id="flow-detail" aria-live="polite" className="min-w-0 flex-[1_1_410px]">
            <p className={styles.label}>Component {number(selected)} / {number(steps.length)}</p>
            <h2 className="my-1 text-[18px] font-semibold text-bright">{current.title}</h2>
            <p className="min-h-[5em] max-w-[80ch] text-[13px] leading-relaxed text-text">{current.detail}</p>
          </div>
          {project.github && (
            <div className="flex flex-col items-start gap-2">
              <a className={styles.link} href={`${project.github}/blob/main/${current.source}`} target="_blank" rel="noreferrer">
                <Github size={15} /> View source <ArrowUpRight size={14} />
              </a>
              <a className="text-[12px] text-dim hover:text-accent" href={project.github} target="_blank" rel="noreferrer">View repository ↗</a>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
