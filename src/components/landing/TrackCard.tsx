import { cva } from '@/styled-system/css'
import { motion, useSpring } from 'motion/react'

import Logo from '@/components/landing/Logo'
import { Track } from '@/types/track'

const trackCard = cva({
  base: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 2.5,
    flexShrink: 0,
    rounded: '45px',
    opacity: 0.5,
    M: { w: '60px', h: '60px' },
    S: { w: '60px', h: '60px' },
    XS: { w: '50px', h: '50px' },
    XSDown: { w: '50px', h: '50px' }
  },
  variants: {
    track: {
      FE: {
        bgColor: 'primary.70'
      },
      BE: {
        bgColor: 'label.80'
      },
      PD: {
        bgColor: 'secondary.70'
      },
      PM: {
        bgColor: 'label.70'
      }
    }
  }
})

interface PositionCardProps {
  track: Track
}

const TrackCard = ({ track }: PositionCardProps) => {
  const opacity = useSpring(0.5, { stiffness: 30, damping: 4, mass: 1, duration: 3 })

  return (
    <motion.div
      className={trackCard({ track })}
      animate={{ x: 0, y: 0 }}
      style={{ opacity }}
    >
      <Logo track={track} size="small" />
    </motion.div>
  )
}

export default TrackCard
