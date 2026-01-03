import { css } from '@/styled-system/css'
import { motion } from 'motion/react'

const RecruitSection3 = () => {
  return (
    <section
      key="section3"
      className={css({
        width: '100%',
        overflowX: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '60px',
        minH: '100vh'
      })}
    >
      <motion.div
        className={css({
          display: 'flex',
          gap: 16,
          width: 'max-content',
          willChange: 'transform',
          transform: 'translateZ(0)',
          position: 'relative'
        })}
        animate={{
          x: [0, '-25%'],
          transition: {
            x: {
              repeat: Infinity,
              repeatType: 'loop',
              duration: 5,
              ease: 'linear'
            }
          }
        }}
      >
        <MarqueeItem />
        <MarqueeItem />
        <MarqueeItem />
        <MarqueeItem />
      </motion.div>
      <div
        className={css({
          p: '32px',
          w: 'full',
          maxWidth: 'calc(1240px + 64px)'
        })}
      >
        <img src="/assets/Calendar25-1.png" alt="모집공고 일정 캘린더" className={css({ w: { L: 842, M: 404 } })} />
      </div>
    </section>
  )
}

const MarqueeItem = () => {
  return (
    <div
      className={css({
        display: 'flex',
        gap: { S: 16, XS: 10 },
        fontSize: { S: 96, XS: 56 },
        color: 'label.80',
        fontWeight: 700,
        width: 'max-content'
      })}
    >
      <p>Join us</p>
      <picture>
        <source srcSet="/assets/Direction.svg" media="(min-width: 768px)" />
        <img src="/assets/DirectionXS.svg" alt="" />
      </picture>
      <p>on our journey</p>
      <picture>
        <source srcSet="/assets/Worm.svg" media="(min-width: 768px)" />
        <img src="/assets/WormXS.svg" alt="" />
      </picture>
    </div>
  )
}

export default RecruitSection3
