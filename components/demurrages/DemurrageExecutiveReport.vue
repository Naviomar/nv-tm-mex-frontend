<template>
  <!-- Reporte ejecutivo: una sola pantalla (filtros, indicadores y 6 gráficas); cada dato abre su detalle en un modal -->
  <div class="dx-root">
    <!-- Filtros -->
    <v-card class="dx-card dx-filters" elevation="0">
      <div class="dx-filter-field">
        <ACustomerSearch v-model="filters.customer_id" density="compact" />
      </div>
      <div class="dx-filter-field">
        <AGlobalSearch
          :onSearch="searchCustomerGroups"
          v-model="filters.customer_group_id"
          validate-key="customer_group_id"
          label="Grupo de clientes"
        />
      </div>
      <v-autocomplete
        v-model="filters.executive_id"
        :items="executives"
        item-title="name"
        item-value="id"
        label="Ejecutivo"
        prepend-inner-icon="mdi-account-tie"
        clearable
        density="compact"
        hide-details
        class="dx-filter-field"
      />
      <v-select
        v-model="filters.system"
        :items="systemOptions"
        item-title="title"
        item-value="value"
        label="Sistema"
        density="compact"
        hide-details
        class="dx-filter-small"
      />
      <v-select
        v-model="filters.is_parcial"
        :items="typeOptions"
        item-title="title"
        item-value="value"
        label="Tipo de demora"
        density="compact"
        hide-details
        class="dx-filter-small"
      />
      <v-select
        v-model="year"
        :items="yearOptions"
        label="Año de llegada"
        prepend-inner-icon="mdi-calendar-blank-outline"
        clearable
        density="compact"
        hide-details
        class="dx-filter-small"
        @update:model-value="applyYear"
      />
      <v-text-field v-model="filters.startDate" type="date" label="Fecha de llegada (ETA) desde" density="compact" hide-details clearable class="dx-filter-date" @update:model-value="onDateEdited" />
      <v-text-field v-model="filters.endDate" type="date" label="Fecha de llegada (ETA) hasta" density="compact" hide-details clearable class="dx-filter-date" @update:model-value="onDateEdited" />
      <v-btn-toggle v-model="preset" density="compact" variant="outlined" divided color="primary" @update:model-value="applyPreset">
        <v-btn value="month" size="small">Este mes</v-btn>
        <v-btn value="90" size="small">90 días</v-btn>
        <v-btn value="year" size="small">Este año</v-btn>
        <v-btn value="all" size="small">12 meses</v-btn>
      </v-btn-toggle>
      <v-btn color="primary" :loading="loading" prepend-icon="mdi-refresh" @click="load">Actualizar</v-btn>

      <v-menu location="bottom end">
        <template #activator="{ props: menu }">
          <v-btn v-bind="menu" variant="outlined" color="primary" prepend-icon="mdi-file-excel" :loading="downloading">Descargar Excel del correo</v-btn>
        </template>
        <v-list density="compact">
          <v-list-item prepend-icon="mdi-calendar-today" title="Correo diario" subtitle="Solo lo que cambió desde la foto anterior" @click="downloadExcel('daily')" />
          <v-list-item prepend-icon="mdi-calendar-week" title="Correo semanal" subtitle="Reporte completo, últimos 12 meses" @click="downloadExcel('weekly')" />
        </v-list>
      </v-menu>

      <v-menu :close-on-content-click="false" location="bottom end">
        <template #activator="{ props: menu }">
          <v-btn v-bind="menu" icon="mdi-help-circle-outline" variant="text" size="small" aria-label="Cómo leer este reporte" />
        </template>
        <v-card class="dx-help" elevation="8">
          <div class="dx-help-title">Cómo leer este reporte</div>
          <dl>
            <dt>Demora</dt>
            <dd>Cobro que se genera cuando un contenedor se queda más tiempo del permitido (días libres) antes de devolver el vacío.</dd>
            <dt>Días de demora</dt>
            <dd>Días transcurridos después del último día libre, hasta que se devuelve el vacío. Si aún no se devuelve, hasta hoy.</dd>
            <dt>Monto de demoras</dt>
            <dd>Lo que se le cobra al cliente por las demoras (con IVA, ya con descuento).</dd>
            <dt>Sin monto calculado</dt>
            <dd>Contenedores que ya pasaron sus días libres pero siguen en campo: su demora se calcula al devolver el vacío o al hacer un corte, así que aún cuentan como $0.</dd>
            <dt>Falta por cobrar</dt>
            <dd>Monto de demoras menos lo que el cliente ya pagó.</dd>
            <dt>Falta pagar a la naviera</dt>
            <dd>Lo que TM debe a la naviera por esas demoras (factura de la naviera menos lo ya pagado). En TM1 el pago se captura por referencia y se reparte entre sus contenedores según el costo de cada uno.</dd>
            <dt>TM1 / TM2</dt>
            <dd>TM1 es el sistema anterior y TM2 el actual. El reporte suma los dos.</dd>
          </dl>
        </v-card>
      </v-menu>
    </v-card>

    <v-alert v-if="error" type="error" variant="tonal" density="compact">{{ error }}</v-alert>
    <div v-if="data?.warnings?.length" class="dx-warnings">
      <div v-for="warning in data.warnings" :key="warning"><v-icon size="14" class="mr-1">mdi-information-outline</v-icon>{{ warning }}</div>
    </div>

    <template v-if="data">
      <!-- Indicadores -->
      <div class="dx-kpis">
        <button v-for="kpi in kpis" :key="kpi.label" type="button" class="dx-card dx-kpi" @click="openDetail({}, kpi.label, 'all')">
          <div class="dx-kpi-label">{{ kpi.label }}</div>
          <div class="dx-kpi-value" :class="kpi.class">{{ kpi.value }}</div>
          <div class="dx-kpi-hint">{{ kpi.hint }}</div>
        </button>
      </div>

      <!-- Gráficas -->
      <div class="dx-charts">
        <v-card v-for="chart in charts" :key="chart.id" class="dx-card dx-chart" elevation="0">
          <div class="dx-chart-header">
            <div class="min-w-0">
              <div class="dx-chart-title">{{ chart.title }}</div>
              <div class="dx-chart-subtitle">{{ chart.subtitle }}</div>
            </div>
            <v-btn size="x-small" variant="tonal" color="primary" prepend-icon="mdi-table-search" @click="openDetail({}, chart.title, chart.id)">
              Ver detalle
            </v-btn>
          </div>
          <div class="dx-chart-body">
            <client-only>
              <apexchart :type="chart.type" height="100%" :options="chart.options" :series="chart.series" />
            </client-only>
          </div>
        </v-card>
      </div>
    </template>

    <v-card v-else-if="!loading" class="dx-card dx-empty" elevation="0">
      <v-icon size="40" color="primary">mdi-chart-box-outline</v-icon>
      <div class="mt-2">Elige los filtros y pulsa «Actualizar».</div>
    </v-card>

    <!-- Detalle y origen de los datos -->
    <v-dialog v-model="detail.open" max-width="1280" scrollable>
      <v-card class="dx-modal">
        <div class="dx-modal-header">
          <div>
            <div class="dx-modal-title">{{ detail.title }}</div>
            <div class="dx-chart-subtitle">Contenedores que forman este dato</div>
          </div>
          <v-btn icon="mdi-close" variant="text" size="small" @click="detail.open = false" />
        </div>
        <v-divider />
        <v-card-text class="dx-modal-body">
          <v-tabs v-if="detailChart" v-model="detail.tab" density="compact" color="primary" class="mb-3">
            <v-tab value="chart" prepend-icon="mdi-chart-bar">Gráfica ampliada</v-tab>
            <v-tab value="rows" prepend-icon="mdi-table">Contenedores ({{ detail.loading ? '…' : formatInt(detail.rows.length) }})</v-tab>
          </v-tabs>
          <div v-if="detailChart && detail.tab === 'chart'" class="dx-modal-chart">
            <client-only>
              <apexchart :type="detailChart.type" height="100%" :options="detailChartOptions" :series="detailChart.series" />
            </client-only>
          </div>
          <div class="dx-source">
            <div class="dx-source-title"><v-icon size="16" class="mr-1">mdi-database-search-outline</v-icon>¿De dónde sale este dato?</div>
            <ul>
              <li v-for="line in sourceLines" :key="line">{{ line }}</li>
            </ul>
          </div>

          <div v-if="detail.loading && (!detailChart || detail.tab === 'rows')" class="d-flex justify-center pa-8"><v-progress-circular indeterminate color="primary" /></div>
          <template v-else-if="!detailChart || detail.tab === 'rows'">
            <div class="dx-modal-totals">
              <div v-for="t in detailTotals" :key="t.label">
                <div class="dx-kpi-label">{{ t.label }}</div>
                <div class="dx-modal-total-value" :class="t.class">{{ t.value }}</div>
              </div>
            </div>
            <v-text-field v-model="detail.search" density="compact" hide-details clearable placeholder="Buscar por referencia, cliente, ejecutivo o contenedor…" prepend-inner-icon="mdi-magnify" class="mb-2" />
            <v-data-table
              :headers="detailHeaders"
              :items="detail.rows"
              :search="detail.search"
              :items-per-page="15"
              density="compact"
              :sort-by="[{ key: 'outstanding', order: 'desc' }]"
            >
              <template #item.system="{ value }"><v-chip size="x-small" :color="value === 'TM1' ? 'grey' : 'primary'" variant="tonal">{{ value }}</v-chip></template>
              <template #item.total="{ value }">{{ money(value) }}</template>
              <template #item.paid="{ value }">{{ money(value) }}</template>
              <template #item.outstanding="{ value }"><b :class="value > 0 ? 'text-error' : 'text-success'">{{ money(value) }}</b></template>
              <template #item.line_pending="{ item }">{{ item.line_status === 'Sin dato (TM1)' ? 'Sin dato' : money(item.line_pending) }}</template>
              <template #item.collection_status="{ value }">{{ statusLabel(value) }}</template>
              <template #item.days="{ item }">
                <v-chip size="x-small" :color="bucketColor(item.bucket_label)" variant="tonal">{{ item.days }} días</v-chip>
              </template>
              <template #item.returned="{ value }">
                <v-chip size="x-small" :color="value ? 'success' : 'warning'" variant="tonal">{{ value ? 'Devuelto' : 'Sin devolver' }}</v-chip>
              </template>
            </v-data-table>
          </template>
        </v-card-text>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { useTheme } from 'vuetify'

