<template>
  <div class="flex flex-col gap-4">
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <div v-for="tile in tiles" :key="tile.label" class="tm-border rounded-lg px-3 py-2">
        <div class="text-caption text-medium-emphasis">{{ tile.label }}</div>
        <div class="text-h6 font-weight-bold" :class="tile.class">{{ tile.value }}</div>
        <div class="text-caption text-medium-emphasis">{{ tile.hint }}</div>
      </div>
    </div>

    <ReportChartCard
      v-for="chart in charts"
      :key="chart.file"
      :title="chart.title"
      :subtitle="chart.subtitle"
      :icon="chart.icon"
      type="bar"
      :series="chart.series"
      :options="chart.options"
      :table-headers="chart.headers"
      :table-items="chart.items"
      :table-totals="chart.totals"
      :export-file-name="chart.file"
      :height="320"
    />
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ data: { totals: any; months: any[]; aging: any[] } }>()

const { formatInt, formatNumber, apexBaseOptions } = useReportFormatters()

const money = (v: number) => `$${formatNumber(v)}`
const monthLabel = (month: string) => {
  const [year, m] = month.split('-').map(Number)
  return new Date(year!, m! - 1, 1).toLocaleDateString('es-MX', { month: 'short', year: 'numeric' })
}

const tiles = computed(() => {
  const t = props.data.totals
  return [
    { label: 'Contenedores descargados', value: formatInt(t.discharged), hint: `${formatInt(t.untracked)} sin registro de demoras` },
    { label: 'Retornados vacíos', value: formatInt(t.returned), hint: `${formatInt(t.pending_return)} pendientes de retorno`, class: 'text-success' },
    { label: 'Con demora total', value: formatInt(t.demurrage_total), hint: `${formatInt(t.demurrage_partial)} con demora parcial` },
    { label: 'Contenedores facturados', value: formatInt(t.invoiced), hint: `${formatInt(t.pending_invoice)} pendientes de facturar` },
    { label: 'Monto total de demoras', value: money(t.amount_invoiced + t.amount_pending), hint: 'USD, facturado + pendiente' },
    { label: 'Monto facturado', value: money(t.amount_invoiced), hint: 'USD', class: 'text-success' },
    { label: 'Pendiente por facturar', value: money(t.amount_pending), hint: 'USD', class: 'text-error' },
    { label: 'Pagado a la naviera', value: money(t.line_paid), hint: `${money(t.line_pending)} pendiente de pago` },
  ]
})

const buildChart = (config: {
  title: string
  subtitle: string
  icon: string
  file: string
  firstColumn: string
  rows: any[]
  columns: { key: string; title: string; color: string }[]
  stacked?: boolean
  format: (v: number) => string
}) => ({
  title: config.title,
  subtitle: config.subtitle,
  icon: config.icon,
  file: config.file,
  series: config.columns.map(c => ({ name: c.title, data: config.rows.map(r => r[c.key]) })),
  options: apexBaseOptions({
    chart: { type: 'bar', stacked: !!config.stacked, toolbar: { show: true } },
    colors: config.columns.map(c => c.color),
    plotOptions: { bar: { borderRadius: 3, columnWidth: '55%' } },
    xaxis: { categories: config.rows.map(r => r.label) },
    yaxis: { labels: { formatter: (v: number) => config.format(v) } },
    tooltip: { theme: 'dark', shared: true, intersect: false, y: { formatter: (v: number) => config.format(v) } },
  }),
  headers: [
    { title: config.firstColumn, key: 'label', align: 'start' as const },
    ...config.columns.map(c => ({ title: c.title, key: c.key, align: 'end' as const })),
  ],
  items: config.rows.map(r => ({ label: r.label, ...Object.fromEntries(config.columns.map(c => [c.key, config.format(r[c.key])])) })),
  totals: Object.fromEntries(config.columns.map(c => [c.key, config.format(config.rows.reduce((sum, r) => sum + r[c.key], 0))])),
})

const charts = computed(() => {
  const months = props.data.months.map(m => ({ ...m, label: monthLabel(m.month) }))
  return [
    buildChart({
      title: 'Descarga y retorno de vacíos',
      subtitle: 'Contenedores por mes de arribo',
      icon: 'mdi-truck-check-outline',
      file: 'demoras-retorno-vacios',
      firstColumn: 'Mes de descarga',
      rows: months,
      stacked: true,
      format: formatInt,
      columns: [
        { key: 'returned', title: 'Retornados vacíos', color: '#2e7d32' },
        { key: 'pending_return', title: 'Pendientes de retorno', color: '#ef6c00' },
        { key: 'untracked', title: 'Sin registro de demoras', color: '#9e9e9e' },
      ],
    }),
    buildChart({
      title: 'Facturación de demoras',
      subtitle: 'USD por mes de arribo',
      icon: 'mdi-cash-multiple',
      file: 'demoras-facturacion',
      firstColumn: 'Mes de descarga',
      rows: months,
      stacked: true,
      format: money,
      columns: [
        { key: 'amount_invoiced', title: 'Facturado', color: '#2c4f8c' },
        { key: 'amount_pending', title: 'Pendiente por facturar', color: '#c62828' },
      ],
    }),
    buildChart({
      title: 'Pago a la naviera',
      subtitle: 'USD por mes de arribo',
      icon: 'mdi-ferry',
      file: 'demoras-pago-naviera',
      firstColumn: 'Mes de descarga',
      rows: months,
      stacked: true,
      format: money,
      columns: [
        { key: 'line_paid', title: 'Pagado', color: '#00838f' },
        { key: 'line_pending', title: 'Pendiente de pago', color: '#f9a825' },
      ],
    }),
    buildChart({
      title: 'Antigüedad de pendientes',
      subtitle: 'Contenedores según días transcurridos desde el arribo',
      icon: 'mdi-timer-sand',
      file: 'demoras-antiguedad',
      firstColumn: 'Antigüedad',
      rows: props.data.aging.map(a => ({ ...a, label: a.range })),
      format: formatInt,
      columns: [
        { key: 'pending_invoice', title: 'Pendientes de facturar', color: '#c62828' },
        { key: 'pending_return', title: 'Pendientes de retorno', color: '#ef6c00' },
      ],
    }),
  ]
})
</script>
