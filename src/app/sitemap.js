import { site } from '@/data/profile'
import { projects, casePath } from '@/data/projects'
export default function sitemap() {
  return [{ url: site }, ...projects.map((p) => ({ url: site + casePath(p) }))]
}
