export interface Unit {
  id: string
  label: string
  /** Factor a la unidad base (multiplicar). Para temperatura se usan funciones. */
  factor?: number
  toBase?: (v: number) => number
  fromBase?: (v: number) => number
}

export interface Quantity {
  id: string
  label: string
  units: Unit[]
}

export const QUANTITIES: Quantity[] = [
  {
    id: 'length',
    label: 'Longitud',
    units: [
      { id: 'mm', label: 'milímetros (mm)', factor: 0.001 },
      { id: 'cm', label: 'centímetros (cm)', factor: 0.01 },
      { id: 'm', label: 'metros (m)', factor: 1 },
      { id: 'km', label: 'kilómetros (km)', factor: 1000 },
      { id: 'in', label: 'pulgadas (in)', factor: 0.0254 },
      { id: 'ft', label: 'pies (ft)', factor: 0.3048 },
      { id: 'yd', label: 'yardas (yd)', factor: 0.9144 },
      { id: 'mi', label: 'millas (mi)', factor: 1609.344 },
      { id: 'nmi', label: 'millas náuticas', factor: 1852 },
    ],
  },
  {
    id: 'mass',
    label: 'Masa',
    units: [
      { id: 'mg', label: 'miligramos (mg)', factor: 1e-6 },
      { id: 'g', label: 'gramos (g)', factor: 0.001 },
      { id: 'kg', label: 'kilogramos (kg)', factor: 1 },
      { id: 't', label: 'toneladas (t)', factor: 1000 },
      { id: 'oz', label: 'onzas (oz)', factor: 0.028349523125 },
      { id: 'lb', label: 'libras (lb)', factor: 0.45359237 },
    ],
  },
  {
    id: 'temperature',
    label: 'Temperatura',
    units: [
      { id: 'c', label: 'grados Celsius (°C)', toBase: (v) => v, fromBase: (v) => v },
      {
        id: 'f',
        label: 'grados Fahrenheit (°F)',
        toBase: (v) => ((v - 32) * 5) / 9,
        fromBase: (v) => (v * 9) / 5 + 32,
      },
      { id: 'k', label: 'kelvin (K)', toBase: (v) => v - 273.15, fromBase: (v) => v + 273.15 },
    ],
  },
  {
    id: 'volume',
    label: 'Volumen',
    units: [
      { id: 'ml', label: 'mililitros (ml)', factor: 0.001 },
      { id: 'l', label: 'litros (l)', factor: 1 },
      { id: 'm3', label: 'metros cúbicos (m³)', factor: 1000 },
      { id: 'galus', label: 'galones EE. UU.', factor: 3.785411784 },
      { id: 'galuk', label: 'galones imperiales', factor: 4.54609 },
      { id: 'cup', label: 'tazas EE. UU.', factor: 0.2365882365 },
      { id: 'floz', label: 'onzas líquidas EE. UU.', factor: 0.0295735295625 },
    ],
  },
  {
    id: 'area',
    label: 'Superficie',
    units: [
      { id: 'cm2', label: 'cm²', factor: 1e-4 },
      { id: 'm2', label: 'm²', factor: 1 },
      { id: 'ha', label: 'hectáreas (ha)', factor: 10000 },
      { id: 'km2', label: 'km²', factor: 1e6 },
      { id: 'ft2', label: 'pies²', factor: 0.09290304 },
      { id: 'ac', label: 'acres', factor: 4046.8564224 },
    ],
  },
  {
    id: 'speed',
    label: 'Velocidad',
    units: [
      { id: 'ms', label: 'm/s', factor: 1 },
      { id: 'kmh', label: 'km/h', factor: 1 / 3.6 },
      { id: 'mph', label: 'mph', factor: 0.44704 },
      { id: 'kn', label: 'nudos', factor: 0.514444 },
    ],
  },
  {
    id: 'data',
    label: 'Datos',
    units: [
      { id: 'b', label: 'bits', factor: 1 / 8 },
      { id: 'B', label: 'bytes', factor: 1 },
      { id: 'KB', label: 'kilobytes (KB, 1000)', factor: 1e3 },
      { id: 'MB', label: 'megabytes (MB)', factor: 1e6 },
      { id: 'GB', label: 'gigabytes (GB)', factor: 1e9 },
      { id: 'TB', label: 'terabytes (TB)', factor: 1e12 },
      { id: 'KiB', label: 'kibibytes (KiB, 1024)', factor: 1024 },
      { id: 'MiB', label: 'mebibytes (MiB)', factor: 1024 ** 2 },
      { id: 'GiB', label: 'gibibytes (GiB)', factor: 1024 ** 3 },
    ],
  },
  {
    id: 'time',
    label: 'Tiempo',
    units: [
      { id: 'ms', label: 'milisegundos', factor: 0.001 },
      { id: 's', label: 'segundos', factor: 1 },
      { id: 'min', label: 'minutos', factor: 60 },
      { id: 'h', label: 'horas', factor: 3600 },
      { id: 'd', label: 'días', factor: 86400 },
      { id: 'wk', label: 'semanas', factor: 604800 },
      { id: 'yr', label: 'años (365 d)', factor: 31536000 },
    ],
  },
  {
    id: 'energy',
    label: 'Energía',
    units: [
      { id: 'j', label: 'julios (J)', factor: 1 },
      { id: 'kj', label: 'kilojulios (kJ)', factor: 1000 },
      { id: 'cal', label: 'calorías (cal)', factor: 4.184 },
      { id: 'kcal', label: 'kilocalorías (kcal)', factor: 4184 },
      { id: 'wh', label: 'vatios hora (Wh)', factor: 3600 },
      { id: 'kwh', label: 'kilovatios hora (kWh)', factor: 3.6e6 },
    ],
  },
]

export function convert(quantity: Quantity, value: number, fromId: string, toId: string): number {
  const from = quantity.units.find((u) => u.id === fromId)
  const to = quantity.units.find((u) => u.id === toId)
  if (!from || !to) throw new Error('Unidad desconocida')
  const base = from.toBase ? from.toBase(value) : value * (from.factor ?? 1)
  return to.fromBase ? to.fromBase(base) : base / (to.factor ?? 1)
}

export function formatNumber(n: number): string {
  if (!Number.isFinite(n)) return '—'
  if (n !== 0 && (Math.abs(n) >= 1e15 || Math.abs(n) < 1e-6))
    return n.toExponential(6).replace('.', ',')
  return n.toLocaleString('es-ES', { maximumSignificantDigits: 12 })
}
