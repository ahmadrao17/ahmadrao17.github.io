import { useMotion } from './motion'
import { useState, useEffect, useLayoutEffect, lazy, Suspense } from 'react'
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Check,
  MapPin,
  ArrowUpRight,
  AudioLines,
  BookOpenText,
  Download,
  FileQuestion,
  Menu,
  MessageSquareText,
  Share2,
  X,
} from 'lucide-react'

import { Sun, Moon } from 'lucide-react'

const Orbit = lazy(() => import('./lab/Orbit.jsx'))

function preference(key, fallback) {
  try {
    return localStorage.getItem('ma-' + key) ?? fallback
  } catch {
    return fallback
  }
}

const base = import.meta.env.BASE_URL
const email = 'ahmadrao17@gmail.com'
const resume = `${base}Muhammad_Ahmad_Resume.pdf`

const projects = [
  {
    name: 'GameWisp',
    domain: 'AI game discovery & guidance',
    description:
      'I built a semantic search engine that lets players describe the game they want in their own words. For hints and recaps, Wisp retrieves only the story sections the player has reached to avoid spoilers.',
    focus: ['Next.js', 'Django', 'OpenAI', 'pgvector'],
    url: 'https://gamewisp.site/',
    image: 'projects/gamewisp.jpg',
    size: [1340, 798],
    imageAlt:
      'GameWisp search for a detective story the player can solve themselves',
  },
  {
    name: 'GWG Platform',
    domain: 'Compliance technology',
    description:
      'I built review queues and customer checks for a Swiss anti-money laundering platform. Reviewers can follow a case from screening to a documented decision.',
    focus: ['Django', 'DRF', 'React', 'TypeScript'],
    url: 'https://www.gwg-plattform.ch/en/home-2/',
    image: 'projects/gwg-dashboard.png',
    size: [1916, 753],
    imageAlt:
      'GWG administrator dashboard with a contracting party form and screening actions',
  },
  {
    name: 'SpexBot',
    domain: 'Healthcare automation',
    description:
      'I automated claims, eligibility checks and orders across insurers and optical practice systems, cutting down on manual data entry for clinic teams.',
    focus: ['Django', 'Selenium', 'Celery', 'React'],
    url: 'https://spexbot.com/',
    image: 'projects/spex-claims.png',
    size: [1080, 565],
    imageAlt: 'SpexBot showing its automated VSP claims submission workflow',
  },
  {
    name: 'ATTDE',
    domain: 'Events and community',
    description:
      'I built onboarding and publishing flows for event organizers and improved how Stripe payments are handled after checkout.',
    focus: ['Django', 'Celery', 'PostgreSQL', 'Stripe'],
    url: 'https://www.allthethingstodoeverywhere.com/home',
    image: 'projects/attde-discovery.jpg',
    size: [1150, 650],
    imageAlt:
      'ATTDE activity discovery page with category filters and event search',
  },
  {
    name: 'Gaggle App',
    domain: 'Mobile application',
    description:
      'Families can find activities by location, age and rating, save favorites and review providers.',
    focus: ['Flutter', 'Firebase', 'Firestore'],
    url: 'https://play.google.com/store/apps/details?id=com.flock.team.app',
    screens: ['gaggle1.jpg', 'gaggle2.jpg'],
    imageAlt: 'Activity details and provider filters',
  },
  {
    name: 'Audio Quran',
    domain: 'Mobile audio application',
    description:
      'A cross-platform recitation player with downloads, favorites, repeat playback, and in-app purchases.',
    focus: ['Flutter', 'Firebase', 'In-app purchases'],
    url: 'https://play.google.com/store/apps/details?id=com.ahsan.audioquran&hl=en',
    screens: ['audio0.png', 'audio1.png'],
    imageAlt: 'Recitation player and reciter selection',
  },
  {
    name: 'Bayan ul Quran',
    domain: 'Mobile reference application',
    description:
      'Search for an Ayat, listen to recitations and explore Tafseer lectures in multiple languages.',
    focus: ['Flutter', 'Dart', 'Mobile'],
    url: 'https://play.google.com/store/apps/details?id=com.app.drisrar&hl=en',
    screens: ['bayan1.png', 'bayan2.png'],
    imageAlt: 'Bayan ul Quran home screen and Surah list',
  },
  {
    name: 'AI Voice and Chat Support Agent',
    domain: 'Customer support automation',
    description:
      'A voice and chat agent for product questions, with Flask and Odoo integrations for knowledge updates and lead creation.',
    focus: ['OpenAI API', 'ElevenLabs', 'Flask', 'Odoo'],
    icon: AudioLines,
  },
  {
    name: 'AI Chat Assistant — Nurtureful Psychology',
    domain: 'Website guidance',
    description:
      'A website assistant using a structured company profile and retrieval-augmented responses to guide visitors.',
    focus: ['OpenAI API', 'RAG', 'Chatbot'],
    icon: MessageSquareText,
  },
  {
    name: 'AI Course Test Generator',
    domain: 'Education automation',
    description:
      'A Flask API that turns uploaded course material into multiple-choice tests and returns formatted Excel files.',
    focus: ['Python', 'Flask', 'OpenAI API'],
    icon: FileQuestion,
  },
  {
    name: 'AI Support Assistant',
    domain: 'Knowledge-based support',
    description:
      'Reusable scripts for assistant setup, knowledge-file ingestion, instruction updates, and support-conversation tests.',
    focus: ['Python', 'OpenAI API', 'Vector stores'],
    icon: BookOpenText,
  },
  {
    name: 'Backend Social Feed API',
    domain: 'Content platform API',
    description:
      'A social feed backend structured around users, content, permissions, serializers, and REST endpoints.',
    focus: ['Django', 'DRF', 'django-filter'],
    icon: Share2,
  },
]

