export const RATIOS = [
  { value: 1.067, label: 'Segunda menor (1,067)' },
  { value: 1.125, label: 'Segunda mayor (1,125)' },
  { value: 1.2, label: 'Tercera menor (1,2)' },
  { value: 1.25, label: 'Tercera mayor (1,25)' },
  { value: 1.333, label: 'Cuarta justa (1,333)' },
  { value: 1.414, label: 'Cuarta aumentada (1,414)' },
  { value: 1.5, label: 'Quinta justa (1,5)' },
  { value: 1.618, label: 'Proporción áurea (1,618)' },
]

export const STEP_NAMES = ['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl']

export interface ScaleStep {
  name: string
  px: number
  rem: number
}

export function typeScale(basePx: number, ratio: number, below = 2, above = 6): ScaleStep[] {
  const steps: ScaleStep[] = []
  for (let i = -below; i <= above; i++) {
    const px = Math.round(basePx * ratio ** i * 100) / 100
    steps.push({
      name: STEP_NAMES[i + 2] ?? `step-${i}`,
      px,
      rem: Math.round((px / 16) * 1000) / 1000,
    })
  }
  return steps
}

export function scaleCss(steps: ScaleStep[]): string {
  return `:root {\n${steps.map((s) => `  --text-${s.name}: ${s.rem}rem; /* ${s.px}px */`).join('\n')}\n}`
}
