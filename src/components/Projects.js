import ArchiveSketch from './ArchiveSketch'
import Image from 'next/image'
import Link from 'next/link'
import { projects, casePath } from '@/data/projects'
import { Arrow } from './Marks'
import Reel from './Reel'
import Contours from './Contours'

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
      <Contours slug={slug} />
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
    <section id="work-section" className="work" aria-labelledby="work-title">
      <Reel names={featured.map((item) => item.name)}>
        {featured.map((item, i) => (
          <article className={'feature feature-' + item.slug} key={item.slug}>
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
      </Reel>
      <div className="block archive" id="archive">
        <h3>Project archive</h3>
        {archive.map((p, i) => (
          <Link key={p.slug} href={casePath(p)} data-case="" className="archive-row">
            <span className="mono">{String(featured.length + i + 1).padStart(2, '0')}</span>
            {p.name}
            <ArchiveSketch slug={p.slug} />
            <span>{p.category}</span>
            <Arrow />
          </Link>
        ))}
      </div>
    </section>
  )
}
