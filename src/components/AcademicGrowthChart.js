"use client"

import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { soundEngine } from '@/lib/soundEngine'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
}

const SEMESTER_DATA = [
  { label: 'Semester 1', short: 'S1', marks: '688 / 1000', subjects: 10, credits: 25, percentage: '68.80%', sgpa: 6.64, cgpa: 6.64 },
  { label: 'Semester 2', short: 'S2', marks: '918 / 1200', subjects: 12, credits: 25, percentage: '76.50%', sgpa: 8.12, cgpa: 7.38 },
  { label: 'Semester 3', short: 'S3', marks: '746 / 1000', subjects: 10, credits: 26, percentage: '74.60%', sgpa: 8.12, cgpa: 7.63 },
  { label: 'Semester 4', short: 'S4', marks: '790 / 1000', subjects: 10, credits: 26, percentage: '79.00%', sgpa: 8.23, cgpa: 7.79 },
  { label: 'Semester 5', short: 'S5', marks: '992 / 1200', subjects: 12, credits: 26, percentage: '82.67%', sgpa: 8.81, cgpa: 7.99 },
  { label: 'Semester 6', short: 'S6', marks: '1003 / 1200', subjects: 12, credits: 26, percentage: '83.58%', sgpa: 9.00, cgpa: 8.16 },
]

const YEARLY_DATA = [
  { label: 'Year 1', short: 'YR 1', marks: '1606 / 2200', subjects: 22, credits: 50, percentage: '73.00%', gpa: 7.38, cumCgpa: 7.38 },
  { label: 'Year 2', short: 'YR 2', marks: '1536 / 2000', subjects: 20, credits: 52, percentage: '76.80%', gpa: 8.17, cumCgpa: 7.78 },
  { label: 'Year 3', short: 'YR 3', marks: '1995 / 2400', subjects: 24, credits: 52, percentage: '83.13%', gpa: 8.90, cumCgpa: 8.16 },
]

const GRADE_DISTRIBUTION = [
  { grade: 'O', count: 13, pct: '20%', width: 19.7, color: 'bg-cyan-400 shadow-[0_0_10px_#00f0ff]' },
  { grade: 'A+', count: 31, pct: '47%', width: 47.0, color: 'bg-cyan-400/60' },
  { grade: 'A', count: 13, pct: '20%', width: 19.7, color: 'bg-white/35' },
  { grade: 'B+–P', count: 9, pct: '13%', width: 13.6, color: 'bg-white/15' },
]

const CORE_DISTINCTIONS = [
  { subject: 'Summer Training', grade: 'O' },
  { subject: 'Web Tech Lab', grade: 'O' },
  { subject: 'Data Analytics Lab', grade: 'O' },
  { subject: 'Computer Networks Lab', grade: 'O' },
  { subject: 'Computer Networks', grade: 'A+' },
  { subject: 'Software Engineering', grade: 'A+' },
  { subject: 'Data Structures & OOP', grade: 'A+' },
  { subject: 'Python Programming', grade: 'A+' },
  { subject: 'DBMS & Modelling', grade: 'A+' },
  { subject: 'AI & Machine Learning', grade: 'A+' },
  { subject: 'Operating Systems', grade: 'A+' },
]

const CHART = {
  width: 560,
  height: 215,
  padTop: 28,
  padRight: 32,
  padBottom: 34,
  padLeft: 42,
  minVal: 6.0,
  maxVal: 10.0,
}

