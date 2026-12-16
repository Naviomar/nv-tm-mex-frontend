/**
 * Presentación legible de los cambios del historial de un registro
 * (pop-up de usuarios). El backend entrega nombres de columna y valores
 * crudos; aquí se traducen. Un campo sin definición usa reglas genéricas
 * (campos is_ y has_ → Yes/No, terminados en _at o _date → fecha, resto → texto).
 */

type FieldDef = {
  label: string
  // Mapa valor crudo → texto (p. ej. is_proforma: 1 → 'Proforma').
  values?: Record<string, string>
  // 'file' oculta la ruta y solo indica si hay archivo; 'date' formatea fecha/hora.
  kind?: 'file' | 'date' | 'bool'
}

const FIELDS: Record<string, FieldDef> = {
  is_proforma: { label: 'Document', values: { '1': 'Proforma', '0': 'Invoice' } },
  is_paid: { label: 'Payment', values: { '1': 'Paid', '0': 'Unpaid' } },
  is_free_format: { label: 'Format', values: { '1': 'Free format', '0': 'Standard' } },
  uuid: { label: 'CFDI UUID' },
  xml_attachment: { label: 'CFDI XML', kind: 'file' },
  pdf_attachment: { label: 'CFDI PDF', kind: 'file' },
  issue_date: { label: 'Issue date', kind: 'date' },
  paid_at: { label: 'Paid at', kind: 'date' },
  cancelled_at: { label: 'Cancelled at', kind: 'date' },
  razon_social: { label: 'Business name' },
  uso_cfdi: { label: 'CFDI use' },
  metodo_pago: { label: 'Payment method' },
  forma_pago: { label: 'Payment form' },
  invoice_number: { label: 'Invoice number' },
  currency_id: { label: 'Currency' },
  exchange_rate: { label: 'Exchange rate' },
}

const titleCase = (f: string) => {
  const t = String(f).replace(/_/g, ' ').trim()
  return t.charAt(0).toUpperCase() + t.slice(1)
}

export const historyFieldLabel = (field: string): string => FIELDS[field]?.label ?? titleCase(field)

export const historyIsEmpty = (v: any): boolean => v === null || v === undefined || v === ''

export const historyValue = (field: string, v: any): string => {
  if (historyIsEmpty(v)) return 'empty'

  const def = FIELDS[field]
  if (def?.values && def.values[String(v)] !== undefined) return def.values[String(v)]
  if (def?.kind === 'file') return 'Attached'

  const isBool = def?.kind === 'bool' || /^(is|has)_/.test(field)
  if (isBool && (String(v) === '1' || String(v) === '0')) return String(v) === '1' ? 'Yes' : 'No'

  const isDate = def?.kind === 'date' || /(_at|_date)$/.test(field)
  if (isDate) return formatDateString(String(v))

  return String(v)
}
