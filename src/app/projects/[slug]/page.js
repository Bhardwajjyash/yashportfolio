import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { projectFor, projects, casePath } from '@/data/projects'
import { site } from '@/data/profile'
import { Resources } from '@/components/Projects'
import { Arrow } from '@/components/Marks'
import ProjectStage from '@/components/ProjectStage'
import Cleanup from '@/components/Cleanup'
import Trace from '@/components/Trace'
import Contact from '@/components/Contact'

export const dynamicParams = false
export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }))
}
export async function generateMetadata({ params }) {
  const p = projectFor((await params).slug)
  if (!p) notFound()
  const url = casePath(p),
    title = p.name + ' — ' + p.category,
    images = [p.images ? '/work/' + p.images[0][0] + '.webp' : '/share.png']
  return {
    title,
    description: p.pitch,
    alternates: { canonical: url },
    openGraph: { type: 'article', title, description: p.pitch, url: site + url, images },
    twitter: { card: 'summary_large_image', title, description: p.pitch, images },
  }
}
const chapters = [
  ['The problem', 'problem'],
  ['My approach', 'approach'],
  ['The product', 'product'],
  ['How it works', 'system'],
  ['Engineering decisions', 'decision'],
  ['The challenge', 'challenge'],
  ['What I learned', 'result'],
]
export default async function Case({ params }) {
  const p = projectFor((await params).slug)
  if (!p) notFound()
  const next = projects[(projects.indexOf(p) + 1) % projects.length]
  return (
    <main id="main">
      <article className="case" id="top">
        <ProjectStage key={p.slug} project={p} />
        <div className="block case-head" id="case-study">
          <div className="mono">{p.category} / Case study</div>
          <h2 className="headline">
            {p.name}
            <span>.</span>
          </h2>
          <p>{p.pitch}</p>
          <div className="actions">
            {p.slug === 'rowtwine' && (
              <a className="pill js-only" href="#sample">
                Try sample <Arrow dir="down" />
              </a>
            )}
            <Resources project={p} />
          </div>
          {p.note && <p className="note">{p.note}</p>}
        </div>
        <div className="story block">
          <aside>
            <h2>Build details</h2>
            <h3 className="mono">My role</h3>
            <p>{p.role}</p>
            <h3 className="mono">Technology</h3>
            <p>{p.stack.join(' · ')}</p>
            {p.images && (
              <ol>
                {p.flow.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            )}
          </aside>
          <div>
            {chapters.map(([title, key], i) => (
              <section key={key}>
                <span className="mono">0{i + 1}</span>
                <h2>{key === 'result' && p.slug === 'rowtwine' ? 'The sales demo' : title}</h2>
                <p>{p[key]}</p>
                {key === 'system' && p.slug === 'rowtwine' && <Cleanup />}
                {key === 'product' && p.images?.[1] && (
                  <Image
                    src={'/work/' + p.images[1][0] + '.webp'}
                    width="1440"
                    height="900"
                    alt={p.images[1][1]}
                    sizes="(max-width:820px) 90vw,54vw"
                  />
                )}
              </section>
            ))}
            {(p.live || p.source) && (
              <section>
                <span className="mono">08</span>
                <h2>Explore the project</h2>
                <Resources project={p} />
              </section>
            )}
          </div>
        </div>
        {p.slug === 'bhejafry' && <Trace compact />}
      </article>
      <Link href={casePath(next)} className="next-case block" data-case="">
        <span className="mono">Next project</span>
        {next.name}
        <Arrow />
      </Link>
      <Contact />
    </main>
  )
}
