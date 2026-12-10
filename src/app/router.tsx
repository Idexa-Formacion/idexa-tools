import { lazy } from 'react'
import { createBrowserRouter } from 'react-router'
import { RouteError } from '@/components/feedback/RouteError'
import { AppLayout } from '@/components/layout/AppLayout'

// Cada página es un chunk independiente (code splitting por ruta).
const Dashboard = lazy(() => import('@/pages/Dashboard'))
const ToolsPage = lazy(() => import('@/pages/ToolsPage'))
const ToolPage = lazy(() => import('@/pages/ToolPage'))
const CategoryPage = lazy(() => import('@/pages/CategoryPage'))
const FavoritesPage = lazy(() => import('@/pages/FavoritesPage'))
const RecentPage = lazy(() => import('@/pages/RecentPage'))
const SettingsPage = lazy(() => import('@/pages/SettingsPage'))
const PrivacyPage = lazy(() => import('@/pages/PrivacyPage'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))

export const routes = [
  {
    path: '/',
    element: <AppLayout />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: 'tools', element: <ToolsPage /> },
      { path: 'tools/:slug', element: <ToolPage /> },
      { path: 'category/:slug', element: <CategoryPage /> },
      { path: 'favorites', element: <FavoritesPage /> },
      { path: 'recent', element: <RecentPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: 'privacy', element: <PrivacyPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]

export function createRouter() {
  // En GitHub Pages sin dominio propio la app vive bajo /idexa-tools/ (ver BASE_PATH en vite.config.ts).
  const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/'
  return createBrowserRouter(routes, { basename })
}
