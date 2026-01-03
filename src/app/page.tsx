'use client'

import { css, cva } from '@/styled-system/css'
import { motion } from 'motion/react'
import { useCallback, useState } from 'react'
import { useRouter } from 'next/navigation'

import ClickedIntro from '@/components/landing/ClickedIntro'
import LandingIntro from '@/components/landing/LandingIntro'
import TrackCard from '@/components/landing/TrackCard'
import Button from '@/components/ui/button'

const screenWrapper = cva({
  base: {
    display: 'flex',
    w: 'full',
    h: '100vh',
    justifyContent: 'center',
    alignItems: 'flex-start',
    L: { px: 100, pb: '47px', alignItems: 'flex-end' },
    M: { px: '60px', pb: '37px', pt: 0, alignItems: 'flex-end' },
    S: { px: 8, pt: 82 },
    XS: { px: 5, pt: '55px' },
    zIndex: 200
  }
})
const trackCardWrapper = cva({
  base: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    w: 'full',
    L: { gap: '60px', justifyContent: 'flex-end' },
    M: { gap: '20px', justifyContent: 'flex-end' },
    S: { gap: '30px' },
    XS: { gap: '10px', mt: 10 },
    XSDown: { gap: '10px', mt: 10 }
  },
  variants: {
    size: {
      small: {
        gap: { L: 5, M: 5, S: '30px', XS: '10px', XSDown: '10px' }
      }
    }
  }
})
export default function LandingPage() {
  const router = useRouter()

  const [clicked, setClicked] = useState(false)

  const handleClick = useCallback(() => {
    setClicked(true)
    setTimeout(() => setBorderRadius(0), 1500)
    setTimeout(() => router.push('/recruit'), 5000)
  }, [router])

  const handleStyle = useCallback(() => {
    return clicked ? { padding: 0, height: '100vh', top: 0, bottom: 0 } : undefined
  }, [clicked])

  const [borderRadius, setBorderRadius] = useState(40)

  return (
    <div className={screenWrapper()}>
      <motion.div
        className={css({
          display: 'flex',
          pos: 'fixed',
          flexDir: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          w: 'full',
          alignSelf: 'center',
          h: { XL: 1200, M: 530, S: 687, XS: 466, XSDown: 466 },
          L: { px: 100 },
          M: { px: '60px' },
          S: { px: 8 },
          XS: { px: 5 },
          gap: { S: 11, XS: '23px', XSDown: '23px' },
          zIndex: 110,
          top: { M: 69, S: 158, XS: 170, XSDown: 170 },
          bottom: { L: 148, M: 119 }
        })}
        animate={{ ...handleStyle() }}
        transition={{
          delay: clicked ? 1.2 : 0,
          type: 'spring',
          stiffness: 120,
          damping: 20
        }}
      >
        <video
          id="landing-video"
          muted
          autoPlay
          loop
          playsInline
          className={css({ rounded: borderRadius })}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover'
          }}
        >
          <source src="/assets/Landing.mp4" type="video/mp4" />
        </video>
        <Button
          variant="colored"
          size={{ S: 'L', base: 'default' }}
          className={css({ display: { base: 'block', M: 'none' } })}
          onClick={handleClick}
        >
          더 알아보기
        </Button>
      </motion.div>
      <motion.div
        initial={{ opacity: 0 }}
        className={css({
          display: 'flex',
          pos: 'fixed',
          flexDir: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          w: 'full',
          alignSelf: 'center',
          h: { XL: 1200, M: 530, S: 603, XS: 407, XSDown: 407 },
          L: { px: 100 },
          M: { px: '60px' },
          S: { px: 8 },
          XS: { px: 5 },
          gap: { S: 11, XS: '23px', XSDown: '23px' },
          zIndex: 110,
          top: { M: 69, S: 158, XS: 170, XSDown: 170 },
          bottom: { L: 148, M: 119 },
          rounded: 40
        })}
        animate={{ opacity: 1, ...handleStyle(), borderRadius }}
        transition={{
          delay: clicked ? 1.2 : 0,
          type: 'spring',
          stiffness: 120,
          damping: 20
        }}
      >
        <motion.div
          className={css({
            w: 'full',
            h: 'full',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            rounded: 40
          })}
          style={
            clicked
              ? {
                  borderRadius: '40px',
                  backgroundColor: 'rgba(255, 255, 255, 0.10)',
                  backdropFilter: 'blur(20px)',
                  WebkitBackdropFilter: 'blur(20px)'
                }
              : undefined
          }
        >
          {<LandingIntro clicked={clicked} handleClick={handleClick} />}
          {clicked && <ClickedIntro />}
        </motion.div>
      </motion.div>
      <div className={trackCardWrapper()}>
        <TrackCard track="FE" />
        <TrackCard track="BE" />
        <TrackCard track="PD" />
        <TrackCard track="PM" />
      </div>
      <p
        className={css({
          position: 'fixed',
          left: { L: 100, M: '60px', S: 8, XS: 5, XSDown: 5 },
          bottom: { L: 16, M: 55, S: 34, XS: 3, XSDown: 3 },
          fontSize: { L: 18, M: 16, S: 14, XS: 12, XSDown: 12 },
          fontWeight: 400,
          color: 'label.80'
        })}
      >
        고려대학교 소프트웨어 서비스 학회 DevKor
      </p>
    </div>
  )
}
