import Image from 'next/image'
import Link from 'next/link'
import { projects, casePath } from '@/data/projects'
import { Arrow, Chapter } from './Marks'

export function Artwork({ project, detail = false }) {
  const { slug, images, flow } = project
  if (!images)
    return (
      <ol className="flow">
        {flow.map((label) => (
          <li key={label}>{label}</li>
        ))}
      </ol>
    )
  const [file, alt] = images[0]
  return (
    <div className={'art ' + slug + (detail ? ' detail' : '')}>
      <div className="print" aria-hidden="true" />
      <div className="shot">
        <Image
          src={'/work/' + file + '.webp'}
          width={1440}
          height={900}
          sizes={detail ? '88vw' : '(max-width:820px) 85vw, 52vw'}
          alt={alt}
          loading={detail ? 'eager' : 'lazy'}
        />
      </div>
      {!detail && (
        <span className="open-art">
          <Arrow />
        </span>
      )}
    </div>
  )
}
export function Resources({ project: p }) {
  return (
    <div className="resources actions">
      {p.live && (
        <a target="_blank" rel="noreferrer" className="link" href={p.live}>
          Live site <Arrow />
        </a>
      )}
      {p.source && (
        <a target="_blank" rel="noreferrer" className="link" href={p.source}>
          GitHub <Arrow />
        </a>
      )}
      {p.docs && (
        <a target="_blank" rel="noreferrer" className="link" href={p.docs}>
          Docs <Arrow />
        </a>
      )}
    </div>
  )
}
export default function Projects() {
  const featured = projects.filter((p) => p.featured),
    archive = projects.filter((p) => !p.featured)
  return (
    <section id="work-section" className="block work" aria-labelledby="work-title">
      <Chapter index="03">Projects</Chapter>
      <h2 className="headline" id="work-title">
        Selected work<span>.</span>
      </h2>
      {featured.map((item, i) => (
        <article className="feature" key={item.slug}>
          <Link
            href={casePath(item)}
            data-case=""
            aria-label={'Read the ' + item.name + ' case study'}
            className="art-link"
          >
            <Artwork project={item} />
          </Link>
          <div className="caption">
            <div className="mono">
              <span>0{i + 1}</span> / {item.category}
            </div>
            <h3>{item.name}</h3>
            <p>{item.pitch}</p>
            <div className="stack">{item.stack.slice(0, 4).join('  ·  ')}</div>
            <div className="actions">
              <Link href={casePath(item)} data-case="" className="pill">
                Open project <Arrow />
              </Link>
              <a href={item.live} className="link" target="_blank" rel="noreferrer">
                Live site <Arrow />
              </a>
            </div>
          </div>
        </article>
      ))}
      <div className="archive">
        <h3>Project archive</h3>
        {archive.map((p, i) => (
          <Link key={p.slug} href={casePath(p)} data-case="" className="archive-row">
            <span className="mono">{String(featured.length + i + 1).padStart(2, '0')}</span>
            {p.name}
            <span>{p.category}</span>
            <Arrow />
          </Link>
        ))}
      </div>
    </section>
  )
}
