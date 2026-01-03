import { Providers } from '@/components/providers'
import './globals.css'

export const metadata = {
  title: 'DevKor',
  description: 'DevKor - Korea University Developer Community',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko">
      <body>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}