const { $api } = useNuxtApp()
const theme = useTheme()
const loadingStore = useLoadingStore()
const { formatInt, formatNumber, apexBaseOptions } = useReportFormatters()

const money = (v: number) => `$${formatNumber(v)}`
const moneyCompact = (v: number) =>
  Math.abs(v) >= 1000 ? `$${(v / 1000).toLocaleString('en-US', { maximumFractionDigits: 1 })}k` : `$${Math.round(v)}`

const systemOptions = [
  { value: 'all', title: 'TM1 y TM2' },
  { value: 'tm2', title: 'Solo TM2' },
  { value: 'tm1', title: 'Solo TM1' },
]
const typeOptions = [
  { value: null, title: 'Todas' },
  { value: 0, title: 'Total' },
  { value: 1, title: 'Parcial' },
]

const filters = ref<any>({ customer_id: '', customer_group_id: '', executive_id: null, system: 'all', is_parcial: null, startDate: null, endDate: null })
const preset = ref<string | null>('all')
const executives = ref<{ id: number; name: string }[]>([])
const data = ref<any>(null)
const loading = ref(false)
const error = ref('')

const pad = (n: number) => String(n).padStart(2, '0')
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

const year = ref<number | null>(null)
const yearOptions = computed(() => {
  const current = new Date().getFullYear()
  return Array.from({ length: current - 2021 }, (_, i) => current - i)
})
// Un año completo de fechas de llegada (ETA); el reporte solo cuenta lo que ya llegó, así que el año en curso llega hasta ayer.
const applyYear = (value: number | null) => {
  preset.value = null
  if (value) {
    filters.value.startDate = `${value}-01-01`
    filters.value.endDate = `${value}-12-31`
    load()
  } else {
    applyPreset('all')
  }
}
// Al editar las fechas a mano, el año y el atajo elegidos dejan de describir el periodo.
const onDateEdited = () => {
  year.value = null
  preset.value = null
}

