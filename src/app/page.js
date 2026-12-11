"use client"

import { useEffect, useRef, useState, useCallback } from 'react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import CustomCursor from '@/components/CustomCursor'
import Preloader from '@/components/Preloader'
import AcademicGrowthChart from '@/components/AcademicGrowthChart'
import { AudioController, SoundToggleButton } from '@/components/AudioController'
import { soundEngine } from '@/lib/soundEngine'
import { useStore } from '@/store/useStore'

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger)
}

const FluidBackground = dynamic(() => import('@/components/FluidBackground'), {
  ssr: false,
  loading: () => <div className="fixed inset-0 bg-[#010103] z-[-1]" />,
})

// ============================================================================
// PORTFOLIO DATA
// ============================================================================

const PROJECTS_DATA = [
  {
    id: '01',
    title: 'BhejaFry',
    subtitle: 'REAL-TIME MULTIPLAYER ENGINE',
    description:
      'Real-time multiplayer trivia application. Engineered with robust WebSockets for live leaderboards and zero-latency state synchronization across distributed clients.',
    tech: ['React.js', 'Node.js', 'Socket.io', 'PostgreSQL', 'Prisma', 'Redis', 'Docker'],
    link: 'https://bhejafry.fun',
    metrics: { deployment: 'Docker / MinIO', latency: '<50ms', db: 'PostgreSQL' },
  },
  {
    id: '02',
    title: 'Yash.Album',
    subtitle: 'CREATIVE MEDIA PLATFORM',
    description:
      'A dark-themed social media matrix specifically engineered for photographers. Features heavy image processing via Cloudinary and Sharp, with complex global state managed by Redux Toolkit.',
    tech: ['React', 'Node.js', 'Express', 'MongoDB', 'Redux', 'Tailwind'],
    link: 'https://yash-album.onrender.com/',
    metrics: { state: 'Redux Toolkit', cdn: 'Cloudinary', stack: 'MERN' },
  },
  {
    id: '03',
    title: 'Foggy Vehicle Detect',
    subtitle: 'COMPUTER VISION PIPELINE',
    description:
      'Custom image dehazing algorithms and dataset processing pipelines to detect and draw bounding boxes on weather-degraded video feeds.',
    tech: ['Python', 'OpenCV', 'Pandas', 'NumPy'],
    link: 'https://github.com/bhardwajjyash',
    metrics: { algo: 'Custom Dehaze', arrays: 'NumPy', visuals: 'OpenCV' },
  },
  {
    id: '04',
    title: 'Plant Disease CNN',
    subtitle: 'DEEP NEURAL ARCHITECTURE',
    description:
      'Convolutional Neural Network built from scratch to classify plant diseases from leaf imagery, served via a Streamlit interface.',
    tech: ['TensorFlow', 'Keras', 'OpenCV', 'Streamlit'],
    link: 'https://plant-disease-recognition-by-bhardwajjyash.streamlit.app/',
    metrics: { architecture: 'CNN', serving: 'Streamlit', accuracy: 'High' },
  },
  {
    id: '05',
    title: 'SAMS Portal',
    subtitle: 'INSTITUTIONAL ARCHITECTURE',
    description:
      'Student Achievement Management System engineered for the Bhagwan Parshuram Institute of Technology. A structural digitization of academic tracking with secure navigation layouts.',
    tech: ['Next.js', 'MySQL', 'Prisma ORM', 'Cloudinary'],
    link: 'https://bpit-portal.vercel.app/',
    metrics: { client: 'BPIT Dept', auth: 'Role-Based', type: 'Full-Stack' },
  },
]

const SKILL_GROUPS = [
  {
    category: 'Full-Stack & WebGL',
    items: ['JavaScript', 'React.js', 'Next.js', 'Node.js', 'Express.js', 'WebGL'],
  },
  {
    category: 'Data, Infra & OS',
    items: ['PostgreSQL', 'MongoDB', 'Prisma ORM', 'Redis', 'Docker', 'Linux Mint'],
  },
  {
    category: 'Languages & Applied AI',
    items: ['C++', 'Python', 'TensorFlow', 'OpenCV'],
  },
]

const NAV_SECTIONS = [
  { id: 'hero-section', code: '00', label: 'Index' },
  { id: 'work-section', code: '01', label: 'Work' },
  { id: 'specs-section', code: '02', label: 'Profile' },
  { id: 'contact-section', code: '03', label: 'Contact' },
]

// ============================================================================
// DEVELOPER TERMINAL COMPONENT
// ============================================================================