function buildMonotonePath(points) {
  if (points.length === 0) return ''
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`

  const n = points.length
  const dx = []
  const dy = []
  const slopes = []

  for (let i = 0; i < n - 1; i++) {
    const deltaX = points[i + 1].x - points[i].x
    const deltaY = points[i + 1].y - points[i].y
    dx.push(deltaX)
    dy.push(deltaY)
    slopes.push(deltaY / deltaX)
  }

  const tangents = [slopes[0]]
  for (let i = 1; i < n - 1; i++) {
    if (slopes[i - 1] * slopes[i] <= 0) {
      tangents.push(0)
    } else {
      const m0 = slopes[i - 1]
      const m1 = slopes[i]
      const w1 = 2 * dx[i] + dx[i - 1]
      const w2 = dx[i] + 2 * dx[i - 1]
      tangents.push((w1 + w2) / (w1 / m0 + w2 / m1))
    }
  }
  tangents.push(slopes[n - 2])

  let path = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`
  for (let i = 0; i < n - 1; i++) {
    const step = dx[i] / 3
    const cp1x = points[i].x + step
    const cp1y = points[i].y + tangents[i] * step
    const cp2x = points[i + 1].x - step
    const cp2y = points[i + 1].y - tangents[i + 1] * step
    path += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${points[i + 1].x.toFixed(2)} ${points[i + 1].y.toFixed(2)}`
  }
  return path
}

export default function AcademicGrowthChart() {
  const [metricMode, setMetricMode] = useState('sgpa')
  const [activeIndex, setActiveIndex] = useState(SEMESTER_DATA.length - 1)
  const containerRef = useRef(null)
  const linePathRef = useRef(null)
  const areaPathRef = useRef(null)

  const plotWidth = CHART.width - CHART.padLeft - CHART.padRight
  const plotHeight = CHART.height - CHART.padTop - CHART.padBottom

  const handleModeChange = (mode) => {
    soundEngine.playClick()
    setMetricMode(mode)
    setActiveIndex(mode === 'yearly' ? YEARLY_DATA.length - 1 : SEMESTER_DATA.length - 1)
  }

  const chartSeries = useMemo(() => {
    const mapPoints = (items, key, padX = 0) => {
      const usableW = plotWidth - padX * 2
      return items.map((item, idx) => {
        const x = CHART.padLeft + padX + (idx / Math.max(1, items.length - 1)) * usableW
        const ratio = (item[key] - CHART.minVal) / (CHART.maxVal - CHART.minVal)
        const y = CHART.padTop + (1 - ratio) * plotHeight
        return { x, y, value: item[key], ...item }
      })
    }

    let primaryPoints = []
    let secondaryPoints = []

    if (metricMode === 'yearly') {
      primaryPoints = mapPoints(YEARLY_DATA, 'gpa', 34)
      secondaryPoints = mapPoints(YEARLY_DATA, 'cumCgpa', 34)
    } else {
      const sgpaPoints = mapPoints(SEMESTER_DATA, 'sgpa')
      const cgpaPoints = mapPoints(SEMESTER_DATA, 'cgpa')
      primaryPoints = metricMode === 'sgpa' ? sgpaPoints : cgpaPoints
      secondaryPoints = metricMode === 'sgpa' ? cgpaPoints : sgpaPoints
    }

    const primaryLine = buildMonotonePath(primaryPoints)
    const secondaryLine = buildMonotonePath(secondaryPoints)
    const bottomY = CHART.padTop + plotHeight
    const primaryArea = `${primaryLine} L ${primaryPoints[primaryPoints.length - 1].x.toFixed(2)} ${bottomY} L ${primaryPoints[0].x.toFixed(2)} ${bottomY} Z`

    return { primaryPoints, secondaryLine, primaryLine, primaryArea, bottomY }
  }, [metricMode, plotWidth, plotHeight])

  useEffect(() => {
    const pathEl = linePathRef.current
    const areaEl = areaPathRef.current
    if (!pathEl || !containerRef.current) return

    const length = pathEl.getTotalLength()
    const ctx = gsap.context(() => {
      gsap.set(pathEl, { strokeDasharray: length, strokeDashoffset: length })
      gsap.set(areaEl, { opacity: 0 })

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top 85%',
          once: true,
        },
      })

      tl.to(pathEl, { strokeDashoffset: 0, duration: 1.4, ease: 'power3.out' })
      tl.to(areaEl, { opacity: 1, duration: 0.9, ease: 'power2.out' }, '-=0.9')
    }, containerRef)

    return () => ctx.revert()
  }, [])

  useEffect(() => {
    const pathEl = linePathRef.current
    if (!pathEl) return
    const length = pathEl.getTotalLength()
    gsap.fromTo(
      pathEl,
      { strokeDasharray: length, strokeDashoffset: length },
      { strokeDashoffset: 0, duration: 0.65, ease: 'power3.out' }
    )
  }, [metricMode])

  const activeDataset = metricMode === 'yearly' ? YEARLY_DATA : SEMESTER_DATA
  const safeIndex = Math.min(activeIndex, activeDataset.length - 1)
  const activeData = activeDataset[safeIndex]
  const yTicks = [6, 7, 8, 9, 10]

  const growthMeta =
    metricMode === 'sgpa'
      ? { delta: '+2.36', pct: '+35.5%' }
      : metricMode === 'cgpa'
        ? { delta: '+1.52', pct: '+22.9%' }
        : { delta: '+1.52', pct: 'Y1 to Y3' }

  const legendLabels =
    metricMode === 'sgpa'
      ? { primary: 'SGPA', secondary: 'Cumulative CGPA' }
      : metricMode === 'cgpa'
        ? { primary: 'Cumulative CGPA', secondary: 'SGPA' }
        : { primary: 'Annual GPA', secondary: 'Cumulative CGPA' }

  return (
    <div
      ref={containerRef}
      className="hud-reveal glass-panel hud-corners spotlight-card p-6 sm:p-8 flex flex-col gap-5 rounded-lg pointer-events-auto"
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect()
        e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`)
        e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`)
      }}
    >
      {/* Header */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#00f0ff]" />
            <h4 className="font-mono text-[10px] sm:text-xs tracking-[0.22em] text-white/90 uppercase">
              Academic Performance
            </h4>
          </div>
          <span className="font-mono text-[9px] text-white/45 tracking-widest uppercase">
            BPIT, GGSIPU · 154 Credits · 100% Pass
          </span>
        </div>

        <div className="flex items-center gap-1 border border-white/15 bg-black/50 p-1 rounded-sm">
          {[
            { id: 'sgpa', label: 'SGPA' },
            { id: 'cgpa', label: 'CGPA' },
            { id: 'yearly', label: 'Yearly' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleModeChange(tab.id)}
              className={`font-mono text-[9px] sm:text-[10px] tracking-widest uppercase px-2.5 py-1 rounded-xs transition-all duration-300 cursor-none ${
                metricMode === tab.id
                  ? 'bg-cyan-400 text-black font-bold shadow-[0_0_12px_rgba(0,240,255,0.4)]'
                  : 'text-white/55 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="border border-white/10 bg-white/[0.02] px-3 py-2.5 rounded-xs">
          <span className="font-mono text-[8px] sm:text-[9px] tracking-widest text-white/45 uppercase block">
            Overall CGPA
          </span>
          <span className="font-display text-lg sm:text-xl font-bold text-white tabular-nums">
            8.16
          </span>
        </div>
        <div className="border border-white/10 bg-white/[0.02] px-3 py-2.5 rounded-xs">
          <span className="font-mono text-[8px] sm:text-[9px] tracking-widest text-white/45 uppercase block">
            Peak SGPA
          </span>
          <span className="font-display text-lg sm:text-xl font-bold text-cyan-400 text-glow-cyan tabular-nums">
            9.00
          </span>
        </div>
        <div className="border border-white/10 bg-white/[0.02] px-3 py-2.5 rounded-xs">
          <span className="font-mono text-[8px] sm:text-[9px] tracking-widest text-white/45 uppercase block">
            Top Grades
          </span>
          <span className="font-display text-lg sm:text-xl font-bold text-white tabular-nums">
            67% <span className="font-mono text-[9px] font-normal text-white/45">O / A+</span>
          </span>
        </div>
        <div className="border border-white/10 bg-white/[0.02] px-3 py-2.5 rounded-xs">
          <span className="font-mono text-[8px] sm:text-[9px] tracking-widest text-white/45 uppercase block">
            Growth
          </span>
          <span className="font-mono text-sm sm:text-base font-bold text-emerald-400 block mt-0.5 tabular-nums">
            {growthMeta.delta} <span className="text-[9px] text-emerald-400/70">({growthMeta.pct})</span>
          </span>
        </div>
      </div>

      {/* Interactive SVG Chart */}
      <div className="relative z-10 w-full select-none">
        <svg
          viewBox={`0 0 ${CHART.width} ${CHART.height}`}
          className="w-full h-auto overflow-visible"
          role="img"
          aria-label="Academic growth chart from Semester 1 to Semester 6"
        >
          <defs>
            <linearGradient id="cgpaAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#00f0ff" stopOpacity="0.26" />
              <stop offset="70%" stopColor="#00f0ff" stopOpacity="0.04" />
              <stop offset="100%" stopColor="#00f0ff" stopOpacity="0" />
            </linearGradient>
            <filter id="cyanGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {yTicks.map((tick) => {
            const ratio = (tick - CHART.minVal) / (CHART.maxVal - CHART.minVal)
            const y = CHART.padTop + (1 - ratio) * plotHeight
            return (
              <g key={tick}>
                <line
                  x1={CHART.padLeft}
                  y1={y}
                  x2={CHART.width - CHART.padRight}
                  y2={y}
                  stroke="rgba(255, 255, 255, 0.07)"
                  strokeDasharray={tick === 6 ? undefined : '3 5'}
                  strokeWidth="1"
                />
                <text
                  x={CHART.padLeft - 10}
                  y={y + 3}
                  textAnchor="end"
                  className="fill-white/35 font-mono text-[10px]"
                >
                  {tick.toFixed(1)}
                </text>
              </g>
            )
          })}

          {chartSeries.primaryPoints.map((pt, idx) => (
            <line
              key={pt.label}
              x1={pt.x}
              y1={CHART.padTop}
              x2={pt.x}
              y2={chartSeries.bottomY}
              stroke={safeIndex === idx ? 'rgba(0, 240, 255, 0.28)' : 'rgba(255, 255, 255, 0.04)'}
              strokeWidth={safeIndex === idx ? '1.2' : '1'}
              strokeDasharray={safeIndex === idx ? undefined : '2 4'}
            />
          ))}

          <path ref={areaPathRef} d={chartSeries.primaryArea} fill="url(#cgpaAreaGrad)" />

          <path
            d={chartSeries.secondaryLine}
            fill="none"
            stroke="rgba(255, 255, 255, 0.22)"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />

          <path
            ref={linePathRef}
            d={chartSeries.primaryLine}
            fill="none"
            stroke="#00f0ff"
            strokeWidth="2.4"
            strokeLinecap="round"
            filter="url(#cyanGlow)"
          />

          {chartSeries.primaryPoints.map((pt, idx) => {
            const isActive = safeIndex === idx
            return (
              <g
                key={pt.label}
                role="button"
                tabIndex={0}
                aria-label={`${pt.label}: ${pt.value.toFixed(2)}`}
                onMouseEnter={() => {
                  setActiveIndex(idx)
                  soundEngine.playNodeInspect(metricMode === 'yearly' ? idx * 2 : idx)
                }}
                onFocus={() => {
                  setActiveIndex(idx)
                  soundEngine.playNodeInspect(metricMode === 'yearly' ? idx * 2 : idx)
                }}
                onClick={() => {
                  setActiveIndex(idx)
                  soundEngine.playNodeInspect(metricMode === 'yearly' ? idx * 2 : idx)
                }}
                data-no-hover-sound="true"
                className="cursor-none outline-none"
              >
                <circle cx={pt.x} cy={pt.y} r="24" fill="transparent" />

                {isActive && (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="11"
                    fill="none"
                    stroke="#00f0ff"
                    strokeOpacity="0.45"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                )}

                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isActive ? 5 : 3.75}
                  fill={isActive ? '#00f0ff' : '#050811'}
                  stroke="#00f0ff"
                  strokeWidth="2"
                  filter={isActive ? 'url(#cyanGlow)' : undefined}
                />

                <text
                  x={pt.x}
                  y={pt.y - 13}
                  textAnchor="middle"
                  className={`font-mono text-[10px] tabular-nums transition-colors ${
                    isActive ? 'fill-cyan-300 font-bold' : 'fill-white/60'
                  }`}
                >
                  {pt.value.toFixed(2)}
                </text>

                <text
                  x={pt.x}
                  y={CHART.height - 10}
                  textAnchor="middle"
                  className={`font-mono text-[10px] uppercase tracking-wider ${
                    isActive ? 'fill-cyan-400 font-bold' : 'fill-white/40'
                  }`}
                >
                  {pt.short}
                </text>
              </g>
            )
          })}
        </svg>

        {/* Legend */}
        <div className="flex items-center justify-end gap-5 mt-1 px-1">
          <div className="flex items-center gap-1.5">
            <span className="w-4 h-0.5 bg-cyan-400 shadow-[0_0_6px_#00f0ff]" />
            <span className="font-mono text-[9px] text-cyan-400/90 uppercase tracking-wider">
              {legendLabels.primary}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-4 border-t border-dashed border-white/40" />
            <span className="font-mono text-[9px] text-white/45 uppercase tracking-wider">
              {legendLabels.secondary}
            </span>
          </div>
        </div>
      </div>

      {/* Selected Period Breakdown */}
      <div className="relative z-10 border-t border-white/10 pt-4 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] tracking-widest text-cyan-400 uppercase">
            {activeData.label} Breakdown
          </span>
          <span className="font-mono text-[9px] text-white/45 uppercase tracking-widest">
            {activeData.subjects} Subjects · {activeData.credits} Credits
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="bg-black/35 border border-white/10 px-3 py-2 rounded-xs">
            <span className="font-mono text-[8px] text-white/40 uppercase block">
              {metricMode === 'yearly' ? 'Year GPA' : 'SGPA'}
            </span>
            <span className="font-mono text-xs sm:text-sm text-cyan-400 font-bold tabular-nums">
              {(metricMode === 'yearly' ? activeData.gpa : activeData.sgpa).toFixed(2)}
            </span>
          </div>
          <div className="bg-black/35 border border-white/10 px-3 py-2 rounded-xs">
            <span className="font-mono text-[8px] text-white/40 uppercase block">Cum. CGPA</span>
            <span className="font-mono text-xs sm:text-sm text-white font-bold tabular-nums">
              {(metricMode === 'yearly' ? activeData.cumCgpa : activeData.cgpa).toFixed(2)}
            </span>
          </div>
          <div className="bg-black/35 border border-white/10 px-3 py-2 rounded-xs">
            <span className="font-mono text-[8px] text-white/40 uppercase block">Percentage</span>
            <span className="font-mono text-xs sm:text-sm text-white tabular-nums">{activeData.percentage}</span>
          </div>
          <div className="bg-black/35 border border-white/10 px-3 py-2 rounded-xs">
            <span className="font-mono text-[8px] text-white/40 uppercase block">Total Marks</span>
            <span className="font-mono text-xs sm:text-sm text-white/85 tabular-nums">{activeData.marks}</span>
          </div>
        </div>
      </div>

      {/* Grade Distribution & Core CS/AI Distinctions */}
      <div className="relative z-10 border-t border-white/10 pt-4 flex flex-col gap-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[9px] tracking-[0.2em] text-white/55 uppercase">
            Grade Distribution · 66 Courses
          </span>
          <div className="flex flex-wrap items-center gap-3 font-mono text-[9px] text-white/50">
            {GRADE_DISTRIBUTION.map((item) => (
              <span key={item.grade}>
                <span className={item.grade === 'O' || item.grade === 'A+' ? 'text-cyan-400 font-bold' : 'text-white/70'}>
                  {item.grade}
                </span>{' '}
                {item.count} ({item.pct})
              </span>
            ))}
          </div>
        </div>

        <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden flex gap-0.5">
          {GRADE_DISTRIBUTION.map((item) => (
            <div
              key={item.grade}
              style={{ width: `${item.width}%` }}
              className={`h-full ${item.color}`}
              title={`${item.grade}: ${item.count} subjects (${item.pct})`}
            />
          ))}
        </div>

        <div className="flex flex-col gap-2 pt-1">
          <span className="font-mono text-[9px] tracking-[0.2em] text-white/45 uppercase">
            Core CS & AI Distinctions
          </span>
          <div className="flex flex-wrap gap-1.5">
            {CORE_DISTINCTIONS.map((item) => (
              <span
                key={item.subject}
                className="font-mono text-[9px] tracking-wider border border-white/10 bg-white/[0.03] hover:border-cyan-400/35 transition-colors px-2.5 py-1 rounded-xs text-white/80 flex items-center gap-1.5"
              >
                <span>{item.subject}</span>
                <span className={item.grade === 'O' ? 'text-cyan-400 font-bold' : 'text-cyan-300/80 font-semibold'}>
                  {item.grade}
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
