import './globals.css'
import { ReactNode } from 'react'

export const metadata = {
  title: 'Business Planner',
  description: 'Plan and start any business with AI guidance'
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  )
}