const DeveloperTerminal = () => {
  const [typedText, setTypedText] = useState('')
  const [showOutput, setShowOutput] = useState(false)
  const [history, setHistory] = useState([])
  const [input, setInput] = useState('')
  const inputRef = useRef(null)

  const fullCommand = 'cat contact_links.json'

  useEffect(() => {
    let currentText = ''
    let currentIndex = 0
    let typeInterval = null

    const trigger = ScrollTrigger.create({
      trigger: '#terminal-section',
      start: 'top 75%',
      once: true,
      onEnter: () => {
        typeInterval = setInterval(() => {
          if (currentIndex < fullCommand.length) {
            currentText += fullCommand[currentIndex]
            setTypedText(currentText)
            currentIndex++
          } else {
            clearInterval(typeInterval)
            setTimeout(() => {
              setShowOutput(true)
            }, 300)
          }
        }, 70)
      },
    })

    return () => {
      trigger.kill()
      if (typeInterval) clearInterval(typeInterval)
    }
  }, [])

  const runCommand = useCallback((rawCmd) => {
    const cmd = rawCmd.trim()
    const cmdLower = cmd.toLowerCase()

    if (cmdLower === 'clear') {
      soundEngine.playClick()
      setHistory([])
      setInput('')
      return
    }

    let response = ''
    let isSuccess = false

    if (cmdLower === 'wget resume.pdf' || cmdLower === 'download resume.pdf' || cmdLower === 'get resume') {
      isSuccess = true
      response = '200 OK · Downloading Yash_Bhardwaj_Resume.pdf...'
      const link = document.createElement('a')
      link.href = '/resume.pdf'
      link.download = 'Yash_Bhardwaj_Resume.pdf'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } else if (cmdLower === 'whoami') {
      isSuccess = true
      response = 'Yash Bhardwaj · B.Tech IT (8.16 CGPA) · Full-Stack & Applied AI Engineer'
    } else if (cmdLower === 'help') {
      isSuccess = true
      response = 'Available commands: wget resume.pdf | whoami | clear'
    } else if (cmd !== '') {
      response = `bash: ${cmd}: command not found. Type "help" for available commands.`
    }

    if (cmd !== '') {
      soundEngine.playTerminalResult(isSuccess)
    }

    setHistory((prev) => [...prev, { cmd, response, isSuccess }])
    setInput('')
    setTimeout(() => inputRef.current?.focus(), 40)
  }, [])

  const handleCommand = (e) => {
    if (e.key === 'Enter') {
      runCommand(input)
    } else if (e.key.length === 1 || e.key === 'Backspace') {
      soundEngine.playKeystroke()
    }
  }

  const socialLinks = [
    { label: 'GitHub', value: 'github.com/bhardwajjyash', href: 'https://github.com/bhardwajjyash' },
    { label: 'LinkedIn', value: 'linkedin.com/in/bhardwajjyash', href: 'https://linkedin.com/in/bhardwajjyash' },
    { label: 'Instagram', value: '@bhardwajj_yash', href: 'https://instagram.com/bhardwajj_yash' },
  ]

  const cpLinks = [
    { label: 'LeetCode', value: 'leetcode.com/u/bhardwajj_yash', href: 'https://leetcode.com/u/bhardwajj_yash' },
    { label: 'Codeforces', value: 'codeforces.com/profile/bhardwajjyash', href: 'https://codeforces.com/profile/bhardwajjyash' },
    { label: 'AtCoder', value: 'atcoder.jp/users/bhardwajj_yash', href: 'https://atcoder.jp/users/bhardwajj_yash' },
    { label: 'CodeChef', value: 'codechef.com/users/bhardwajj_yash', href: 'https://www.codechef.com/users/bhardwajj_yash' },
  ]

  return (
    <div
      id="terminal-section"
      className="w-full max-w-3xl mx-auto terminal-window mt-10 cursor-text pointer-events-auto shadow-2xl relative z-50 bg-[#0d1017]/95 backdrop-blur-xl border border-white/10 rounded-lg overflow-hidden"
      onClick={() => inputRef.current?.focus()}
    >
      <div className="terminal-header pointer-events-none bg-[#121620] px-4 py-3 flex items-center justify-between border-b border-white/5">
        <div className="flex items-center">
          <div className="w-3 h-3 rounded-full bg-red-500/90 mr-2" />
          <div className="w-3 h-3 rounded-full bg-yellow-500/90 mr-2" />
          <div className="w-3 h-3 rounded-full bg-green-500/90 mr-2" />
          <span className="font-mono text-[10px] text-gray-400 ml-3">yash@linux-mint: ~</span>
        </div>
        <span className="font-mono text-[9px] text-white/35 uppercase tracking-widest">bash</span>
      </div>

      <div className="p-6 font-mono text-xs sm:text-sm md:text-base text-gray-300 min-h-[300px] flex flex-col">
        <div className="flex items-center mb-4 pointer-events-none">
          <span className="text-emerald-400 mr-2">yash@linux-mint:~$</span>
          <span>{typedText}</span>
          {!showOutput && <span className="terminal-cursor inline-block w-2 h-4 bg-cyan-400 ml-1 animate-pulse" />}
        </div>

        {showOutput && (
          <div className="flex flex-col gap-4 w-full">
            <div className="text-cyan-400 flex flex-col gap-2 pl-4 border-l border-white/15 ml-2">
              <span className="text-gray-400 pointer-events-none">{'{'}</span>

              {socialLinks.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white flex items-center magnetic cursor-none pointer-events-auto w-max transition-colors"
                  data-strength="0.2"
                >
                  <span className="text-pink-400 w-28">{`"${item.label}":`}</span>
                  <span className="text-emerald-300">{`"${item.value}",`}</span>
                </a>
              ))}

              <div className="mt-2 pt-2 border-t border-white/10 border-dashed w-3/4 pointer-events-none" />
              <span className="text-gray-500 text-xs pointer-events-none">Competitive Programming</span>

              {cpLinks.map((item, idx) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white flex items-center magnetic cursor-none pointer-events-auto w-max transition-colors"
                  data-strength="0.2"
                >
                  <span className="text-pink-400 w-28">{`"${item.label}":`}</span>
                  <span className="text-emerald-300">
                    {idx < cpLinks.length - 1 ? `"${item.value}",` : `"${item.value}"`}
                  </span>
                </a>
              ))}

              <span className="text-gray-400 pointer-events-none">{'}'}</span>
            </div>

            {history.map((h, i) => (
              <div key={i} className="flex flex-col mt-1 pointer-events-none">
                <div className="flex items-center text-gray-300">
                  <span className="text-emerald-400 mr-2 whitespace-nowrap">yash@linux-mint:~$</span>
                  <span>{h.cmd}</span>
                </div>
                {h.response && (
                  <span className={`ml-2 mt-1 text-xs sm:text-sm ${h.isSuccess ? 'text-cyan-400' : 'text-rose-400'}`}>
                    {h.response}
                  </span>
                )}
              </div>
            ))}

            <div className="flex flex-col mt-3 border-t border-white/10 pt-4 gap-3">
              <div className="flex flex-wrap items-center gap-2 text-[10px]">
                <span className="text-white/40 uppercase tracking-widest pointer-events-none">Quick run:</span>
                {['wget resume.pdf', 'whoami', 'help', 'clear'].map((cmd) => (
                  <button
                    key={cmd}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      runCommand(cmd)
                    }}
                    className="px-2.5 py-1 rounded-xs border border-cyan-400/25 bg-cyan-400/5 text-cyan-300 hover:bg-cyan-400 hover:text-black transition-colors cursor-none"
                  >
                    {cmd}
                  </button>
                ))}
              </div>

              <div className="flex items-center text-gray-300 w-full relative">
                <span className="text-emerald-400 mr-2 whitespace-nowrap pointer-events-none">yash@linux-mint:~$</span>
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleCommand}
                  placeholder="type a command..."
                  className="bg-transparent border-none outline-none text-white placeholder:text-white/25 w-full flex-1 font-mono caret-cyan-400 focus:ring-0 p-0 m-0 relative z-50 pointer-events-auto"
                  autoComplete="off"
                  spellCheck="false"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ============================================================================
// MAIN SYSTEM COMPONENT
// ============================================================================

