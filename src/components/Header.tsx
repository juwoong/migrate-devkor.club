'use client'

import { css, cx } from '@/styled-system/css'
import { button } from '@/styled-system/recipes'
import { motion } from 'motion/react'
import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'

const Header = () => {
  const router = useRouter()

  const location = usePathname()
  return (
    <header
      className={css({
        position: 'fixed',
        top: 0,
        w: 'full',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        fontWeight: 700,
        fontSize: { L: 18, XS: 13, XSDown: 13 },
        L: { px: 100, pt: 5, h: 69 },
        M: { px: '60px', pt: 3, h: 10 },
        S: { px: 8, pt: 33 },
        XS: { px: 5, pt: 19 },
        zIndex: 100,
        cursor: 'pointer'
      })}
    >
      <motion.nav
        // initial={{ opacity: 0 }}
        className={css({
          display: 'flex',
          w: 115,
          L: { h: 29 },
          M: { h: 17 },
          justifyContent: 'center',
          alignItems: 'flex-end',
          gap: 1,
          flexShrink: 0
        })}
        animate={{ opacity: 1 }}
        transition={{ delay: 3, type: 'spring', stiffness: 120, damping: 20 }}
        onClick={() => router.push('/')}
      >
        <img src="/assets/devkorLogo.svg" alt="DevKor" className={css({ L: { w: 29 }, LDown: { w: 17 }, SDown: { w: 17 } })} />
        <p className={css({ fontFamily: 'montserrat', color: 'label.50' })}>DEVKOR</p>
      </motion.nav>
      {location === '/' && (
        <Link href="/apply">
          <button
            className={cx(button({ variant: 'colored', size: { S: 'L', SDown: 'XS' } }))}
          >
            지원하기
          </button>
        </Link>
      )}
    </header>
  )
}

export default Header
