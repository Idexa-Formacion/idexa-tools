import { create } from 'zustand'

interface UiState {
  searchOpen: boolean
  mobileNavOpen: boolean
  setSearchOpen: (open: boolean) => void
  setMobileNavOpen: (open: boolean) => void
}

export const useUi = create<UiState>()((setState) => ({
  searchOpen: false,
  mobileNavOpen: false,
  setSearchOpen: (searchOpen) => setState({ searchOpen }),
  setMobileNavOpen: (mobileNavOpen) => setState({ mobileNavOpen }),
}))
