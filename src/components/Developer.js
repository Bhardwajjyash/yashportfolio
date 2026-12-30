import Image from 'next/image'
import Link from 'next/link'
import { practice, experience } from '@/data/profile'
import { projectFor, casePath } from '@/data/projects'
import AcademicGrowthChart from './AcademicGrowthChart'
import { Arrow, Chapter } from './Marks'

const skills = [
  [
    'Languages',
    'JavaScript, Python, C++, Java',
    'Python runs the frame-by-frame vehicle detector. I also use C++ for algorithm practice.',
    'foggy-vehicle-detection',
  ],
  [
    'Frontend',
    'React, Next.js, Redux Toolkit, Tailwind CSS',
    'I used Redux Toolkit to keep post and profile data consistent as a reader moves through a photo feed.',
    'yash-album',
  ],
  [
    'Backend',
    'Node.js, Express, Socket.IO, REST APIs, JWT',
    'A socket carries a guess to the game engine and brings the new score back to the room.',
    'bhejafry',
  ],
  [
    'Data',
    'PostgreSQL, MySQL, Redis, MongoDB, Prisma',
    'I used a relational schema to connect students, achievements and verification records.',
    'sams',
  ],
  [
    'Tools & infrastructure',
    'Git, Docker, MinIO, Linux, Postman',
    'Docker packages the game services. MinIO stores the media used by the trivia app.',
    'bhejafry',
  ],
  [
    'Browser APIs',
    'Web Workers, IndexedDB, offline caching',
    'I separated CSV processing from the editor and stored reusable workflow settings in the browser.',
    'rowtwine',
  ],
  [
    'Machine learning',
    'Keras, TensorFlow, OpenCV, YOLO, NumPy, Pandas',
    'I connected a convolutional classifier to a Streamlit interface so a single leaf image can go through the prediction pipeline.',
    'plant-disease-cnn',
  ],
]
export default function Developer() {
  return (
    <section className="block about" id="specs-section">
      <Chapter index="05">About me</Chapter>
      <h2 className="headline">
        The developer<span>.</span>
      </h2>
      <div className="profile">
        <figure>
          <Image
            width={860}
            height={1075}
            sizes="(max-width:820px) 85vw, 35vw"
            src="/yash.webp"
            alt="Yash Bhardwaj"
          />
          <figcaption className="mono between">
            <span>Yash Bhardwaj</span>
            <span>Hisar, India</span>
          </figcaption>
        </figure>
        <div className="bio">
          <h3>I like the part between a click and what happens next.</h3>
          <p>
            For a trivia player, that might be a score that changes before anyone else can guess. For
            someone working with a private file, it’s knowing where the rows go. I’m Yash, a software
            developer from Hisar studying IT in New Delhi. I’m looking for roles in software engineering
            and applied AI.
          </p>
          <ol>
            {experience.map(([date, title, description]) => (
              <li key={title}>
                <time className="mono">{date}</time>
                <h4>{title}</h4>
                <p>{description}</p>
              </li>
            ))}
          </ol>
          <AcademicGrowthChart />
        </div>
      </div>
      <div className="skills">
        <div>
          <h3>Skills in practice</h3>
          <p>
            I’ve solved 350+ data structure and algorithm problems across competitive programming
            platforms.
          </p>
          <div className="practice">
            {Object.entries(practice).map(([name, url]) => (
              <a key={name} className="link" href={url}>
                {name}
                <Arrow />
              </a>
            ))}
          </div>
        </div>
        <div>
          {skills.map(([name, list, example, slug]) => {
            const project = projectFor(slug)
            return (
              <details key={name} name="skill">
                <summary>
                  {name}
                  <small>{list}</small>
                </summary>
                <p>{example}</p>
                <Link href={casePath(project)}>
                  {project.name}
                  <Arrow />
                </Link>
              </details>
            )
          })}
        </div>
      </div>
    </section>
  )
}
