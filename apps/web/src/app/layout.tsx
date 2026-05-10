import type { Metadata } from 'next'
import { AuthProvider } from '@/context/AuthContext'
import '../../styles/globals.css'

export const metadata: Metadata = {
  title: '胡椒餅營運管理系統',
  description: 'Pepper Bun Management System',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-TW">
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}
