import { useEffect, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { first, asArray, text } from '../lib/site'
import { GithubIcon } from './ui'

import Navbar from './public/Navbar'
import Hero from './public/Hero'
import ThingsILove from './public/ThingsILove'
import About from './public/About'
import Skills from './public/Skills'
import Timeline from './public/Timeline'
import Projects from './public/Projects'
import Testimonials from './public/Testimonials'
import Contact from './public/Contact'
import Footer from './public/Footer'
import Modal from './public/Modal'

export default function PublicSite({ site, loading, syncing, theme, toggleTheme }) {
  const [modal, setModal] = useState(null)
  const settings = first(site, 'siteSetting').data

  useEffect(() => {
    const seo = first(site, 'seo').data
    if (seo.title) document.title = seo.title
    if (seo.description) document.querySelector('meta[name="description"]')?.setAttribute('content', seo.description)
    if (seo.keywords) {
      let tag = document.querySelector('meta[name="keywords"]')
      if (!tag) { tag = document.createElement('meta'); tag.setAttribute('name', 'keywords'); document.head.appendChild(tag) }
      tag.setAttribute('content', seo.keywords)
    }
  }, [site])

  const openProject = (p) => setModal({
    title: p.title,
    img: p.data.image,
    tags: asArray(p.data.stack),
    body: p.data.description,
    actions: [
      p.data.liveUrl && p.data.liveUrl !== '#' && { label: text(site, 'liveLabel', 'Live Demo'), href: p.data.liveUrl, primary: true, icon: <ArrowUpRight size={17} /> },
      p.data.githubUrl && p.data.githubUrl !== '#' && { label: text(site, 'codeLabel', 'Source Code'), href: p.data.githubUrl, icon: <GithubIcon size={17} /> },
    ].filter(Boolean),
  })

  return (
    <>
      <Navbar site={site} settings={settings} theme={theme} toggleTheme={toggleTheme} />
      <main>
        <Hero site={site} />
        {(syncing ?? loading) && <div className="notice">{text(site, 'syncingLabel')}</div>}
        <ThingsILove site={site} />
        <About site={site} />
        <Skills site={site} />
        <Timeline site={site} />
        <Projects site={site} onOpen={openProject} />
        <Testimonials site={site} />
        <Contact site={site} />
      </main>
      <Footer site={site} />
      {modal && <Modal item={modal} onClose={() => setModal(null)} />}
    </>
  )
}
