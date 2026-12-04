import {
  Briefcase,
  Code2,
  Database,
  FileText,
  Film,
  FolderArchive,
  Image,
  Palette,
  Share2,
  ShieldCheck,
  Type,
  Wrench,
} from 'lucide-react'
import type { Category, CategoryId } from './types'

export const categories: readonly Category[] = [
  {
    id: 'images',
    slug: 'imagenes',
    name: 'Imágenes',
    description: 'Comprime, convierte, redimensiona y limpia metadatos de tus imágenes.',
    icon: Image,
    tone: 'violet',
  },
  {
    id: 'pdf',
    slug: 'pdf',
    name: 'PDF',
    description: 'Une, divide, extrae, gira y visualiza documentos PDF.',
    icon: FileText,
    tone: 'rose',
  },
  {
    id: 'data',
    slug: 'datos',
    name: 'Datos',
    description: 'Visualiza, limpia y convierte archivos CSV y JSON.',
    icon: Database,
    tone: 'sky',
  },
  {
    id: 'developer',
    slug: 'desarrollo',
    name: 'Desarrollo',
    description: 'Codificadores, formateadores, hashes, regex y utilidades para programar.',
    icon: Code2,
    tone: 'slate',
  },
  {
    id: 'text',
    slug: 'texto',
    name: 'Texto',
    description: 'Cuenta, limpia, ordena y compara textos; edita Markdown.',
    icon: Type,
    tone: 'emerald',
  },
  {
    id: 'design',
    slug: 'diseno',
    name: 'Diseño',
    description: 'Colores, degradados, sombras, contraste y escalas tipográficas.',
    icon: Palette,
    tone: 'amber',
  },
  {
    id: 'files',
    slug: 'archivos',
    name: 'Archivos',
    description: 'Crea y extrae ZIP, inspecciona archivos y detecta su tipo real.',
    icon: FolderArchive,
    tone: 'slate',
  },
  {
    id: 'utilities',
    slug: 'utilidades',
    name: 'Utilidades',
    description: 'Calculadoras, conversores de unidades y códigos QR.',
    icon: Wrench,
    tone: 'sky',
  },
  {
    id: 'business',
    slug: 'empresa',
    name: 'Empresa',
    description: 'Facturas, recibos, gastos y calculadoras de negocio.',
    icon: Briefcase,
    tone: 'amber',
  },
  {
    id: 'social',
    slug: 'redes-sociales',
    name: 'Redes sociales',
    description: 'Adapta imágenes y textos a cada red social.',
    icon: Share2,
    tone: 'rose',
  },
  {
    id: 'security',
    slug: 'seguridad',
    name: 'Seguridad',
    description: 'Contraseñas, claves y redacción de datos sensibles con Web Crypto.',
    icon: ShieldCheck,
    tone: 'emerald',
  },
  {
    id: 'media',
    slug: 'multimedia',
    name: 'Multimedia',
    description: 'Inspecciona y recorta audio, extrae fotogramas y crea GIF.',
    icon: Film,
    tone: 'violet',
  },
]

const byId = new Map(categories.map((c) => [c.id, c]))
const bySlug = new Map(categories.map((c) => [c.slug, c]))

export function getCategory(id: CategoryId): Category {
  const category = byId.get(id)
  if (!category) throw new Error(`Categoría desconocida: ${id}`)
  return category
}

export function getCategoryBySlug(slug: string): Category | undefined {
  return bySlug.get(slug) ?? byId.get(slug as CategoryId)
}
