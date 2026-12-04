/** Abre el selector de archivos de un FileUploader desde un control externo. */
export function openFilePicker(container: HTMLElement | null) {
  container?.querySelector<HTMLInputElement>('input[type="file"]')?.click()
}