const applyPreset = (value: string | null) => {
  if (value) year.value = null
  const today = new Date()
  filters.value.endDate = value && value !== 'all' ? iso(today) : null
  if (value === 'month') filters.value.startDate = iso(new Date(today.getFullYear(), today.getMonth(), 1))
  else if (value === '90') filters.value.startDate = iso(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 90))
  else if (value === 'year') filters.value.startDate = iso(new Date(today.getFullYear(), 0, 1))
  else filters.value.startDate = null
  load()
}

const searchCustomerGroups = async () => {
  try {
    loadingStore.loading = true
    return await $api.consigneeGroups.searchByName({ name: filters.value.customer_id })
  } catch (e) {
    console.error(e)
  } finally {
    setTimeout(() => loadingStore.stop(), 250)
  }
}

const query = () => {
  const q: Record<string, any> = {}
  for (const [key, value] of Object.entries(filters.value)) {
    if (value !== null && value !== '' && value !== undefined) q[key] = value
  }
  return q
}

const downloading = ref(false)
// Mismo Excel que se adjunta al correo (diario: cambios; semanal: completo). No depende de los filtros de pantalla.
const downloadExcel = async (period: 'daily' | 'weekly') => {
  try {
    downloading.value = true
    const response = (await $api.demurrages.reportExecutiveExcel({ query: { period } })) as any
    const link = document.createElement('a')
    link.href = window.URL.createObjectURL(new Blob([response], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }))
    link.download = `${period === 'daily' ? 'cambios-demoras' : 'demoras'}-${iso(new Date()).replaceAll('-', '')}.xlsx`
    link.click()
  } catch (e) {
    console.error(e)
    error.value = period === 'daily' ? 'No se pudo descargar el Excel. El diario necesita una fotografía anterior con la cual comparar.' : 'No se pudo descargar el Excel.'
  } finally {
    downloading.value = false
  }
}

