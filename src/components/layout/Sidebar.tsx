import * as Dialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useUi } from '@/features/ui/store'
import { Logo } from './Logo'
import { SidebarNav } from './SidebarNav'

/** Sidebar persistente en escritorio (≥ lg). */
export function Sidebar() {
  return (
    <aside className="border-border bg-surface sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r lg:flex">
      <div className="flex h-16 items-center px-5">
        <Logo />
      </div>
      <SidebarNav />
    </aside>
  )
}

/** La misma navegación como panel deslizante en tablet y móvil. */
export function MobileSidebar() {
  const open = useUi((s) => s.mobileNavOpen)
  const setOpen = useUi((s) => s.setMobileNavOpen)
  const close = () => setOpen(false)
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="data-[state=open]:animate-fade-in fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] lg:hidden" />
        <Dialog.Content className="border-border bg-surface fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r shadow-lg focus:outline-none lg:hidden">
          <div className="flex h-16 items-center justify-between px-5">
            <Logo onNavigate={close} />
            <Dialog.Close asChild>
              <Button variant="ghost" size="icon-sm" aria-label="Cerrar menú">
                <X aria-hidden />
              </Button>
            </Dialog.Close>
          </div>
          <Dialog.Title className="sr-only">Menú de navegación</Dialog.Title>
          <Dialog.Description className="sr-only">
            Secciones y categorías de Idexatools
          </Dialog.Description>
          <SidebarNav onNavigate={close} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
