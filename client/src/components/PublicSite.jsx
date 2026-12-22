import { lazy, Suspense, useEffect, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { first, asArray, text } from '../lib/site'
import { ErrorBoundary } from './ui'
import { GithubIcon } from './icons/SocialIcons'
import { HeroSkeleton, PublicSectionSkeleton } from './Skeletons'

import Navbar from './public/Navbar'
import Hero from './public/Hero'
import ThingsILove from './public/ThingsILove'

const About = lazy(() => import('./public/About'))
const Skills = lazy(() => import('./public/Skills'))
const Timeline = lazy(() => import('./public/Timeline'))
const Projects = lazy(() => import('./public/Projects'))
const Testimonials = lazy(() => import('./public/Testimonials'))
const Contact = lazy(() => import('./public/Contact'))
const Footer = lazy(() => import('./public/Footer'))
const Modal = lazy(() => import('./public/Modal'))

function LazySection({ children, fallback = <PublicSectionSkeleton /> }) {
  return (
    <ErrorBoundary fallback={null}>
      <Suspense fallback={fallback}>{children}</Suspense>
    </ErrorBoundary>
  )
}

export default function PublicSite({ site, loading, theme, toggleTheme }) {
  const [modal, setModal] = useState(null)
  const settings = first(site, 'siteSetting').data
  const hasHero = Boolean(site?.hero?.length || site?.socialLink?.length)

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
        {loading && !hasHero ? (
          <>
            <HeroSkeleton />
            <PublicSectionSkeleton />
          </>
        ) : (
          <>
            <Hero site={site} />
            <ThingsILove site={site} />
            <LazySection><About site={site} /></LazySection>
            <LazySection><Skills site={site} /></LazySection>
            <LazySection><Timeline site={site} /></LazySection>
            <LazySection><Projects site={site} onOpen={openProject} /></LazySection>
            <LazySection><Testimonials site={site} /></LazySection>
            <LazySection><Contact site={site} /></LazySection>
          </>
        )}
      </main>
      <LazySection fallback={null}><Footer site={site} /></LazySection>
      {modal && (
        <ErrorBoundary fallback={null}>
          <Suspense fallback={null}><Modal item={modal} onClose={() => setModal(null)} /></Suspense>
        </ErrorBoundary>
      )}
    </>
  )
}
