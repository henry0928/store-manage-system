import type { Metadata } from 'next'
import { AuthProvider } from '@/context/AuthContext'
import '../../styles/globals.css'

export const metadata: Metadata = {
  title: '\u80e1\u6912\u9905\u71df\u904b\u7ba1\u7406\u7cfb\u7d71',
  description: '\u80e1\u6912\u9905\u5e97\u92ea\u71df\u904b\u7ba1\u7406\u7cfb\u7d71',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-TW">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  )
}