const toolkit = [
  {
    name: 'Backend',
    skills: [
      'Python',
      'Django',
      'Django REST Framework',
      'Flask',
      'PostgreSQL',
    ],
  },
  {
    name: 'Automation',
    skills: ['Celery', 'Redis', 'Selenium', 'Webhooks', 'Third-party APIs'],
  },
  {
    name: 'Product',
    skills: ['React', 'TypeScript', 'Flutter', 'Firebase', 'Stripe'],
  },
]

const nav = ['About', 'Work', 'Experience', 'Contact']
const profiles = (
  <div className="profiles">
    <a href="https://github.com/ahmadrao17">
      GitHub <ArrowUpRight />
    </a>
    <a href="https://www.linkedin.com/in/ahmadrao17/">
      LinkedIn <ArrowUpRight />
    </a>
  </div>
)

function Clock() {
  const format = () =>
    new Date().toLocaleTimeString('en-GB', {
      timeZone: 'Asia/Karachi',
      hour: '2-digit',
      minute: '2-digit',
    })
  const [time, setTime] = useState(format)
  useEffect(() => {
    const timer = setInterval(() => setTime(format()), 10000)
    return () => clearInterval(timer)
  }, [])
  return (
    <span className="location">
      <MapPin /> Lahore, Pakistan <time>{time} PKT</time>
    </span>
  )
}

function Header({ dark, setDark }) {
  const [open, toggle] = useState(false)
  const [active, setActive] = useState('')
  useEffect(() => {
    function update() {
      const sections = [...document.querySelectorAll('main section[id]')]
      const current = sections
        .filter((s) => s.getBoundingClientRect().top <= innerHeight * 0.32)
        .pop()
      setActive(
        scrollY + innerHeight >= document.documentElement.scrollHeight - 2
          ? 'contact'
          : current?.id,
      )
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  return (
    <header
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          toggle(false)
          document.querySelector('.menu').focus()
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) toggle(false)
      }}
    >
      <div className="wrap bar">
        <a className="brand" href="#top" onClick={() => toggle(false)}>
          <img src={base + 'logo-mark.svg'} alt="" width="42" height="36" />
          Muhammad Ahmad
        </a>
        <button
          className="menu"
          aria-expanded={open}
          aria-controls="nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => toggle(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav id="nav" className={open ? 'open' : ''}>
          {nav.map((label) => (
            <a
              key={label}
              href={'#' + label.toLowerCase()}
              aria-current={
                active === label.toLowerCase() ? 'location' : undefined
              }
              onClick={() => toggle(false)}
            >
              {label}
            </a>
          ))}
        </nav>
        <button
          className="theme"
          aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
          title={dark ? 'Light theme' : 'Dark theme'}
          onClick={() => setDark(!dark)}
        >
          {dark ? <Sun /> : <Moon />}
        </button>
        <a className="resume" href={resume} download>
          Résumé <Download />
        </a>
      </div>
    </header>
  )
}

