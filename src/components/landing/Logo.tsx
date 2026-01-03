import { cva } from '@/styled-system/css'

import { Track } from '@/types/track'

type LogoType = {
  [key: string]: string
}

const logos: LogoType = {
  FE: '/assets/feLogo.svg',
  BE: '/assets/beLogo.svg',
  PD: '/assets/deLogo.svg',
  PM: '/assets/pmLogo.svg'
}

interface LogoProps {
  track: Track
  size?: 'default' | 'small'
}

const imgSize = cva({
  base: {
    L: { w: 100 },
    M: { w: '78px' },
    S: { w: '62px' },
    XS: { w: 8 }
  },
  variants: {
    size: {
      default: {
        L: { w: 100 },
        M: { w: '78px' },
        S: { w: '62px' },
        XS: { w: 8 }
      },
      small: {
        w: { S: 8, XS: 7, XSDown: 7 }
      }
    }
  }
})
const Logo = ({ track, size = 'small' }: LogoProps) => {
  const LogoComponent = logos[track]

  if (!LogoComponent) return null

  return <img src={LogoComponent} alt={track} className={imgSize({ size })} />
}

export default Logo
