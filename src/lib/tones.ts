import type { CategoryTone } from '@/catalog/types'

/** Tonos funcionales de apoyo para iconos de categoría (no son colores corporativos). */
export const toneClasses: Record<CategoryTone, string> = {
  violet: 'bg-[#f3eaf6] text-[#7a3b89] dark:bg-[#2c2033] dark:text-[#d6a9e0]',
  amber: 'bg-[#fdf3dd] text-[#8a5b06] dark:bg-[#33280f] dark:text-[#f6cd7a]',
  sky: 'bg-[#e6f1fa] text-[#1f5f8b] dark:bg-[#132634] dark:text-[#8cc4ea]',
  emerald: 'bg-[#e5f5ed] text-[#1b6e4a] dark:bg-[#142a20] dark:text-[#7fd6aa]',
  rose: 'bg-[#fde8ec] text-[#a3213a] dark:bg-[#3a1820] dark:text-[#f59aab]',
  slate: 'bg-[#eceff2] text-[#3f4e5b] dark:bg-[#232a31] dark:text-[#b4c0cb]',
}