function Work() {
  return (
    <section id="work">
      <div className="wrap">
        <small>02 / Portfolio</small>
        <h2>
          Selected work<span>.</span>
        </h2>
        {projects
          .filter((p) => p.image)
          .map((p) => (
            <article
              key={p.name}
              id={p.name === 'GameWisp' ? 'gamewisp' : undefined}
            >
              <a className="visual" href={p.url} aria-label={`Visit ${p.name}`}>
                <img
                  src={base + p.image}
                  alt={p.imageAlt}
                  width={p.size[0]}
                  height={p.size[1]}
                  loading="lazy"
                />
              </a>
              <div>
                <small>{p.domain}</small>
                <h3>
                  <a href={p.url}>
                    {p.name} <ArrowUpRight />
                  </a>
                </h3>
                <p>{p.description}</p>
                <b>{p.focus.join('   /   ')}</b>
              </div>
            </article>
          ))}
        <div id="more-projects" className="archive">
          <h3>
            More projects<span>.</span>
          </h3>
          <h4>Mobile apps</h4>
          <div className="apps">
            {projects
              .filter((p) => p.screens)
              .map((p) => (
                <a
                  className="app-link"
                  key={p.name}
                  href={p.url}
                  aria-label={p.name + ' on Google Play'}
                >
                  <div className="screens" role="img" aria-label={p.imageAlt}>
                    {p.screens.map((file) => (
                      <div className="phone" key={file}>
                        <img
                          loading="lazy"
                          src={base + 'projects/' + file}
                          alt=""
                          width="472"
                          height="840"
                        />
                      </div>
                    ))}
                  </div>
                  <h5>
                    {p.name} <ArrowUpRight />
                  </h5>
                  <p>{p.description}</p>
                  <b>{p.focus.join(' / ')}</b>
                </a>
              ))}
          </div>
          <h4>AI &amp; backend</h4>
          <ul className="systems">
            {projects
              .filter((p) => p.icon)
              .map((p) => (
                <li key={p.name}>
                  <p.icon aria-hidden="true" />
                  <h5>{p.name}</h5>
                  <div>
                    <p>{p.description}</p>
                    <b>{p.focus.join(' / ')}</b>
                  </div>
                </li>
              ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

function Contact() {
  const [status, setStatus] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      setStatus('Copied')
    } catch {
      setStatus('Select the address to copy it')
    }
    setTimeout(() => setStatus(''), 3000)
  }
  return (
    <section id="contact">
      <div className="wrap">
        <div className="contact-content">
          <div>
            <small>04 / Contact</small>
            <h2>
              Let’s talk<span>.</span>
            </h2>
            <p>Have a project in mind or a role you’d like to discuss?</p>
            <div className="email">
              <a href={'mailto:' + email}>
                {email} <ArrowUpRight />
              </a>
              <button aria-label="Copy email address" onClick={copy}>
                {status === 'Copied' ? <Check /> : <Copy />}
              </button>
            </div>
            <div role="status">{status}</div>
          </div>
          <svg className="plane" viewBox="0 0 440 280" aria-hidden="true">
            <defs>
              <linearGradient id="fold" x1="0" x2="1" y1="1" y2="0">
                <stop stopColor="var(--primary)" />
                <stop offset="1" stopColor="var(--shine)" />
              </linearGradient>
            </defs>
            <path
              d="M8 237C122 290 206 173 143 164S113 286 257 160"
              fill="none"
              stroke="var(--blue)"
              strokeWidth="2"
              strokeDasharray="6 9"
              strokeLinecap="round"
            />
            <path d="M158 103 402 27 254 138Z" fill="url(#fold)" />
            <path d="M254 138 402 27 277 208Z" fill="var(--depth)" />
            <path d="M277 208 279 155 320 167Z" fill="var(--primary)" />
            <path d="M279 155 402 27 357 205Z" fill="url(#fold)" />
          </svg>
        </div>
        <footer>
          {profiles}
          <a href="#top">
            Back to top <ArrowUp />
          </a>
        </footer>
      </div>
    </section>
  )
}

export default function App() {
  const [dark, setDark] = useState(
    () =>
      preference(
        'mode',
        matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
      ) === 'dark',
  )
  useMotion()
  useEffect(() => {
    const hash = location.hash
    if (!hash) return
    let cancelled = false
    document.fonts.ready.then(() => {
      if (!cancelled && location.hash === hash) {
        document
          .getElementById(hash.slice(1))
          ?.scrollIntoView({ behavior: 'instant' })
      }
    })
    return () => {
      cancelled = true
    }
  }, [])
  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.mode = dark ? 'dark' : 'light'
    document.querySelector('meta[name="theme-color"]').content =
      getComputedStyle(root).getPropertyValue('--paper').trim()
    try {
      localStorage.setItem('ma-mode', root.dataset.mode)
    } catch {
      /* Storage may be disabled. */
    }
  }, [dark])
  return (
    <div id="top">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header dark={dark} setDark={setDark} />
      <main id="main">
        <div className="wrap intro">
          <div className="hero">
            <div className="copy">
              <small>
                <i />
                Full-stack software engineer
              </small>
              <h1>
                Muhammad
                <br />
                Ahmad<span>.</span>
              </h1>
              <p>
                I build Python backends, React interfaces and automation for
                teams in healthcare, compliance and events.
              </p>
              <div className="actions">
                <a className="primary" href="#work">
                  View work <ArrowDown />
                </a>
                <a href="#contact">
                  Get in touch <ArrowUpRight />
                </a>
              </div>
            </div>
            <div className="art">
              <Suspense fallback={<div className="instrument" style={{ aspectRatio: '1' }} />}>
                <Orbit />
              </Suspense>
            </div>
          </div>
          <div className="rail">
            <Clock />
            {profiles}
          </div>
        </div>
        <section id="about">
          <div className="wrap split">
            <div>
              <small>01 / About</small>
              <h2>
                How I work<span>.</span>
              </h2>
            </div>
            <div>
              <p className="lead">
                I start with the people who use the software. What takes too
                long? Where do mistakes creep in?
              </p>
              <p>
                At BarqDev, I work directly with clients to map out those
                problems and lead features through delivery. My strongest work
                is in Python and Django, from designing APIs to connecting
                systems that need to share data.
              </p>
              <div id="stack">
                {toolkit.map((t) => (
                  <div className="tools" key={t.name}>
                    <strong>{t.name}</strong>
                    {t.skills.join(', ')}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
        <Work />
        <section id="experience">
          <div className="wrap split">
            <div>
              <small>03 / Background</small>
              <h2>
                Experience<span>.</span>
              </h2>
            </div>
            <div className="timeline">
              {[
                [
                  '2025 – Present',
                  'BarqDev',
                  'Software Engineer',
                  'I lead features across GWG Platform, SpexBot and ATTDE and represent the engineering team in client meetings and recruitment events.',
                ],
                [
                  '2023 – 2025',
                  'Visiomate',
                  'Associate Software Engineer',
                  'I built mobile apps, backend integrations and AI support tools, working across Flutter, Python and Firebase.',
                ],
                ['2020 – 2024', 'UET Lahore', 'BS Computer Science', ''],
              ].map(([dates, org, role, desc]) => (
                <div className="job" key={org}>
                  <small>{dates}</small>
                  <h3>{org}</h3>
                  <strong>{role}</strong>
                  {desc && <p>{desc}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>
        <Contact />
      </main>
    </div>
  )
}