export default function Home() {
  const containerRef = useRef(null)
  const horizontalSectionRef = useRef(null)
  const horizontalScrollRef = useRef(null)
  const modalRef = useRef(null)
  const modalScrollAreaRef = useRef(null)

  const macAssemblyRef = useRef(null)
  const macLidRef = useRef(null)
  const projectRefs = useRef([])
  const dragRef = useRef({ isDragging: false, startX: 0, startY: 0, rotX: 5, rotY: 0, hasMoved: false })
  const resetButtonRef = useRef(null)

  const [activeProject, setActiveProject] = useState(null)
  const [modalMounted, setModalMounted] = useState(false)
  const [showIframe, setShowIframe] = useState(false)
  const [activeSection, setActiveSection] = useState('hero-section')
  const [scrollProgress, setScrollProgress] = useState(0)
  const [horizontalProgress, setHorizontalProgress] = useState(0)
  const [activeProjectIndex, setActiveProjectIndex] = useState(0)
  const [localTime, setLocalTime] = useState('')

  const isLoading = useStore((state) => state.isLoading)

  // Live IST clock for editorial header
  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).format(new Date())
        setLocalTime(`${formatted} IST`)
      } catch {
        setLocalTime('')
      }
    }
    updateClock()
    const timer = setInterval(updateClock, 30000)
    return () => clearInterval(timer)
  }, [])

  const scrollToSection = useCallback((id) => {
    const el = document.getElementById(id)
    if (!el) return
    soundEngine.playSectionJump()
    if (window.lenis) {
      window.lenis.scrollTo(el, { duration: 1.25 })
    } else {
      el.scrollIntoView({ behavior: 'smooth' })
    }
  }, [])

  const handleCardTilt = useCallback((e, el) => {
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2
    el.style.setProperty('--spot-x', `${e.clientX - rect.left}px`)
    el.style.setProperty('--spot-y', `${e.clientY - rect.top}px`)
    gsap.to(el, {
      rotateY: x * 6,
      rotateX: -y * 6,
      duration: 0.45,
      ease: 'power3.out',
      transformPerspective: 1400,
    })
  }, [])

  const resetCardTilt = useCallback((el) => {
    if (!el) return
    gsap.to(el, { rotateY: 0, rotateX: 0, duration: 0.75, ease: 'elastic.out(1, 0.45)' })
  }, [])

  const handleMagnetic = useCallback((e, el) => {
    if (!el) return
    const strength = parseFloat(el.getAttribute('data-strength') || '0.35')
    const rect = el.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2
    gsap.to(el, {
      x: (e.clientX - centerX) * strength,
      y: (e.clientY - centerY) * strength,
      duration: 0.4,
      ease: 'power3.out',
    })
  }, [])

  const resetMagnetic = useCallback((el) => {
    if (!el) return
    gsap.to(el, { x: 0, y: 0, duration: 0.75, ease: 'elastic.out(1, 0.45)' })
  }, [])

  const openProject = useCallback((project) => {
    soundEngine.playModalOpen()
    document.body.style.overflow = 'hidden'
    if (window.lenis) window.lenis.stop()
    setShowIframe(false)
    setActiveProject(project)
    setModalMounted(true)
  }, [])

  const closeProject = useCallback(() => {
    soundEngine.playModalClose()
    setShowIframe(false)
    const tl = gsap.timeline({
      onComplete: () => {
        setActiveProject(null)
        setModalMounted(false)
        document.body.style.overflow = ''
        if (window.lenis) window.lenis.start()
      },
    })

    tl.to('.modal-data-reveal', { y: 20, opacity: 0, duration: 0.35, stagger: 0.04, ease: 'power2.in' })
    tl.to(macLidRef.current, { rotationX: -90, duration: 0.7, ease: 'power3.inOut' }, '-=0.2')
    tl.to(macAssemblyRef.current, { z: -4000, rotationY: 720, scale: 0.1, opacity: 0, duration: 1.2, ease: 'expo.inOut' }, '-=0.35')
    tl.to(modalRef.current, { opacity: 0, pointerEvents: 'none', duration: 0.5 }, '-=0.7')
  }, [])

  // Single clean timeline for 3D MacBook Modal reveal + Escape key support
  useEffect(() => {
    if (!modalMounted || !macAssemblyRef.current || !macLidRef.current) return

    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeProject()
    }
    window.addEventListener('keydown', onKeyDown)

    const tl = gsap.timeline()
    gsap.set(macLidRef.current, { rotationX: -90 })
    gsap.set('#boot-loader', { width: '0%' })

    tl.fromTo(
      modalRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 0.5, ease: 'power2.inOut' }
    )
    tl.fromTo(
      macAssemblyRef.current,
      { z: -5000, rotationY: -1080, rotationX: 15, rotationZ: -10, scale: 0.05, opacity: 0 },
      {
        z: 0,
        rotationY: 0,
        rotationX: 5,
        rotationZ: 0,
        scale: 1,
        opacity: 1,
        duration: 2.1,
        ease: 'power4.out',
        onComplete: () => {
          dragRef.current.rotY = 0
          dragRef.current.rotX = 5
          dragRef.current.hasMoved = false
        },
      },
      '-=0.35'
    )
    tl.to(macLidRef.current, { rotationX: 0, duration: 1.2, ease: 'power3.inOut' }, '-=0.2')
    tl.to('#boot-loader', { width: '100%', duration: 0.9, ease: 'power2.inOut' })
    tl.add(() => setShowIframe(true))
    tl.fromTo('.modal-data-reveal', { y: 32, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.08, ease: 'power3.out' }, '+=0.15')

    return () => {
      window.removeEventListener('keydown', onKeyDown)
      tl.kill()
    }
  }, [modalMounted, closeProject])

  const handlePointerDown = (e) => {
    if (e.target.closest('.mac-screen-face') || e.target.closest('button')) return
    dragRef.current.isDragging = true
    dragRef.current.startX = e.clientX
    dragRef.current.startY = e.clientY
  }

  const handlePointerMove = (e) => {
    if (!dragRef.current.isDragging || !macAssemblyRef.current) return
    const dx = e.clientX - dragRef.current.startX
    const dy = e.clientY - dragRef.current.startY
    dragRef.current.startX = e.clientX
    dragRef.current.startY = e.clientY

    dragRef.current.rotY += dx * 0.4
    dragRef.current.rotX -= dy * 0.4
    dragRef.current.rotX = Math.max(-20, Math.min(45, dragRef.current.rotX))

    gsap.to(macAssemblyRef.current, {
      rotationY: dragRef.current.rotY,
      rotationX: dragRef.current.rotX,
      duration: 0.45,
      ease: 'power2.out',
    })

    if (!dragRef.current.hasMoved && (Math.abs(dragRef.current.rotY) > 3 || Math.abs(dragRef.current.rotX - 5) > 3)) {
      dragRef.current.hasMoved = true
      gsap.to(resetButtonRef.current, { opacity: 1, pointerEvents: 'auto', duration: 0.3 })
    }
  }

  const resetLaptopPosition = () => {
    soundEngine.playClick()
    dragRef.current.rotY = 0
    dragRef.current.rotX = 5
    dragRef.current.hasMoved = false
    gsap.to(macAssemblyRef.current, { rotationY: 0, rotationX: 5, duration: 0.75, ease: 'power3.out' })
    gsap.to(resetButtonRef.current, { opacity: 0, pointerEvents: 'none', duration: 0.3 })
  }

  const handlePointerUp = () => {
    dragRef.current.isDragging = false
  }

  // Global scroll triggers, horizontal archive, section tracking, and clean magnetic listeners
  useEffect(() => {
    const cleanups = []

    const ctx = gsap.context(() => {
      if (horizontalScrollRef.current && horizontalSectionRef.current) {
        gsap.to(horizontalScrollRef.current, {
          x: () => -(horizontalScrollRef.current.scrollWidth - window.innerWidth),
          ease: 'none',
          scrollTrigger: {
            trigger: horizontalSectionRef.current,
            start: 'top top',
            end: () => `+=${horizontalScrollRef.current.scrollWidth}`,
            scrub: 1,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              setHorizontalProgress(self.progress)
              const idx = Math.min(
                PROJECTS_DATA.length - 1,
                Math.floor(self.progress * PROJECTS_DATA.length)
              )
              setActiveProjectIndex(idx)
            },
          },
        })
      }

      gsap.utils.toArray('.hud-reveal').forEach((item) => {
        gsap.fromTo(
          item,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 1.0,
            ease: 'power3.out',
            scrollTrigger: { trigger: item, start: 'top 86%', once: true },
          }
        )
      })

      NAV_SECTIONS.forEach(({ id }) => {
        const el = document.getElementById(id)
        if (!el) return
        ScrollTrigger.create({
          trigger: el,
          start: 'top 45%',
          end: 'bottom 45%',
          onEnter: () => setActiveSection(id),
          onEnterBack: () => setActiveSection(id),
        })
      })

      ScrollTrigger.create({
        trigger: document.documentElement,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => setScrollProgress(self.progress),
      })

      const interactives = document.querySelectorAll('.magnetic')
      interactives.forEach((el) => {
        const onMove = (e) => handleMagnetic(e, el)
        const onLeave = () => resetMagnetic(el)
        el.addEventListener('mousemove', onMove)
        el.addEventListener('mouseleave', onLeave)
        cleanups.push(() => {
          el.removeEventListener('mousemove', onMove)
          el.removeEventListener('mouseleave', onLeave)
        })
      })
    }, containerRef)

    return () => {
      cleanups.forEach((fn) => fn())
      ctx.revert()
    }
  }, [handleMagnetic, resetMagnetic])

  useEffect(() => {
    if (isLoading) return
    const ctx = gsap.context(() => {
      const chars = gsap.utils.toArray('.hero-char')
      gsap.fromTo(
        chars,
        { opacity: 0, scale: 1.35, filter: 'blur(12px)', y: 40 },
        { opacity: 1, scale: 1, filter: 'blur(0px)', y: 0, duration: 1.5, stagger: 0.04, ease: 'expo.out' }
      )
      gsap.fromTo('.hud-line', { scaleX: 0 }, { scaleX: 1, duration: 1.3, ease: 'expo.inOut', delay: 0.65 })
      gsap.fromTo('.hero-data', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1.0, stagger: 0.09, ease: 'power3.out', delay: 1.0 })
      gsap.fromTo('.nav-item', { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out', delay: 1.35 })
    }, containerRef)
    return () => ctx.revert()
  }, [isLoading])

  return (
    <main ref={containerRef} className="relative w-full min-h-screen font-sans bg-transparent text-white overflow-hidden pointer-events-none">
      <AudioController />
      <CustomCursor />
      <div className="film-grain" aria-hidden="true" />

      {/* 3D BACKGROUND ENGINE */}
      <FluidBackground />
      <Preloader />

      {/* TOP SCROLL PROGRESS HAIRLINE */}
      <div className="fixed top-0 left-0 right-0 h-[2px] z-50 pointer-events-none bg-white/5">
        <div
          className="h-full bg-cyan-400 shadow-[0_0_10px_#00f0ff] transition-[width] duration-75 ease-out"
          style={{ width: `${Math.round(scrollProgress * 100)}%` }}
        />
      </div>

      {/* TOP EDITORIAL NAVIGATION */}
      <header className="fixed top-0 left-0 w-full px-6 py-4 md:px-10 flex justify-between items-center z-40 glass-header pointer-events-auto">
        <button
          type="button"
          onClick={() => scrollToSection('hero-section')}
          className="nav-item flex items-center gap-3.5 text-left cursor-none group"
        >
          <div className="relative w-9 h-9 rounded-full overflow-hidden ring-1 ring-white/25 group-hover:ring-cyan-400/70 transition-all shrink-0 bg-[#0a0e17]">
            <Image
              src="/image.png"
              alt="Yash Bhardwaj"
              fill
              sizes="36px"
              className="object-cover object-top contrast-[1.05]"
            />
            <span className="absolute bottom-0 right-0 w-2 h-2 bg-cyan-400 rounded-full ring-2 ring-[#020308] shadow-[0_0_8px_#00f0ff]" />
          </div>
          <div className="flex flex-col">
            <span className="font-display font-bold text-xs sm:text-sm tracking-[0.24em] uppercase text-white">
              Yash Bhardwaj
            </span>
            <span className="font-mono text-[9px] tracking-[0.22em] text-white/45 uppercase">
              Full-Stack & AI Engineer
            </span>
          </div>
        </button>

        <nav className="nav-item hidden md:flex items-center gap-8" aria-label="Primary navigation">
          {NAV_SECTIONS.slice(1).map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => scrollToSection(sec.id)}
              data-active={activeSection === sec.id}
              className={`nav-link-underline font-mono text-[10px] tracking-[0.25em] uppercase transition-colors cursor-none ${
                activeSection === sec.id ? 'text-cyan-400' : 'text-white/60 hover:text-white'
              }`}
            >
              <span className="text-white/30 mr-1.5">{sec.code}</span>
              {sec.label}
            </button>
          ))}
        </nav>

        <div className="nav-item flex items-center gap-3 sm:gap-4">
          <span className="font-mono text-[9px] tracking-[0.2em] text-white/45 uppercase hidden lg:inline-block tabular-nums">
            {localTime ? `HISAR · ${localTime}` : '29.15° N · 75.72° E'}
          </span>
          <SoundToggleButton />
          <a
            href="/resume.pdf"
            download="Yash_Bhardwaj_Resume.pdf"
            onClick={() => soundEngine.playClick()}
            className="magnetic font-mono text-[10px] tracking-[0.2em] text-cyan-400 uppercase border border-cyan-400/45 px-4 sm:px-5 py-2 hover:bg-cyan-400 hover:text-black transition-all duration-300 rounded-xs cursor-none shadow-[0_0_16px_rgba(0,240,255,0.12)]"
          >
            Resume ↗
          </a>
        </div>
      </header>

      {/* RIGHT-EDGE SECTION TELEMETRY RAIL */}
      <aside
        aria-label="Section progress"
        className="fixed right-5 top-1/2 -translate-y-1/2 z-40 hidden lg:flex flex-col items-end gap-4 pointer-events-auto"
      >
        {NAV_SECTIONS.map((sec) => {
          const isCurrent = activeSection === sec.id
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => scrollToSection(sec.id)}
              className="group flex items-center gap-3 cursor-none py-0.5"
              aria-label={`Jump to ${sec.label}`}
            >
              <span
                className={`font-mono text-[9px] tracking-[0.22em] uppercase transition-all duration-300 ${
                  isCurrent
                    ? 'opacity-100 text-cyan-400 translate-x-0'
                    : 'opacity-0 group-hover:opacity-80 text-white/60 translate-x-1 group-hover:translate-x-0'
                }`}
              >
                {sec.label}
              </span>
              <span
                className={`block transition-all duration-300 rounded-full ${
                  isCurrent
                    ? 'w-5 h-[2px] bg-cyan-400 shadow-[0_0_8px_#00f0ff]'
                    : 'w-2 h-[2px] bg-white/25 group-hover:w-3.5 group-hover:bg-white/65'
                }`}
              />
            </button>
          )
        })}
      </aside>

      {/* 3D PROJECT MODAL */}
      <div
        ref={modalRef}
        className={`fixed inset-0 z-[100] glass-modal flex flex-col items-center opacity-0 ${
          modalMounted ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        {activeProject && (
          <>
            <button
              onClick={closeProject}
              aria-label="Close project preview"
              className="absolute top-6 right-6 md:top-10 md:right-10 z-[110] w-12 h-12 md:w-14 md:h-14 rounded-full border border-cyan-400/50 bg-[#010103]/90 backdrop-blur-md flex items-center justify-center magnetic hover:bg-cyan-400 hover:text-black transition-colors cursor-none shadow-[0_0_20px_rgba(34,211,238,0.25)] pointer-events-auto"
            >
              <span className="font-mono text-lg pointer-events-none">✕</span>
            </button>

            <button
              ref={resetButtonRef}
              onClick={resetLaptopPosition}
              className="absolute top-6 left-6 md:top-10 md:left-10 z-[110] px-5 py-3 rounded-full border border-cyan-400/50 bg-[#010103]/90 backdrop-blur-md flex items-center justify-center hover:bg-cyan-400 hover:text-black transition-colors cursor-none shadow-[0_0_20px_rgba(34,211,238,0.25)] opacity-0 pointer-events-none"
            >
              <span className="font-mono text-xs uppercase pointer-events-none tracking-widest text-cyan-400">
                Reset View
              </span>
            </button>
          </>
        )}

        <div
          ref={modalScrollAreaRef}
          data-lenis-prevent="true"
          className="w-full h-full overflow-y-auto overflow-x-hidden px-4 py-24 md:py-16 flex flex-col items-center"
        >
          {activeProject && (
            <div className="w-full max-w-[1000px] flex flex-col items-center mt-10 md:mt-24 pb-32">
              <div
                className="mac-scene cursor-grab active:cursor-grabbing pointer-events-auto"
                data-cursor="DRAG"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
              >
                <div ref={macAssemblyRef} className="mac-assembly">
                  <div className="mac-base">
                    <div className="mac-keyboard" />
                    <div className="mac-trackpad" />
                    <div className="mac-lip" />
                  </div>
                  <div ref={macLidRef} className="mac-lid">
                    <div className="mac-back-face">
                      <svg className="mac-apple-logo" viewBox="0 0 384 512" fill="currentColor">
                        <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
                      </svg>
                    </div>
                    <div className="mac-screen-face pointer-events-auto">
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-6 bg-[#000] border-x border-b border-[#1a1a1a] rounded-b-xl z-30 flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-[#111] border border-white/10 flex items-center justify-center">
                          <div className="w-[2px] h-[2px] rounded-full bg-blue-500/80 shadow-[0_0_5px_#3b82f6]" />
                        </div>
                      </div>

                      <div
                        className={`absolute inset-0 bg-[#050505] z-20 flex flex-col items-center justify-center transition-opacity duration-500 ${
                          showIframe ? 'opacity-0 pointer-events-none' : 'opacity-100'
                        }`}
                      >
                        <svg className="w-16 h-16 text-white mb-10" viewBox="0 0 384 512" fill="currentColor">
                          <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
                        </svg>
                        <div className="w-48 h-1.5 bg-white/20 rounded-full overflow-hidden">
                          <div id="boot-loader" className="h-full bg-white w-0" />
                        </div>
                      </div>

                      <div
                        className={`absolute inset-0 z-10 bg-white transition-opacity duration-500 ${
                          showIframe ? 'opacity-100' : 'opacity-0 pointer-events-none'
                        }`}
                      >
                        {activeProject.link.includes('github.com') ? (
                          <div className="w-full h-full flex flex-col items-center justify-center bg-[#0d1117] text-white p-6 text-center">
                            <svg className="w-16 h-16 mb-4 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
                              <path
                                fillRule="evenodd"
                                clipRule="evenodd"
                                d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                              />
                            </svg>
                            <h2 className="text-xl font-bold font-display mb-2">{activeProject.title}</h2>
                            <p className="text-xs text-gray-400 font-mono mb-8 px-4 leading-loose">
                              GitHub restricts iframe embedding for repository security.
                              <br />
                              Open the source repository directly below.
                            </p>
                            <a
                              href={activeProject.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-6 py-3 bg-[#238636] hover:bg-[#2ea043] rounded-md text-sm font-bold transition-colors shadow-lg cursor-none magnetic"
                            >
                              View Repository ↗
                            </a>
                          </div>
                        ) : (
                          <iframe
                            key={activeProject.id}
                            src={
                              activeProject.link.includes('streamlit.app')
                                ? activeProject.link.replace(/\/$/, '') + '/?embed=true'
                                : activeProject.link
                            }
                            className="w-full h-full bg-white"
                            frameBorder="0"
                            allowFullScreen
                            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-downloads"
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="w-full mt-32 md:mt-24 glass-panel hud-corners p-8 md:p-12 flex flex-col md:flex-row justify-between items-start gap-10 border border-cyan-400/25 modal-data-reveal opacity-0 pointer-events-auto">
                <div className="w-full md:w-2/3">
                  <div className="flex items-center gap-4 mb-4">
                    <span className="font-mono text-xs tracking-[0.3em] text-cyan-400 uppercase">{activeProject.id}</span>
                    <div className="w-12 h-px bg-cyan-400/50" />
                    <span className="font-mono text-xs tracking-widest text-white/60 uppercase">{activeProject.subtitle}</span>
                  </div>
                  <h2 className="font-display text-4xl md:text-5xl font-bold uppercase tracking-wider text-glow-cyan text-white">
                    {activeProject.title}
                  </h2>
                  <p className="font-mono text-sm text-white/75 max-w-2xl mt-6 leading-loose border-l-2 border-cyan-400/50 pl-6">
                    {activeProject.description}
                  </p>

                  <div className="flex flex-wrap gap-8 mt-8 pt-6 border-t border-white/10">
                    {Object.entries(activeProject.metrics).map(([key, val]) => (
                      <div key={key} className="flex flex-col">
                        <span className="font-mono text-[9px] text-white/40 uppercase mb-1 tracking-widest">{key}</span>
                        <span className="font-mono text-lg text-cyan-400">{val}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="w-full md:w-1/3 flex flex-col gap-4">
                  <h4 className="font-mono text-[10px] tracking-widest text-white/45 uppercase border-b border-white/15 pb-2">
                    Tech Stack
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {activeProject.tech.map((t) => (
                      <span
                        key={t}
                        className="font-mono text-[10px] tracking-widest uppercase border border-cyan-400/25 px-3.5 py-1.5 bg-cyan-400/5 text-cyan-300"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <a
                    href={activeProject.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 font-mono text-xs tracking-widest text-center border border-cyan-400 text-cyan-400 py-4 hover:bg-cyan-400 hover:text-black transition-all cursor-none magnetic"
                    data-strength="0.2"
                  >
                    OPEN LIVE PROJECT ↗
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* FOREGROUND PAGE LAYERS (pointer-events-none so WebGL Earth/ISS stays interactive in open areas) */}
      <div className="w-full pointer-events-none">
        {/* 00 · HERO SECTION */}
        <section
          id="hero-section"
          className="relative z-[5] h-screen w-full flex flex-col justify-center items-center px-4 sm:px-6 overflow-hidden"
        >
          <div className="text-center relative">
            <h1 className="font-display font-black text-[15vw] sm:text-[12vw] md:text-[9vw] leading-[0.9] tracking-tighter uppercase text-white drop-shadow-2xl flex flex-col sm:flex-row items-center justify-center">
              <div className="flex">
                {'YASH'.split('').map((c, i) => (
                  <span key={`y-${i}`} className="hero-char inline-block">
                    {c}
                  </span>
                ))}
              </div>
              <span className="hero-char hidden sm:inline-block w-4 md:w-8">&nbsp;</span>
              <div className="flex">
                {'BHARDWAJ'.split('').map((c, i) => (
                  <span key={`b-${i}`} className="hero-char inline-block">
                    {c}
                  </span>
                ))}
              </div>
            </h1>
            <div className="flex items-center justify-center gap-3 sm:gap-6 mt-4 sm:mt-6 w-full">
              <div className="hud-line h-px w-12 sm:w-24 bg-white/35 transform origin-right" />
              <p className="hero-data font-mono text-[10px] sm:text-xs md:text-sm tracking-[0.3em] sm:tracking-[0.5em] text-white/95 uppercase whitespace-nowrap drop-shadow-md">
                Full-Stack AI Engineer
              </p>
              <div className="hud-line h-px w-12 sm:w-24 bg-white/35 transform origin-left" />
            </div>
          </div>

          <div className="absolute bottom-10 left-4 sm:left-6 md:left-12 flex flex-col gap-3 sm:gap-3.5">
            <div className="hero-data flex flex-col">
              <span className="font-mono text-[9px] sm:text-[10px] tracking-[0.25em] text-white/50 uppercase">
                Academic Index
              </span>
              <div className="flex items-center gap-2 mt-1.5">
                <span className="font-display text-lg sm:text-xl font-bold text-white tabular-nums">8.16</span>
                <span className="font-mono text-[9px] text-cyan-400 uppercase tracking-widest border border-cyan-400/30 bg-cyan-400/10 px-2 py-0.5 rounded-xs">
                  CGPA · 9.00 Peak
                </span>
              </div>
            </div>
            <span className="hero-data font-mono text-[9px] sm:text-[10px] tracking-[0.22em] text-white/75 uppercase">
              B.Tech IT · BPIT, GGSIPU
            </span>
          </div>

          {/* Center Scroll Indicator */}
          <div
            className="hero-data absolute bottom-10 left-1/2 -translate-x-1/2 hidden md:flex flex-col items-center gap-2.5 transition-opacity duration-500"
            style={{ opacity: scrollProgress > 0.03 ? 0 : 1 }}
          >
            <span className="font-mono text-[8px] tracking-[0.35em] text-white/45 uppercase">Scroll</span>
            <div className="w-px h-8 bg-gradient-to-b from-cyan-400/80 to-transparent animate-pulse" />
          </div>

          <div className="absolute bottom-10 right-4 sm:right-6 md:right-12 max-w-[200px] sm:max-w-[280px] hero-data text-right md:text-left hidden sm:block">
            <p className="font-mono text-[9px] sm:text-[10px] uppercase leading-loose text-white/80">
              <span className="text-white font-bold border-b border-white/40 pb-1 inline-block mb-2 tracking-[0.2em]">
                Focus
              </span>
              <br />
              Architecting agentic AI systems, low-latency backends, and tactile WebGL interfaces.
            </p>
          </div>
        </section>

        {/* 01 · HORIZONTAL PROJECTS ARCHIVE */}
        <section
          id="work-section"
          ref={horizontalSectionRef}
          className="h-screen w-full overflow-hidden flex items-center relative z-20 border-y border-white/10 bg-[#020308]/45 pointer-events-none"
        >
          <div className="absolute top-16 sm:top-24 left-4 sm:left-6 md:left-12 z-30 flex items-center gap-4 sm:gap-6 hud-reveal">
            <span className="font-mono text-3xl sm:text-5xl text-cyan-400/35 tabular-nums">01</span>
            <div className="flex flex-col">
              <span className="font-mono text-[9px] sm:text-[10px] tracking-[0.35em] text-cyan-400 uppercase">
                Selected Work
              </span>
              <h2 className="font-display text-lg sm:text-2xl md:text-3xl tracking-widest uppercase text-white mt-1">
                Project Matrix
              </h2>
            </div>
          </div>

          <div
            ref={horizontalScrollRef}
            className="flex h-[65vh] sm:h-[74vh] items-center px-4 sm:px-6 md:px-24 gap-6 sm:gap-12 md:gap-20 w-max mt-12 pointer-events-auto"
          >
            {PROJECTS_DATA.map((project, i) => (
              <div
                key={project.id}
                ref={(el) => {
                  projectRefs.current[i] = el
                }}
                onClick={() => openProject(project)}
                data-cursor="VIEW"
                className={`w-[82vw] sm:w-[80vw] md:w-[56vw] h-full flex flex-col justify-center relative group cursor-none ${
                  i === PROJECTS_DATA.length - 1 ? 'mr-12 sm:mr-24' : ''
                }`}
                onMouseMove={(e) => handleCardTilt(e, projectRefs.current[i])}
                onMouseLeave={() => resetCardTilt(projectRefs.current[i])}
                style={{ transformStyle: 'preserve-3d' }}
              >
                <div className="w-full h-[62%] sm:h-[66%] glass-panel hud-corners spotlight-card rounded-sm relative flex flex-col p-5 sm:p-9 overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 sm:p-6 font-mono text-[9px] sm:text-[10px] text-white/35 tracking-[0.25em] pointer-events-none z-10">
                    {project.id} / 0{PROJECTS_DATA.length}
                  </div>

                  <div
                    className="relative z-10 flex flex-col h-full justify-between pointer-events-none"
                    style={{ transform: 'translateZ(50px)' }}
                  >
                    <div>
                      <span className="font-mono text-[9px] sm:text-[10px] tracking-[0.28em] text-cyan-400 uppercase mb-2 sm:mb-3 block">
                        {project.subtitle}
                      </span>
                      <h3 className="font-display font-bold text-2xl sm:text-4xl md:text-5xl lg:text-6xl text-white tracking-wider uppercase group-hover:text-cyan-400 transition-colors duration-500">
                        {project.title}
                      </h3>
                    </div>

                    <div className="flex justify-between items-end gap-6">
                      <p className="font-mono text-[10px] sm:text-xs text-white/70 max-w-md leading-relaxed border-l border-cyan-400/45 pl-4 hidden md:block">
                        {project.description}
                      </p>
                      <div className="flex items-center gap-2.5 border border-white/20 group-hover:border-cyan-400 bg-black/40 group-hover:bg-cyan-400 text-white/85 group-hover:text-black px-4 py-2.5 rounded-xs transition-all duration-300 shrink-0">
                        <span className="font-mono text-[10px] tracking-[0.2em] uppercase">Explore</span>
                        <span className="font-mono text-sm leading-none transition-transform duration-300 group-hover:translate-x-0.5">
                          ↗
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 sm:mt-6 flex flex-wrap gap-2 pointer-events-none">
                  {project.tech.map((t) => (
                    <span
                      key={t}
                      className="font-mono text-[8px] sm:text-[10px] tracking-widest text-white/65 uppercase border border-white/15 px-2.5 sm:px-3.5 py-1 rounded-xs bg-black/35"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Horizontal Archive Progress Track */}
          <div className="absolute bottom-8 left-4 sm:left-6 md:left-12 right-4 sm:right-6 md:right-12 flex items-center justify-between gap-6 z-30 pointer-events-none">
            <span className="font-mono text-[10px] tracking-[0.25em] text-white/55 uppercase tabular-nums">
              0{activeProjectIndex + 1} / 0{PROJECTS_DATA.length} · {PROJECTS_DATA[activeProjectIndex]?.title}
            </span>
            <div className="flex-1 max-w-xs h-px bg-white/15 relative overflow-hidden">
              <div
                className="absolute inset-y-0 left-0 bg-cyan-400 shadow-[0_0_8px_#00f0ff] transition-[width] duration-75"
                style={{ width: `${Math.max(8, Math.round(horizontalProgress * 100))}%` }}
              />
            </div>
          </div>
        </section>

        {/* 02 · PROFILE, CAPABILITIES & ACADEMIC TELEMETRY */}
        <section
          id="specs-section"
          className="min-h-screen w-full px-4 sm:px-6 md:px-24 py-20 sm:py-32 relative z-20 bg-gradient-to-b from-[#020308]/55 via-[#020308]/70 to-[#020308]/60"
        >
          <div className="mb-14 sm:mb-20 hud-reveal flex items-center gap-4 sm:gap-6">
            <span className="font-mono text-3xl sm:text-5xl text-cyan-400/35 tabular-nums">02</span>
            <div className="flex flex-col">
              <span className="font-mono text-[9px] sm:text-[10px] tracking-[0.35em] text-cyan-400 uppercase">
                Profile & Metrics
              </span>
              <h2 className="font-display text-lg sm:text-2xl md:text-3xl tracking-widest uppercase text-white mt-1">
                Capabilities & Academics
              </h2>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-12 lg:gap-20 items-start">
            {/* Left Column: Engineer Portrait + Education & Milestones */}
            <div className="w-full lg:w-1/2 flex flex-col gap-10">
              {/* Portrait Identity Card */}
              <div
                className="hud-reveal glass-panel hud-corners spotlight-card p-5 sm:p-6 rounded-lg pointer-events-auto flex flex-col sm:flex-row items-center sm:items-stretch gap-6 group"
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect()
                  e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`)
                  e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`)
                }}
              >
                <div className="relative z-10 w-36 sm:w-40 aspect-[4/5] shrink-0 overflow-hidden rounded-sm border border-white/15 bg-[#080c16] shadow-[0_12px_32px_rgba(0,0,0,0.6)]">
                  <Image
                    src="/image.png"
                    alt="Yash Bhardwaj portrait"
                    fill
                    sizes="(max-width: 640px) 144px, 160px"
                    className="object-cover object-top brightness-[0.94] contrast-[1.06] saturate-[0.92] transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                  {/* Subtle dark edge vignette so studio backdrop blends seamlessly into cosmic UI */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#04060e]/85 via-transparent to-[#04060e]/20 pointer-events-none" />
                  <div className="absolute inset-0 shadow-[inset_0_0_24px_rgba(2,3,8,0.6)] pointer-events-none" />
                  <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
                    <span className="font-mono text-[8px] tracking-[0.2em] uppercase text-white/80">
                      Hisar, IN
                    </span>
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#00f0ff]" />
                  </div>
                </div>

                <div className="relative z-10 flex flex-col justify-between text-center sm:text-left py-1">
                  <div>
                    <span className="font-mono text-[9px] tracking-[0.28em] text-cyan-400 uppercase block mb-2">
                      Engineer Profile
                    </span>
                    <h3 className="font-display text-xl sm:text-2xl font-bold tracking-wider uppercase text-white">
                      Yash Bhardwaj
                    </h3>
                    <p className="font-mono text-[10px] sm:text-xs text-white/60 mt-2.5 leading-relaxed">
                      Full-Stack & Applied AI Engineer focused on low-latency systems, real-time multiplayer engines, and interactive WebGL experiences.
                    </p>
                  </div>

                  <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-4 pt-4 border-t border-white/10">
                    <span className="font-mono text-[9px] tracking-widest uppercase border border-cyan-400/30 bg-cyan-400/10 text-cyan-300 px-2.5 py-1 rounded-xs">
                      Open to SWE & AI
                    </span>
                    <span className="font-mono text-[9px] tracking-widest uppercase border border-white/15 bg-white/[0.03] text-white/75 px-2.5 py-1 rounded-xs">
                      Class of 2027
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-6 sm:gap-8 border-l border-white/15 pl-6 sm:pl-8 lg:pl-12 relative">
              <div className="hud-reveal relative pb-6 sm:pb-10 border-b border-white/10">
                <div className="absolute -left-[27px] sm:-left-[37px] lg:-left-[53px] top-1 w-3 h-3 sm:w-4 sm:h-4 bg-[#020308] border border-cyan-400 rotate-45 shadow-[0_0_10px_#00f0ff]" />
                <span className="font-mono text-[9px] sm:text-[10px] tracking-[0.22em] text-cyan-400 uppercase mb-2 block">
                  Aug 2023 — Jul 2027
                </span>
                <h4 className="font-display text-base sm:text-xl tracking-wider uppercase text-white text-glow-cyan">
                  B.Tech Information Technology
                </h4>
                <p className="font-mono text-[10px] sm:text-xs text-white/65 mt-3 leading-loose">
                  Bhagwan Parshuram Institute of Technology (GGSIPU). Core focus on scalable algorithms, distributed systems, and applied AI architectures.
                </p>
                <div className="flex flex-wrap gap-2 mt-4">
                  <span className="font-mono text-[9px] tracking-widest uppercase border border-cyan-400/30 bg-cyan-400/10 text-cyan-300 px-2.5 py-1 rounded-xs">
                    CGPA: 8.16 / 10
                  </span>
                  <span className="font-mono text-[9px] tracking-widest uppercase border border-white/15 bg-white/5 text-white/80 px-2.5 py-1 rounded-xs">
                    Peak SGPA: 9.00
                  </span>
                  <span className="font-mono text-[9px] tracking-widest uppercase border border-white/15 bg-white/5 text-white/80 px-2.5 py-1 rounded-xs">
                    154/154 Credits · 100% Pass
                  </span>
                </div>
              </div>

              <div className="hud-reveal relative pb-6 sm:pb-10 border-b border-white/10">
                <div className="absolute -left-[27px] sm:-left-[37px] lg:-left-[53px] top-1 w-3 h-3 sm:w-4 sm:h-4 bg-[#020308] border border-cyan-400 rotate-45 shadow-[0_0_10px_#00f0ff]" />
                <span className="font-mono text-[9px] sm:text-[10px] tracking-[0.22em] text-cyan-400 uppercase mb-2 block">
                  2024 · National Hackathon
                </span>
                <h4 className="font-display text-base sm:text-xl tracking-wider uppercase text-white text-glow-cyan">
                  Smart India Hackathon
                </h4>
                <p className="font-mono text-[10px] sm:text-xs text-white/65 mt-3 leading-loose">
                  Qualified the internal round of SIH 2024, competing and ranking among 150+ software development teams.
                </p>
              </div>

              <div className="hud-reveal relative pb-6 sm:pb-10 border-b border-white/10">
                <div className="absolute -left-[27px] sm:-left-[37px] lg:-left-[53px] top-1 w-3 h-3 sm:w-4 sm:h-4 bg-[#020308] border border-cyan-400 rotate-45 shadow-[0_0_10px_#00f0ff]" />
                <span className="font-mono text-[9px] sm:text-[10px] tracking-[0.22em] text-cyan-400 uppercase mb-2 block">
                  2026 · Production Deployment
                </span>
                <h4 className="font-display text-base sm:text-xl tracking-wider uppercase text-white text-glow-cyan">
                  BPIT Achievement Portal
                </h4>
                <p className="font-mono text-[10px] sm:text-xs text-white/65 mt-3 leading-loose">
                  Engineered the Student Achievement Management System for the IT department, digitizing academic tracking with role-based access and MySQL/Prisma.
                </p>
              </div>

              <div className="hud-reveal relative">
                <div className="absolute -left-[27px] sm:-left-[37px] lg:-left-[53px] top-1 w-3 h-3 sm:w-4 sm:h-4 bg-[#020308] border border-cyan-400 rotate-45 shadow-[0_0_10px_#00f0ff]" />
                <span className="font-mono text-[9px] sm:text-[10px] tracking-[0.22em] text-cyan-400 uppercase mb-2 block">
                  Ongoing · Competitive Programming
                </span>
                <h4 className="font-display text-base sm:text-xl tracking-wider uppercase text-white text-glow-cyan">
                  Algorithmic Problem Solving
                </h4>
                <p className="font-mono text-[10px] sm:text-xs text-white/65 mt-3 leading-loose">
                  Consistent contest participation across LeetCode, Codeforces, AtCoder, and CodeChef focused on Data Structures and Algorithms.
                </p>
              </div>
              </div>
            </div>

            {/* Right Column: Categorized Arsenal + Academic Growth Graph */}
            <div className="w-full lg:w-1/2 flex flex-col gap-8">
              <div
                className="hud-reveal glass-panel hud-corners spotlight-card p-6 sm:p-8 flex flex-col gap-6 rounded-lg pointer-events-auto"
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect()
                  e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`)
                  e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`)
                }}
              >
                <div className="relative z-10 flex justify-between items-center border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#00f0ff]" />
                    <h4 className="font-mono text-[10px] sm:text-xs tracking-[0.22em] text-white/90 uppercase">
                      Technical Stack
                    </h4>
                  </div>
                  <span className="font-mono text-[9px] text-white/45 uppercase tracking-widest">
                    16 Core Technologies
                  </span>
                </div>

                <div className="relative z-10 flex flex-col gap-5">
                  {SKILL_GROUPS.map((group) => (
                    <div key={group.category} className="flex flex-col gap-2.5">
                      <span className="font-mono text-[9px] tracking-[0.22em] text-white/40 uppercase">
                        {group.category}
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {group.items.map((skill) => (
                          <div
                            key={skill}
                            className="skill-chip font-mono text-[10px] sm:text-[11px] tracking-wider text-white/85 border border-white/15 bg-white/[0.03] hover:border-cyan-400/50 hover:text-cyan-300 transition-colors px-3.5 py-1.5 rounded-xs"
                          >
                            {skill}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <AcademicGrowthChart />
            </div>
          </div>
        </section>

        {/* 03 · DEVELOPER CONTACT FOOTER */}
        <footer
          id="contact-section"
          className="min-h-screen w-full flex flex-col items-center justify-center relative z-20 border-t border-white/10 bg-gradient-to-t from-cyan-400/10 via-[#020308]/85 to-[#020308]/75 overflow-hidden py-28 px-6"
        >
          <span className="font-mono text-[10px] sm:text-xs tracking-[0.45em] text-cyan-400 uppercase mb-4 z-10">
            03 · Get In Touch
          </span>
          <h2 className="hud-reveal font-display font-black text-4xl md:text-6xl tracking-tighter uppercase text-white text-glow-cyan z-10 text-center leading-none">
            Developer Contact
          </h2>
          <p className="hud-reveal font-mono text-[10px] sm:text-xs text-white/50 mt-4 tracking-widest uppercase text-center z-10">
            Explore links below or run commands directly inside the terminal
          </p>

          <div className="w-full z-10 hud-reveal">
            <DeveloperTerminal />
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-center gap-6 font-mono text-[10px] tracking-[0.25em] text-white/35 uppercase z-10">
            <span>© 2026 Yash Bhardwaj</span>
            <span>·</span>
            <span>BPIT · GGSIPU</span>
          </div>
        </footer>
      </div>
    </main>
  )
}