const load = async () => {
  try {
    loading.value = true
    error.value = ''
    data.value = await $api.demurrages.reportExecutive({ query: query() })
  } catch (e) {
    console.error(e)
    error.value = 'No se pudo generar el reporte ejecutivo.'
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  load()
  try {
    const response: any = await $api.importRepo.getExecutives()
    executives.value = response?.data ?? []
  } catch (e) {
    console.error(e)
  }
})

// Nombres de estado de cobro en lenguaje llano (el sistema los maneja con otros nombres internos).
const STATUS_LABELS: Record<string, string> = {
  Cobrado: 'Pagado completo',
  'Cobro parcial': 'Pago parcial',
  'Facturado, sin cobrar': 'Facturado, sin pago',
  'Por facturar': 'Sin factura',
  'Sin monto': 'Sin monto',
}
const statusLabel = (status: string) => STATUS_LABELS[status] ?? status

// ---- Indicadores ----
const kpis = computed(() => {
  const t = data.value.totals
  const paidPct = t.amount ? Math.round((t.paid / t.amount) * 100) : 0
  return [
    { label: 'Contenedores con demora', value: formatInt(t.containers), hint: `${formatInt(t.pending_return)} sin devolver el vacío · ${formatInt(t.uncalculated)} aún sin monto calculado` },
    { label: 'Monto de demoras', value: money(t.amount), hint: `Ya calculado, a cobrar a clientes · promedio ${t.avg_days} días` },
    { label: 'Ya cobrado', value: money(t.paid), hint: `${paidPct}% del monto de demoras`, class: 'text-success' },
    { label: 'Falta por cobrar', value: money(t.outstanding), hint: `${money(t.to_invoice)} ni siquiera se han facturado`, class: 'text-error' },
    { label: 'Falta pagar a la naviera', value: money(t.line_pending), hint: 'Facturado por la naviera y aún sin pagar (TM1 y TM2)', class: 'text-warning' },
  ]
})

