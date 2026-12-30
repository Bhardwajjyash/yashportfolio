'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { emblem } from '@/lib/emblem'
import { launch } from '@/lib/projectMotion'
import { Arrow } from './Marks'
import Preview from './Preview'

function ProjectScreen({ project: p, embed, editor }) {
  const [loaded, setLoaded] = useState(false)
  const screenshot = p.images?.[editor ? 0 : p.images.length - 1]
  const link = p.live || p.source || '#case-study'
  return (
    <>
      {screenshot ? (
        <a
          target="_blank"
          rel="noreferrer"
          className="still"
          aria-hidden={loaded}
          tabIndex={loaded ? -1 : 0}
          href={link}
          aria-label={'Open ' + p.name + ' in a new tab'}
        >
          <Image
            width={1440}
            height={900}
            loading="eager"
            src={'/work/' + screenshot[0] + '.webp'}
            alt={screenshot[1]}
            unoptimized
          />
        </a>
      ) : (
        <a href={link} className="project-card">
          <span>{p.category}</span>
          <strong>{p.name}</strong>
          <span>{p.flow.join(' → ')}</span>
          <span>{p.live ? 'Live demo' : p.source ? 'View source' : 'View case study'} ↗</span>
        </a>
      )}
      {embed && (
        <iframe
          title={p.name + ' live application'}
          className={loaded ? 'loaded' : ''}
          tabIndex={loaded ? 0 : -1}
          onLoad={() => setLoaded(true)}
          src={p.live}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-downloads"
          referrerPolicy="no-referrer"
        />
      )}
      <div className="boot" aria-hidden="true">
        <svg viewBox="0 0 384 512" fill="currentColor">
          <path d={emblem} />
        </svg>
        <i />
      </div>
    </>
  )
}
export default function ProjectStage({ project: p }) {
  const stage = useRef(),
    animation = useRef()
  const [ready, finish] = useState(false),
    [editor, setEditor] = useState(false)
  const embed = !!(p.images && p.live && p.slug !== 'rowtwine')
  useEffect(() => {
    const controller = launch(stage.current, p.slug, finish)
    animation.current = controller
    return () => controller.dispose()
  }, [p.slug])
  return (
    <div className="launch">
      <div className="stage-title">
        <Link href="/#work-section" className="back">
          <Arrow dir="left" /> <span>Work</span>
        </Link>
        <h1>{p.name}</h1>
        <button
          className="js-only play-toggle"
          onClick={() => (ready ? animation.current?.replay() : animation.current?.skip())}
        >
          {ready ? 'Replay' : 'Skip intro'}
        </button>
      </div>
      <div className="device" ref={stage} data-state="loading">
        <canvas aria-hidden="true" />
        <div className="display" inert={!ready}>
          <ProjectScreen project={p} embed={embed} editor={editor} />
        </div>
        <noscript>
          <style>
            {'.device .display{opacity:1!important}.device .boot,.device iframe{display:none}'}
          </style>
        </noscript>
      </div>
      <div className="device-tools">
        <button className="js-only reset" onClick={() => animation.current?.reset()}>
          Reset view
        </button>
        {p.slug === 'rowtwine' && (
          <button className="js-only switch-view" onClick={() => setEditor(!editor)}>
            {editor ? 'Show homepage' : 'Show editor'}
          </button>
        )}
        {embed && <Preview name={p.name} url={p.live} />}
        {p.live && (
          <a href={p.live} target="_blank" rel="noreferrer">
            Live site <Arrow />
          </a>
        )}
        {!p.live && p.source && (
          <a href={p.source} target="_blank" rel="noreferrer">
            GitHub <Arrow />
          </a>
        )}
        <a href="#case-study" className="pill white">
          Case study <Arrow dir="down" />
        </a>
      </div>
    </div>
  )
}
