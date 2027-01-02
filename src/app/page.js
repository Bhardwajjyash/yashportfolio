import AcademicGrowthChart from '@/components/AcademicGrowthChart'
import Studio from '@/components/Studio'
import Projects from '@/components/Projects'
import Developer from '@/components/Developer'
import Contact from '@/components/Contact'

export default function Home() {
  return (
    <main id="main">
      <link rel="preload" href="/earth.webp" as="image" fetchPriority="high" />
      <div id="top" />
      <Studio />
      <Projects />
      <Developer />
      <AcademicGrowthChart />
      <Contact />
    </main>
  )
}
