<template>
  <!-- display: contents: las tarjetas participan directamente en la cuadrícula del reporte -->
  <div class="contents">
    <v-card class="dem-summary" elevation="0">
      <div class="dem-summary-header">
        <div class="dem-summary-icon"><v-icon color="primary" size="20">mdi-view-dashboard-outline</v-icon></div>
        <div>
          <div class="dem-summary-title">Resumen</div>
          <div class="dem-summary-subtitle">Contenedores con fecha de llegada (ETA) en el periodo</div>
        </div>
      </div>
      <v-divider />
      <div class="grid grid-cols-2 grid-rows-4 gap-3 p-4 flex-1">
        <div v-for="tile in tiles" :key="tile.label" class="tm-border rounded-lg px-3 py-2">
          <div class="text-caption text-medium-emphasis">{{ tile.label }}</div>
          <div class="text-h6 font-weight-bold" :class="tile.class">{{ tile.value }}</div>
          <div class="text-caption text-medium-emphasis">{{ tile.hint }}</div>
        </div>
      </div>
      <div v-if="data.warnings?.length" class="px-4 pb-3 text-caption text-medium-emphasis">
        <div v-for="warning in data.warnings" :key="warning"><v-icon size="14" class="mr-1">mdi-information-outline</v-icon>{{ warning }}</div>
      </div>
      <div class="px-4 pb-3 text-caption text-medium-emphasis">TM1 (sistema anterior) solo aporta contenedores con demora registrada; su pago a la naviera se toma de la factura de demoras de cada referencia. Solo cuentan referencias con llegada (ETA/ATA) anterior a hoy.</div>
    </v-card>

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
      class="min-w-0"
    />
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ data: { totals: any; months: any[]; aging: any[]; warnings?: string[] } }>()

const { formatInt, formatNumber, apexBaseOptions } = useReportFormatters()

const money = (v: number) => `$${formatNumber(v)}`
const moneyCompact = (v: number) =>
  Math.abs(v) >= 1000 ? `$${(v / 1000).toLocaleString('en-US', { maximumFractionDigits: 1 })}k` : `$${Math.round(v)}`
const monthLabel = (month: string) => {
  const [year, m] = month.split('-').map(Number)
  return new Date(year!, m! - 1, 1).toLocaleDateString('es-MX', { month: 'short', year: 'numeric' })
}

const tiles = computed(() => {
  const t = props.data.totals
  return [
    { label: 'Contenedores descargados', value: formatInt(t.discharged), hint: `${formatInt(t.untracked)} sin registro de demoras${t.tm1_containers ? ` · ${formatInt(t.tm1_containers)} de TM1` : ''}` },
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
  /** Formato corto para las etiquetas sobre las barras. */
  compact?: (v: number) => string
}) => {
  const label = config.compact ?? config.format
  const labelStyle = { fontSize: '11px', fontWeight: 700 }
  const columnTotal = (key: string) => config.rows.reduce((sum, r) => sum + r[key], 0)

  return {
    title: config.title,
    subtitle: config.subtitle,
    icon: config.icon,
    file: config.file,
    series: config.columns.map(c => ({ name: c.title, data: config.rows.map(r => r[c.key]) })),
    options: apexBaseOptions({
      chart: { type: 'bar', stacked: !!config.stacked, toolbar: { show: true } },
      colors: config.columns.map(c => c.color),
      plotOptions: {
        bar: {
          borderRadius: 3,
          columnWidth: '55%',
          // En barras apiladas, el total de cada mes arriba de la barra.
          dataLabels: config.stacked
            ? { total: { enabled: true, formatter: (v: number) => (v ? label(v) : ''), offsetY: -4, style: { ...labelStyle, color: '#475569' } } }
            : { position: 'top' },
        },
      },
      // Valor de cada segmento (sin ceros).
      dataLabels: {
        enabled: true,
        formatter: (v: number) => (v ? label(v) : ''),
        offsetY: config.stacked ? 0 : -18,
        style: { ...labelStyle, colors: [config.stacked ? '#ffffff' : '#475569'] },
      },
      xaxis: { categories: config.rows.map(r => r.label) },
      yaxis: { labels: { formatter: (v: number) => config.format(v) } },
      // El total de cada serie en la leyenda.
      legend: {
        position: 'bottom',
        fontSize: '12px',
        formatter: (name: string, opts: any) => `${name}: ${config.format(columnTotal(config.columns[opts.seriesIndex]!.key))}`,
      },
      tooltip: { theme: 'dark', shared: true, intersect: false, y: { formatter: (v: number) => config.format(v) } },
    }),
    headers: [
      { title: config.firstColumn, key: 'label', align: 'start' as const },
      ...config.columns.map(c => ({ title: c.title, key: c.key, align: 'end' as const })),
    ],
    items: config.rows.map(r => ({ label: r.label, ...Object.fromEntries(config.columns.map(c => [c.key, config.format(r[c.key])])) })),
    totals: Object.fromEntries(config.columns.map(c => [c.key, config.format(columnTotal(c.key))])),
  }
}

const charts = computed(() => {
  const months = props.data.months.map(m => ({ ...m, label: monthLabel(m.month) }))
  return [
    buildChart({
      title: 'Descarga y retorno de vacíos',
      subtitle: 'Contenedores por mes de llegada (ETA)',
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
      subtitle: 'USD por mes de llegada (ETA)',
      icon: 'mdi-cash-multiple',
      file: 'demoras-facturacion',
      firstColumn: 'Mes de descarga',
      rows: months,
      stacked: true,
      format: money,
      compact: moneyCompact,
      columns: [
        { key: 'amount_invoiced', title: 'Facturado', color: '#2c4f8c' },
        { key: 'amount_pending', title: 'Pendiente por facturar', color: '#c62828' },
      ],
    }),
    buildChart({
      title: 'Pago a la naviera',
      subtitle: 'USD por mes de llegada (ETA)',
      icon: 'mdi-ferry',
      file: 'demoras-pago-naviera',
      firstColumn: 'Mes de descarga',
      rows: months,
      stacked: true,
      format: money,
      compact: moneyCompact,
      columns: [
        { key: 'line_paid', title: 'Pagado', color: '#00838f' },
        { key: 'line_pending', title: 'Pendiente de pago', color: '#f9a825' },
      ],
    }),
    buildChart({
      title: 'Antigüedad de pendientes',
      subtitle: 'Contenedores según días transcurridos desde la llegada (ETA)',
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

<style scoped>
.dem-summary {
  display: flex;
  flex-direction: column;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 14px;
  background: rgb(var(--v-theme-surface));
  min-width: 0;
}
.dem-summary-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
}
.dem-summary-icon {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background: rgba(var(--v-theme-primary), 0.1);
}
.dem-summary-title {
  font-size: 1.02rem;
  font-weight: 700;
  letter-spacing: -0.2px;
  line-height: 1.2;
}
.dem-summary-subtitle {
  font-size: 0.76rem;
  color: rgba(var(--v-theme-on-surface), 0.55);
}
</style>
