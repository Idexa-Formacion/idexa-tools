// Genera los PDF de prueba de e2e/fixtures (uso: node scripts/make-pdf-fixtures.mjs; el cifrado requiere qpdf).
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'
import { writeFileSync, readFileSync } from 'node:fs'
const make = async (n, prefix, size) => {
  const doc = await PDFDocument.create()
  const font = await doc.embedFont(StandardFonts.HelveticaBold)
  for (let i = 1; i <= n; i++) {
    const page = doc.addPage(size)
    const { width, height } = page.getSize()
    page.drawRectangle({
      x: 20,
      y: 20,
      width: width - 40,
      height: height - 40,
      borderColor: rgb(0.6, 0.31, 0.66),
      borderWidth: 4,
    })
    page.drawText(`${prefix} ${i}`, {
      x: 60,
      y: height - 120,
      size: 48,
      font,
      color: rgb(0.25, 0.31, 0.36),
    })
  }
  doc.setTitle(`${prefix} prueba`)
  doc.setAuthor('Autor Secreto')
  return doc.save()
}
const base = 'e2e/fixtures/'
writeFileSync(base + 'five-pages.pdf', await make(5, 'Pagina', [595.28, 841.89]))
writeFileSync(base + 'two-pages-letter.pdf', await make(2, 'Carta', [612, 792]))
// Un PDF con una imagen grande para probar la compresión
const doc = await PDFDocument.create()
const jpg = await doc.embedJpg(readFileSync(base + 'large.jpg'))
for (let i = 0; i < 3; i++) {
  const p = doc.addPage([595.28, 841.89])
  p.drawImage(jpg, { x: 0, y: 200, width: 595.28, height: 446 })
}
writeFileSync(base + 'images.pdf', await doc.save())
const full = readFileSync(base + 'five-pages.pdf')
writeFileSync(base + 'damaged.pdf', full.subarray(0, 300))
