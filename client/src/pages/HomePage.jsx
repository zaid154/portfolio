import { lazy, Suspense, useEffect, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { first, asArray, text } from '../utils/site'
import { ErrorBoundary } from '../components/common/ui'
import { GithubIcon } from '../components/icons/SocialIcons'
import { HeroSkeleton, PublicSectionSkeleton } from '../components/common/Skeletons'

import Navbar from '../components/public/Navbar'
import Hero from '../components/public/Hero'
import ThingsILove from '../components/public/ThingsILove'

const About = lazy(() => import('../components/public/About'))
const Skills = lazy(() => import('../components/public/Skills'))
const Timeline = lazy(() => import('../components/public/Timeline'))
const Projects = lazy(() => import('../components/public/Projects'))
const Testimonials = lazy(() => import('../components/public/Testimonials'))
const Contact = lazy(() => import('../components/public/Contact'))
const Footer = lazy(() => import('../components/public/Footer'))
const Modal = lazy(() => import('../components/public/Modal'))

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
