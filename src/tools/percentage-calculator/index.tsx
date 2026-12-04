import { useState, type ReactNode } from 'react'
import type { ToolComponentProps } from '@/catalog/types'
import { Panel, ToolStack } from '@/components/tool-kit/Panel'
import { useRecordOnce } from '@/lib/useRecordOnce'
import {
  addPercent,
  change,
  fmt,
  percentOf,
  reversePercent,
  subtractPercent,
  whatPercent,
} from './percent'

function Num({
  value,
  onChange,
  label,
}: {
  value: string
  onChange: (v: string) => void
  label: string
}) {
  return (
    <input
      aria-label={label}
      inputMode="decimal"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="border-border bg-surface focus-visible:border-primary focus-visible:ring-primary/25 mx-1 h-9 w-24 rounded-md border px-2 text-center text-sm shadow-xs outline-none focus-visible:ring-2"
    />
  )
}
const n = (s: string) => Number(s.replace(',', '.'))

function Row({
  children,
  result,
  testId,
}: {
  children: ReactNode
  result: string
  testId: string
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
      <div className="flex flex-wrap items-center">{children}</div>
      <output
        className="bg-primary-soft text-primary-soft-foreground min-w-28 rounded-md px-3 py-1.5 text-right font-semibold tabular-nums"
        data-testid={testId}
      >
        {result}
      </output>
    </div>
  )
}

export default function PercentageCalculator({ onRun }: ToolComponentProps) {
  const [a, setA] = useState({ p: '21', x: '250' })
  const [b, setB] = useState({ x: '45', y: '180' })
  const [c, setC] = useState({ from: '80', to: '100' })
  const [d, setD] = useState({ x: '100', p: '21' })
  const [e, setE] = useState({ x: '59,99', p: '15' })
  const [f, setF] = useState({ total: '121', p: '21' })
  const [touched, setTouched] = useState(false)
  useRecordOnce(onRun, touched)
  const t =
    <T,>(set: (v: T) => void) =>
    (v: T) => {
      set(v)
      setTouched(true)
    }
  const ch = change(n(c.from), n(c.to))
  return (
    <ToolStack>
      <Panel bodyClassName="divide-y divide-border py-1">
        <Row testId="pct-of" result={fmt(percentOf(n(a.p), n(a.x)))}>
          ¿Cuánto es el
          <Num label="porcentaje" value={a.p} onChange={(p) => t(setA)({ ...a, p })} />% de
          <Num label="cantidad" value={a.x} onChange={(x) => t(setA)({ ...a, x })} />?
        </Row>
        <Row testId="pct-what" result={`${fmt(whatPercent(n(b.x), n(b.y)))} %`}>
          <Num label="parte" value={b.x} onChange={(x) => t(setB)({ ...b, x })} />
          ¿qué porcentaje es de
          <Num label="total" value={b.y} onChange={(y) => t(setB)({ ...b, y })} />?
        </Row>
        <Row
          testId="pct-change"
          result={Number.isFinite(ch) ? `${ch > 0 ? '+' : ''}${fmt(ch)} %` : '—'}
        >
          Variación de
          <Num label="valor inicial" value={c.from} onChange={(from) => t(setC)({ ...c, from })} />a
          <Num label="valor final" value={c.to} onChange={(to) => t(setC)({ ...c, to })} />
        </Row>
        <Row testId="pct-add" result={fmt(addPercent(n(d.x), n(d.p)))}>
          <Num label="cantidad" value={d.x} onChange={(x) => t(setD)({ ...d, x })} />
          más un
          <Num label="porcentaje" value={d.p} onChange={(p) => t(setD)({ ...d, p })} />% (p. ej.
          IVA)
        </Row>
        <Row testId="pct-sub" result={fmt(subtractPercent(n(e.x), n(e.p)))}>
          <Num label="precio" value={e.x} onChange={(x) => t(setE)({ ...e, x })} />
          con un descuento del
          <Num label="descuento" value={e.p} onChange={(p) => t(setE)({ ...e, p })} />%
        </Row>
        <Row testId="pct-reverse" result={fmt(reversePercent(n(f.total), n(f.p)))}>
          Base de un total de
          <Num label="total" value={f.total} onChange={(total) => t(setF)({ ...f, total })} />
          que incluye un
          <Num label="porcentaje incluido" value={f.p} onChange={(p) => t(setF)({ ...f, p })} />%
        </Row>
      </Panel>
    </ToolStack>
  )
}
