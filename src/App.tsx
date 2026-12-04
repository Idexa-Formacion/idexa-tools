import { useState } from 'react'
import { RouterProvider } from 'react-router'
import { createRouter } from '@/app/router'
import { ThemeProvider } from '@/components/feedback/ThemeProvider'

export default function App() {
  const [router] = useState(createRouter)
  return (
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>
  )
}