// ---- Gráficas ----
const dark = computed(() => theme.global.current.value.dark)
const fore = computed(() => (dark.value ? '#cbd5e1' : '#475569'))
const bucketColor = (label: string) => (label === 'Hasta 15 días' ? 'warning' : label === '16 a 30 días' ? 'orange-darken-2' : 'error')

type Drill = Record<string, any>
const short = (text: string, max = 22) => (text.length > max ? `${text.slice(0, max - 1)}…` : text)

const baseOptions = (config: { colors: string[]; categories: string[]; stacked?: boolean; horizontal?: boolean; fmt: (v: number) => string; onPick: (index: number) => void }) =>
  apexBaseOptions({
    chart: {
      type: 'bar',
      stacked: !!config.stacked,
      foreColor: fore.value,
      toolbar: { show: false },
      dropShadow: { enabled: false },
      events: { dataPointSelection: (_e: any, _c: any, cfg: any) => config.onPick(cfg.dataPointIndex) },
    },
    colors: config.colors,
    plotOptions: {
      bar: {
        horizontal: !!config.horizontal,
        borderRadius: 3,
        columnWidth: '50%',
        barHeight: '62%',
        dataLabels: config.stacked ? { total: { enabled: true, formatter: (v: number) => (v ? config.fmt(v) : ''), style: { fontSize: '11px', fontWeight: 700, color: fore.value } } } : undefined,
      },
    },
    // En barras horizontales solo se muestra el total: los segmentos no caben.
    dataLabels: { enabled: !config.horizontal || !config.stacked, formatter: (v: number) => (v ? config.fmt(v) : ''), style: { fontSize: '10px', colors: ['#ffffff'] } },
    xaxis: { categories: config.categories, labels: { formatter: config.horizontal ? (v: any) => config.fmt(Number(v)) : undefined } },
    yaxis: { labels: { formatter: config.horizontal ? undefined : (v: number) => config.fmt(v) } },
    legend: { position: 'bottom', fontSize: '11px', markers: { size: 5 } },
    grid: { borderColor: dark.value ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)' },
    tooltip: { theme: 'dark', shared: true, intersect: false, y: { formatter: (v: number) => config.fmt(v) } },
  })

