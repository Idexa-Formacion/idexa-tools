import { offscreenFactory, runPipeline, type PipelineOptions } from './image-pipeline'

self.onmessage = async (
  event: MessageEvent<{ id: number; file: Blob; options: PipelineOptions }>,
) => {
  const { id, file, options } = event.data
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
    try {
      const result = await runPipeline(bitmap, options, offscreenFactory)
      self.postMessage({ id, ok: true, result })
    } finally {
      bitmap.close()
    }
  } catch (error) {
    self.postMessage({
      id,
      ok: false,
      error: error instanceof Error ? error.message : String(error),
      name: error instanceof Error ? error.name : 'Error',
    })
  }
}
