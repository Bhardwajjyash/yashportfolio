import Studio from '@/components/Studio'
import Projects from '@/components/Projects'
import Trace from '@/components/Trace'
import Developer from '@/components/Developer'
import Contact from '@/components/Contact'

export default function Home() {
  return (
    <main id="main">
      <link rel="preload" href="/earth.webp" as="image" />
      <div id="top" />
      <Studio />
      <Projects />
      <Trace />
      <Developer />
      <Contact />
    </main>
  )
}
