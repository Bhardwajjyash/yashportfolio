import localFont from 'next/font/local'
import { site, linkedin, github } from '@/data/profile'
import Header from '@/components/Header'
import './globals.css'

const display = localFont({
  src: '../../node_modules/@fontsource-variable/orbitron/files/orbitron-latin-wght-normal.woff2',
  weight: '400 900',
  variable: '--display',
  display: 'swap',
})
const sans = localFont({
  src: '../../node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2',
  weight: '100 900',
  variable: '--sans',
  display: 'swap',
})
const mono = localFont({
  src: '../../node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2',
  weight: '400',
  variable: '--mono',
  display: 'swap',
  preload: false,
})

const title = 'Yash Bhardwaj — Software Developer'
const description =
  'Explore Yash Bhardwaj’s software projects, from local CSV workflows in RowTwine to live multiplayer scoring in BhejaFry. Read the case studies or get in touch.'
export const metadata = {
  metadataBase: new URL(site),
  title: { default: title, template: '%s | Yash Bhardwaj' },
  description,
  alternates: { canonical: '/' },
  openGraph: { type: 'website', url: site, title, description, images: ['/share.png'] },
  twitter: { card: 'summary_large_image', title, description, images: ['/share.png'] },
}
const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Yash Bhardwaj',
  url: site,
  jobTitle: 'Software Developer',
  sameAs: [github, linkedin],
}
export default function Layout({ children }) {
  return (
    <html lang="en" className={sans.variable + ' ' + mono.variable + ' ' + display.variable}>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Header />
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }}
        />
      </body>
    </html>
  )
}
