'use client'

import { css } from '@/styled-system/css'
import { AnimatePresence, useMotionValueEvent, useScroll } from 'motion/react'
import dynamic from 'next/dynamic'
import { useRef, useState, useEffect, useCallback } from 'react'

import Render from '@/common/components/Render'
import FAQSection from '@/components/recruit/FAQSection'
import RecruitIntro from '@/components/recruit/Intro'
import MobileScrollDownPointer from '@/components/recruit/MobileScrollDownPointer'
import RecruitSection2 from '@/components/recruit/Section2'
import RecruitSection3 from '@/components/recruit/Section3'
import RecruitSection4 from '@/components/recruit/Section4'

// Dynamically import Spline components to avoid SSR issues
const DevKorSpline = dynamic(() => import('@/components/recruit/DevKorSpline'), { ssr: false })
const DevKorSplineM = dynamic(() => import('@/components/recruit/DevKorSplineM'), { ssr: false })
const FAQSpline = dynamic(() => import('@/components/recruit/FAQSpline'), { ssr: false })
const FAQSplineM = dynamic(() => import('@/components/recruit/FAQSplineM'), { ssr: false })

export default function RecruitingPageV2() {
  const scrollRef = useRef<HTMLDivElement>(null)
  const { scrollY, scrollYProgress } = useScroll({ target: scrollRef })
  const [currentSection, setCurrentSection] = useState(0)
  const [sectionHeight, setSectionHeight] = useState(0)
  const [isMobile, setIsMobile] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    setSectionHeight(window.innerHeight / 3)
    const checkMobile = () => setIsMobile(window.innerWidth < 768)
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const handleScroll = useCallback((latest: number) => {
    if (sectionHeight === 0) return

    if (latest > sectionHeight * 3.1) {
      const sectionIndex = Math.floor((latest - sectionHeight * 3) / sectionHeight) + 1
      setCurrentSection(sectionIndex)
      return
    }
    setCurrentSection(0)

    if (latest < (scrollY.getPrevious() ?? 0) || isMobile) return

    const snapThreshold = 0.3 // 30% when scrolled, snap

    for (let i = 1; i <= 3; i++) {
      const sectionStart = sectionHeight * (i - 1)
      const sectionEnd = sectionHeight * i
      const progress = (latest - sectionStart) / sectionHeight

      if (latest > sectionStart && latest < sectionEnd && progress > snapThreshold) {
        window.scrollTo({ top: sectionEnd, behavior: 'smooth' })
        break
      }
    }
  }, [sectionHeight, isMobile, scrollY])

  useMotionValueEvent(scrollY, 'change', handleScroll)

  return (
    <div
      ref={scrollRef}
      className={css({
        display: 'flex',
        flexDir: 'column',
        w: 'full',
        justifyContent: 'flex-start',
        alignItems: 'center',
        minHeight: '400vh',
        overflowY: 'scroll',
        pos: 'relative'
      })}
    >
      <div className={css({ w: 'full', h: `calc(100vh/3)` })} />
      <div className={css({ w: 'full', h: `calc(100vh/3)` })} />
      <div className={css({ w: 'full', h: `calc(100vh/3 + 100vh / 3 * 0.1)` })} />
      <AnimatePresence>
        <Render key="intro" condition={currentSection === 0}>
          <RecruitIntro key="intro" />
          <MobileScrollDownPointer />
        </Render>
        <Render key="section" condition={currentSection !== 0}>
          <RecruitSection2 key="section2" />
          <RecruitSection3 key="section3" />
          <RecruitSection4 key="section4" />
          {mounted && currentSection < 8 &&
            (isMobile ? (
              <DevKorSplineM key="spline-mobile" scrollYProgress={scrollYProgress} />
            ) : (
              <DevKorSpline key="spline" scrollYProgress={scrollYProgress} />
            ))}
          <FAQSection key="faq" />
          {mounted && currentSection >= 8 &&
            (isMobile ? <FAQSplineM key="faq-spline-mobile" /> : <FAQSpline key="faq-spline" />)}
        </Render>
      </AnimatePresence>
    </div>
  )
}