const charts = computed(() => {
  const d = data.value
  const buckets: any[] = d.buckets
  const customers: any[] = d.customers.slice(0, 6)
  const executivesTop: any[] = d.executives.slice(0, 8)
  const systems: any[] = d.systems.filter((s: any) => s.containers > 0)
  const collection: any[] = d.collection.filter((c: any) => c.containers > 0)

  const statusColors: Record<string, string> = {
    Cobrado: '#2e7d32', 'Cobro parcial': '#f9a825', 'Facturado, sin cobrar': '#1565c0', 'Por facturar': '#c62828', 'Sin monto': '#9e9e9e',
  }

  const paidVsPending = (rows: any[]) => [
    { name: 'Ya cobrado', data: rows.map(r => r.paid) },
    { name: 'Falta por cobrar', data: rows.map(r => r.outstanding) },
  ]

  return [
    {
      id: 'buckets-money',
      type: 'bar',
      title: 'Cuánto falta por cobrar, según antigüedad',
      subtitle: 'USD por días de demora acumulados',
      series: paidVsPending(buckets),
      options: baseOptions({
        colors: ['#2e7d32', '#c62828'], categories: buckets.map(b => b.label), stacked: true, fmt: moneyCompact,
        onPick: i => openDetail({ bucket: buckets[i].key }, `Falta por cobrar · ${buckets[i].label}`, 'buckets-money'),
      }),
    },
    {
      id: 'buckets-containers',
      type: 'bar',
      title: 'Contenedores con demora, según antigüedad',
      subtitle: 'Cuántos ya devolvieron el vacío y cuántos no',
      series: [
        { name: 'Vacío devuelto', data: buckets.map(b => b.containers - b.pending_return) },
        { name: 'Vacío sin devolver', data: buckets.map(b => b.pending_return) },
      ],
      options: baseOptions({
        colors: ['#00838f', '#ef6c00'], categories: buckets.map(b => b.label), stacked: true, fmt: formatInt,
        onPick: i => openDetail({ bucket: buckets[i].key }, `Contenedores · ${buckets[i].label}`, 'buckets-containers'),
      }),
    },
    {
      id: 'executives',
      type: 'bar',
      title: 'Por ejecutivo: cobrado y por cobrar',
      subtitle: 'Top 8 con más dinero pendiente (USD)',
      series: paidVsPending(executivesTop),
      options: baseOptions({
        colors: ['#2e7d32', '#c62828'], categories: executivesTop.map(e => short(e.label)), stacked: true, horizontal: true, fmt: moneyCompact,
        onPick: i => openDetail({ drill_executive: executivesTop[i].key }, `Ejecutivo · ${executivesTop[i].label}`, 'executives'),
      }),
    },
    {
      id: 'customers',
      type: 'bar',
      title: 'Clientes que más deben',
      subtitle: 'Top 6 con más dinero pendiente (USD)',
      series: paidVsPending(customers),
      options: baseOptions({
        colors: ['#2e7d32', '#c62828'], categories: customers.map(c => short(c.label, 24)), stacked: true, horizontal: true, fmt: moneyCompact,
        onPick: i => openDetail({ drill_customer: customers[i].key }, `Cliente · ${customers[i].label}`, 'customers'),
      }),
    },
    {
      id: 'collection',
      type: 'bar',
      title: 'En qué punto del cobro está el dinero',
      subtitle: 'Monto de demoras (USD) según facturación y pago',
      series: [{ name: 'Monto de demoras', data: collection.map(c => c.amount) }],
      options: {
        ...baseOptions({
          colors: collection.map(c => statusColors[c.status] ?? '#607d8b'), categories: collection.map(c => statusLabel(c.status)), horizontal: true, fmt: moneyCompact,
          onPick: i => openDetail({ collection: collection[i].status }, `Cobro · ${statusLabel(collection[i].status)}`, 'collection'),
        }),
        legend: { show: false },
        plotOptions: { bar: { horizontal: true, distributed: true, borderRadius: 3, barHeight: '62%' } },
      },
    },
    {
      id: 'systems',
      type: 'bar',
      title: 'TM1 (anterior) vs TM2 (actual)',
      subtitle: 'Cobrado y por cobrar en cada sistema (USD)',
      series: paidVsPending(systems),
      options: baseOptions({
        colors: ['#2e7d32', '#c62828'], categories: systems.map(s => s.system), stacked: true, fmt: moneyCompact,
        onPick: i => openDetail({ drill_system: systems[i].system }, `Sistema · ${systems[i].system}`, 'systems'),
      }),
    },
  ]
})

