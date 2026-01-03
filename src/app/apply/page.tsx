'use client'

import { css } from '@/styled-system/css'
import { useCallback, useState } from 'react'
import { useRouter } from 'next/navigation'

import TrackCards from '@/components/apply/TrackCards'
import Button from '@/components/ui/button'
import { Track } from '@/types/track'

export default function ApplyPage() {
  const router = useRouter()
  const [track, setTrack] = useState<Track | null>(null)
  const handlSelectTrack = useCallback((value: Track) => setTrack(t => (t === value ? null : value)), [])
  return (
    <section
      className={css({
        display: 'flex',
        w: 'full',
        h: 'screen',
        flexDir: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 180,
        py: 180
      })}
    >
      <div
        className={css({
          display: 'flex',
          flexDir: 'column',
          alignItems: 'center',
          gap: 85
        })}
      >
        <h1
          className={css({
            fontSize: { M: 48, S: 40, XS: 32, XSDown: 32 },
            fontWeight: 700,
            color: 'label.50'
          })}
        >
          지원서 작성하기
        </h1>
        <TrackCards selectedTrack={track} handleSelectTrack={handlSelectTrack} />
        <Button
          variant="gray"
          disabled={!track}
          className={css({
            display: 'flex',
            alignSelf: 'flex-end',

            mr: 30
          })}
          onClick={() => router.push(`/apply/application/${track}`)}
        >
          다음
        </Button>
      </div>
    </section>
  )
}
