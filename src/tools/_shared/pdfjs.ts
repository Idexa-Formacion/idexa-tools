import type * as PdfjsModule from 'pdfjs-dist'
import type { PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist'

let lib: Promise<typeof PdfjsModule> | null = null

/** Carga PDF.js bajo demanda (solo en las herramientas que lo necesitan). */
export function getPdfjs(): Promise<typeof PdfjsModule> {
  lib ??= Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ]).then(([pdfjs, worker]) => {
    pdfjs.GlobalWorkerOptions.workerSrc = worker.default
    return pdfjs
  })
  return lib
}

const ASSETS = `${import.meta.env.BASE_URL}vendor/pdfjs/`

export async function openPdfjs(data: Uint8Array): Promise<PDFDocumentProxy> {
  const pdfjs = await getPdfjs()
  try {
    return await pdfjs.getDocument({
      // PDF.js transfiere el buffer al worker: se pasa una copia.
      data: data.slice(),
      standardFontDataUrl: `${ASSETS}standard_fonts/`,
      cMapUrl: `${ASSETS}cmaps/`,
      cMapPacked: true,
      wasmUrl: `${ASSETS}wasm/`,
      enableXfa: false,
    }).promise
  } catch (e) {
    const name = e instanceof Error ? e.name : ''
    if (name === 'PasswordException') throw new Error('El PDF está protegido con contraseña.')
    throw new Error('No se pudo abrir el PDF: el archivo está dañado o no es un PDF válido.')
  }
}

/** Renderiza una página en un canvas a la escala indicada (1 = 72 ppp). */
export async function renderPage(
  page: PDFPageProxy,
  scale: number,
  rotation = 0,
  canvas = document.createElement('canvas'),
): Promise<HTMLCanvasElement> {
  await startRender(page, scale, rotation, canvas).promise
  return canvas
}

/**
 * Inicia un renderizado cancelable. Para reutilizar un mismo canvas hay que cancelar el
 * renderizado anterior: PDF.js no admite dos renderizados simultáneos sobre el mismo lienzo.
 */
export function startRender(
  page: PDFPageProxy,
  scale: number,
  rotation: number,
  canvas: HTMLCanvasElement,
): { promise: Promise<void>; cancel: () => void } {
  const viewport = page.getViewport({ scale, rotation: (page.rotate + rotation) % 360 })
  // Se renderiza fuera de pantalla y se copia al terminar: no se ven estados intermedios.
  const off = document.createElement('canvas')
  off.width = Math.max(1, Math.floor(viewport.width))
  off.height = Math.max(1, Math.floor(viewport.height))
  const task = page.render({ canvas: off, viewport, background: '#ffffff' })
  const promise = task.promise.then(
    () => {
      canvas.width = off.width
      canvas.height = off.height
      canvas.getContext('2d')?.drawImage(off, 0, 0)
      off.width = off.height = 0
    },
    (e: unknown) => {
      if (e instanceof Error && e.name === 'RenderingCancelledException') return
      throw e
    },
  )
  return { promise, cancel: () => task.cancel() }
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: 'image/png' | 'image/jpeg',
  quality = 0.9,
): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('No se pudo generar la imagen'))),
      type,
      quality,
    ),
  )
}