// ---- Detalle ----
const SOURCES: Record<string, string[]> = {
  all: [
    'Contenedores de importación marítima que ya rebasaron su último día libre y tienen cobro de demora. Solo referencias con fecha de llegada (ETA/ATA) anterior a hoy.',
    'TM2: módulo de Demoras y detenciones, con cliente asignado. TM1: sistema anterior, leído en vivo.',
    'Días de demora = del último día libre hasta que se devuelve el vacío (si no se ha devuelto, hasta hoy).',
  ],
  'buckets-money': [
    'Monto de demoras = subtotal + IVA de la demora, ya con descuento.',
    'Ya cobrado = lo pagado en las facturas al cliente (TM2: líneas de demora de las facturas TM/WM; TM1: pagos y coberturas registrados).',
    'Falta por cobrar = monto de demoras menos ya cobrado. Rangos: hasta 15, 16 a 30 y más de 30 días de demora.',
  ],
  'buckets-containers': [
    'Vacío devuelto: la demora es Total y ya tiene fecha de devolución del vacío.',
    'Vacío sin devolver: la demora sigue corriendo y se cuenta hasta hoy.',
  ],
  executives: [
    'El ejecutivo es el de la referencia (TM2) o el que tenía asignada en TM1; los nombres de ambos sistemas se unifican.',
    'Ordenado por lo que falta por cobrar. Respeta todos los filtros de arriba.',
  ],
  customers: [
    'Agrupado por el cliente de la referencia; ordenado por lo que falta por cobrar.',
    'Respeta todos los filtros de arriba.',
  ],
  collection: [
    'Sin factura: aún no se factura la demora al cliente. Facturado, sin pago: hay factura pero el cliente no ha pagado nada.',
    'Pago parcial: el cliente pagó una parte. Pagado completo: no queda saldo.',
  ],
  systems: [
    'Compara lo que viene de TM1 (sistema anterior) contra TM2 (sistema actual).',
    'Ambos sistemas filtran por la fecha de llegada (ETA); si TM1 no tiene ETA válida se usa su fecha de salida (ETD).',
    'Solo cuentan referencias cuya llegada (ATA o ETA) es anterior a hoy.',
  ],
}
const SOURCE_FOOTER = 'Importes en USD. El Excel de «Estatus» trae este mismo detalle contenedor por contenedor.'

const detail = reactive<{ open: boolean; loading: boolean; title: string; id: string; rows: any[]; totals: any; search: string; tab: 'chart' | 'rows' }>({
  open: false, loading: false, title: '', id: 'all', rows: [], totals: null, search: '', tab: 'rows',
})
// La gráfica que originó el detalle, para verla ampliada y con herramientas (zoom, descarga) dentro del modal.
const detailChart = computed(() => charts.value.find(c => c.id === detail.id) ?? null)
const detailChartOptions = computed(() => {
  const chart: any = detailChart.value
  if (!chart) return {}
  return {
    ...chart.options,
    chart: { ...chart.options.chart, events: {}, toolbar: { show: true } },
    dataLabels: { ...chart.options.dataLabels, style: { ...chart.options.dataLabels?.style, fontSize: '12px' } },
  }
})
const sourceLines = computed(() => [...(SOURCES[detail.id] ?? SOURCES.all!), SOURCE_FOOTER])

const openDetail = async (drill: Drill, title: string, id: string) => {
  // «Ver detalle» (sin filtro de barra) abre primero la gráfica ampliada; una barra o indicador abre sus contenedores.
  const wantsChart = Object.keys(drill).length === 0 && charts.value.some(c => c.id === id)
  Object.assign(detail, { open: true, loading: true, title, id, rows: [], totals: null, search: '', tab: wantsChart ? 'chart' : 'rows' })
  try {
    const response: any = await $api.demurrages.reportExecutiveDetail({ query: { ...query(), ...drill } })
    detail.rows = response.rows
    detail.totals = response.totals
  } catch (e) {
    console.error(e)
    detail.open = false
  } finally {
    detail.loading = false
  }
}

const detailTotals = computed(() => {
  const t = detail.totals
  if (!t) return []
  return [
    { label: 'Contenedores', value: formatInt(t.containers) },
    { label: 'Monto de demoras', value: money(t.amount) },
    { label: 'Ya cobrado', value: money(t.paid), class: 'text-success' },
    { label: 'Falta por cobrar', value: money(t.outstanding), class: 'text-error' },
    { label: 'Falta pagar a la naviera', value: money(t.line_pending), class: 'text-warning' },
  ]
})

