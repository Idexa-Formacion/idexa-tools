import { Suspense } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import { ErrorBoundary } from '@/components/feedback/ErrorBoundary'
import { GlobalSearch } from '@/components/search/GlobalSearch'
import { useSearchShortcut } from '@/components/search/useSearchShortcut'
import { PageLoader } from '@/components/ui/spinner'
import { Footer } from './Footer'
import { Header } from './Header'
import { MobileNav } from './MobileNav'
import { MobileSidebar, Sidebar } from './Sidebar'

export function AppLayout() {
  useSearchShortcut()
  const location = useLocation()
  return (
    <div className="flex min-h-dvh">
      <a
        href="#main"
        className="bg-primary text-primary-foreground fixed top-2 left-2 z-[60] -translate-y-20 rounded-md px-3 py-2 text-sm font-medium focus:translate-y-0"
      >
        Saltar al contenido
      </a>
      <Sidebar />
      <MobileSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header />
        <main id="main" tabIndex={-1} className="flex-1 pb-20 focus:outline-none md:pb-0">
          <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
            <ErrorBoundary resetKey={location.pathname}>
              <Suspense fallback={<PageLoader />}>
                <Outlet />
              </Suspense>
            </ErrorBoundary>
          </div>
        </main>
        <Footer />
      </div>
      <MobileNav />
      <GlobalSearch />
      <ScrollRestoration />
    </div>
  )
}