const detailHeaders = [
  { title: 'Referencia', key: 'reference' },
  { title: 'Sistema', key: 'system', align: 'center' as const },
  { title: 'Cliente', key: 'customer' },
  { title: 'Ejecutivo', key: 'executive' },
  { title: 'Naviera', key: 'line' },
  { title: 'Contenedor', key: 'container' },
  { title: 'Vacío', key: 'returned', align: 'center' as const },
  { title: 'Días de demora', key: 'days', align: 'center' as const },
  { title: 'Monto de demoras', key: 'total', align: 'end' as const },
  { title: 'Ya cobrado', key: 'paid', align: 'end' as const },
  { title: 'Falta por cobrar', key: 'outstanding', align: 'end' as const },
  { title: 'Cobro', key: 'collection_status' },
  { title: 'Facturas', key: 'invoices' },
  { title: 'Falta pagar a naviera', key: 'line_pending', align: 'end' as const },
]
</script>

<style scoped>
.dx-root {
  display: flex;
  flex-direction: column;
  gap: 12px;
  /* Una sola pantalla: alto de la ventana menos encabezado de la página */
  height: calc(100vh - 230px);
  min-height: 600px;
  min-width: 0;
}
.dx-card {
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 14px;
  background: rgb(var(--v-theme-surface));
}
.dx-filters {
  flex: 0 0 auto;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
}
.dx-filter-field { flex: 1 1 170px; min-width: 150px; }
.dx-filter-small { flex: 0 1 140px; min-width: 120px; }
.dx-filter-date { flex: 0 1 145px; min-width: 135px; }
.dx-warnings { flex: 0 0 auto; font-size: 0.75rem; color: rgba(var(--v-theme-on-surface), 0.65); padding: 0 4px; }
.dx-help { width: 380px; max-width: 90vw; padding: 14px 16px; font-size: 0.8rem; }
.dx-help-title { font-weight: 700; margin-bottom: 6px; }
.dx-help dt { font-weight: 700; margin-top: 8px; }
.dx-help dd { margin: 0; color: rgba(var(--v-theme-on-surface), 0.75); }
.dx-kpis {
  flex: 0 0 auto;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 12px;
}
.dx-kpi {
  text-align: left;
  padding: 10px 14px;
  cursor: pointer;
  transition: box-shadow 0.15s;
}
.dx-kpi:hover { box-shadow: 0 2px 10px rgba(0, 0, 0, 0.12); }
.dx-kpi-label { font-size: 0.74rem; color: rgba(var(--v-theme-on-surface), 0.65); }
.dx-kpi-value { font-size: 1.5rem; font-weight: 700; line-height: 1.2; }
.dx-kpi-hint { font-size: 0.7rem; color: rgba(var(--v-theme-on-surface), 0.6); }
.dx-charts {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  grid-template-rows: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.dx-chart { display: flex; flex-direction: column; min-height: 0; min-width: 0; padding: 10px 14px 6px; }
.dx-chart-header { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.dx-chart-title { font-size: 0.92rem; font-weight: 700; line-height: 1.2; }
.dx-chart-subtitle { font-size: 0.72rem; color: rgba(var(--v-theme-on-surface), 0.6); }
.dx-chart-body { flex: 1; min-height: 0; }
.dx-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; flex: 1; }
.dx-modal-header { display: flex; align-items: center; justify-content: space-between; padding: 14px 20px; }
.dx-modal-title { font-size: 1.1rem; font-weight: 700; }
.dx-modal-body { padding: 16px 20px; }
.dx-modal-chart { height: 420px; margin-bottom: 14px; }
.dx-source {
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-left: 3px solid rgb(var(--v-theme-primary));
  border-radius: 8px;
  padding: 10px 14px;
  margin-bottom: 14px;
  font-size: 0.8rem;
}
.dx-source-title { font-weight: 700; margin-bottom: 4px; }
.dx-source ul { margin: 0; padding-left: 18px; color: rgba(var(--v-theme-on-surface), 0.75); }
.dx-modal-totals { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 12px; margin-bottom: 12px; }
.dx-modal-total-value { font-size: 1.15rem; font-weight: 700; }
@media (max-width: 1500px) {
  .dx-root { height: auto; }
  .dx-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .dx-charts { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: none; }
  .dx-chart { height: 320px; }
}
@media (max-width: 900px) {
  .dx-charts { grid-template-columns: 1fr; }
}
</style>
