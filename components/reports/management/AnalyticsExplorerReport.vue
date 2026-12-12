<template>
  <div class="explorer">
    <!-- Encabezado -->
    <div class="ex-header">
      <div class="ex-header-icon"><v-icon color="white" size="28">mdi-chart-box-outline</v-icon></div>
      <div>
        <h2 class="ex-title">Explorador de carga y profit</h2>
        <p class="ex-subtitle">Cualquier corte de la operación marítima (TM1 + TM2): arma la consulta, mira el resultado y descárgalo.</p>
      </div>
      <v-spacer />
      <v-chip v-if="catalog?.data_as_of" size="small" variant="tonal" prepend-icon="mdi-database-clock-outline">Datos al {{ formatStamp(catalog.data_as_of) }}</v-chip>
    </div>

    <div v-if="loadingCatalog" class="d-flex justify-center pa-12"><v-progress-circular indeterminate color="primary" size="48" /></div>

    <div v-else-if="catalog" class="pa-4 d-flex flex-column ga-4">
      <!-- Plantillas -->
      <div class="d-flex flex-wrap ga-2 align-center">
        <span class="text-caption text-medium-emphasis mr-1">Plantillas</span>
        <v-chip v-for="t in catalog.templates" :key="t.key" size="small" variant="outlined" color="primary" :prepend-icon="t.icon" @click="applyTemplate(t)">
          {{ t.label }}
        </v-chip>
      </div>

      <!-- Constructor -->
      <v-card class="tm-panel pa-4" elevation="0">
        <div class="d-flex flex-wrap align-center ga-3 mb-3">
          <span class="text-caption text-medium-emphasis">Servicio</span>
          <v-btn-toggle v-model="ui.service" mandatory density="comfortable" variant="outlined" divided color="primary">
            <v-btn v-for="svc in catalog.services" :key="svc.key" :value="svc.key" size="small" class="text-none">{{ svc.label }}</v-btn>
          </v-btn-toggle>
        </div>
        <v-row dense>
          <v-col cols="12" md="4">
            <v-select
              v-model="ui.rows" :items="dimensionItems" item-title="title" item-value="value" label="Filas" multiple chips closable-chips
              density="comfortable" variant="outlined" hide-details :hint="`Hasta ${catalog.limits.max_row_dimensions}`" persistent-hint
              @update:model-value="limitRows"
            />
          </v-col>
          <v-col cols="12" md="3">
            <v-select
              v-model="uiColumn" :items="dimensionItems" item-title="title" item-value="value" label="Columnas" clearable
              density="comfortable" variant="outlined" hide-details
            />
          </v-col>
          <v-col cols="12" md="5">
            <v-select
              v-model="ui.measures" :items="measureItems" item-title="title" item-value="value" label="Medir" multiple chips closable-chips
              density="comfortable" variant="outlined" hide-details
            />
          </v-col>
        </v-row>

        <v-row dense class="mt-1">
          <v-col cols="12" sm="6" md="2">
            <v-select v-model="ui.period.base" :items="periodBases" item-title="label" item-value="key" label="Fecha base" density="comfortable" variant="outlined" hide-details />
          </v-col>
          <v-col cols="6" md="2"><v-text-field v-model="ui.period.from" type="date" label="Desde" density="comfortable" variant="outlined" hide-details clearable /></v-col>
          <v-col cols="6" md="2"><v-text-field v-model="ui.period.to" type="date" label="Hasta" density="comfortable" variant="outlined" hide-details clearable /></v-col>
          <v-col cols="12" sm="6" md="3">
            <v-select
              v-model="ui.period.no_eta" :items="[{ t: 'Incluir como «SIN ETA»', v: 'separate' }, { t: 'Excluir', v: 'exclude' }]" item-title="t" item-value="v"
              :label="`Referencias sin ${baseLabel}`" density="comfortable" variant="outlined" hide-details :disabled="ui.period.base === 'created'"
            />
          </v-col>
          <v-col cols="6" md="1"><v-select v-model="ui.limit" :items="[10, 20, 50, 100, 200, 500]" label="Filas máx." density="comfortable" variant="outlined" hide-details /></v-col>
          <v-col cols="6" md="2"><v-select v-model="ui.order_by" :items="orderItems" item-title="title" item-value="value" label="Ordenar por" density="comfortable" variant="outlined" hide-details /></v-col>
        </v-row>

        <!-- Filtros -->
        <!-- Análisis -->
        <v-row dense class="mt-1">
          <v-col cols="12" md="7">
            <v-select
              v-model="ui.calculations" :items="catalog.calculations" item-title="label" item-value="key" label="Análisis (cálculos sobre la tabla)" multiple chips closable-chips
              density="comfortable" variant="outlined" hide-details clearable
            />
          </v-col>
          <v-col cols="12" md="5">
            <v-select
              v-model="ui.calc_measure" :items="additiveSelected" item-title="title" item-value="value" label="Calcular sobre la medida" density="comfortable" variant="outlined" hide-details
              :disabled="!ui.calculations.length || !additiveSelected.length" clearable
            />
          </v-col>
        </v-row>

        <div class="mt-3">
          <div v-for="(filter, index) in ui.filters" :key="index" class="d-flex flex-wrap ga-2 align-center mb-2">
            <v-select
              v-model="filter.field" :items="filterItems" item-title="title" item-value="value" label="Filtro" density="compact" variant="outlined" hide-details
              style="max-width: 260px" @update:model-value="filter.values = []"
            />
            <v-btn-toggle v-model="filter.op" mandatory density="compact" variant="outlined" divided color="primary">
              <v-btn value="in" size="small">es</v-btn>
              <v-btn value="not_in" size="small">no es</v-btn>
            </v-btn-toggle>
            <v-autocomplete
              v-model="filter.values" :items="itemsFor(filter)" item-title="title" item-value="value" label="Valores" multiple chips closable-chips clear-on-select
              density="compact" variant="outlined" hide-details style="min-width: 280px; flex: 1"
              :loading="searching === filter.field" :no-filter="isRemote(filter)" @update:search="(q: string) => searchValues(filter, q)"
            />
            <v-btn icon="mdi-close" size="small" variant="text" @click="ui.filters.splice(index, 1)" />
          </div>
          <v-menu>
            <template #activator="{ props: menu }">
              <v-btn v-bind="menu" size="small" variant="tonal" color="primary" prepend-icon="mdi-filter-plus-outline">Agregar filtro</v-btn>
            </template>
            <v-list density="compact">
              <v-list-item v-for="item in filterItems" :key="item.value" :title="item.title" @click="addFilter(item.value)" />
            </v-list>
          </v-menu>
        </div>

        <div class="d-flex flex-wrap ga-2 align-center mt-4">
          <v-btn color="primary" prepend-icon="mdi-play" :loading="running" :disabled="!ui.measures.length" @click="run">Consultar</v-btn>
          <v-btn variant="outlined" color="success" prepend-icon="mdi-file-excel-outline" :loading="exporting" :disabled="!result" @click="exportExcel">Excel</v-btn>
          <v-btn variant="outlined" prepend-icon="mdi-link-variant" :disabled="!result" @click="copyLink">Copiar enlace</v-btn>
          <v-menu :close-on-content-click="false" location="bottom">
            <template #activator="{ props: menu }">
              <v-btn v-bind="menu" variant="outlined" prepend-icon="mdi-content-save-outline">Guardados<v-chip v-if="saved.length" size="x-small" class="ml-2">{{ saved.length }}</v-chip></v-btn>
            </template>
            <v-card min-width="320">
              <v-card-text>
                <div class="d-flex ga-2">
                  <v-text-field v-model="saveName" label="Nombre" density="compact" variant="outlined" hide-details />
                  <v-btn color="primary" :disabled="!saveName.trim()" @click="saveCurrent">Guardar</v-btn>
                </div>
                <v-list v-if="saved.length" density="compact" class="mt-2">
                  <v-list-item v-for="(item, i) in saved" :key="item.name" :title="item.name" @click="loadSaved(item)">
                    <template #append><v-btn icon="mdi-delete-outline" size="x-small" variant="text" @click.stop="removeSaved(i)" /></template>
                  </v-list-item>
                </v-list>
                <div v-else class="text-caption text-medium-emphasis mt-2">Aún no tienes consultas guardadas.</div>
              </v-card-text>
            </v-card>
          </v-menu>
        </div>
      </v-card>

      <!-- Resultado -->
      <div v-if="running && !result" class="d-flex justify-center pa-8"><v-progress-circular indeterminate color="primary" size="40" /></div>

      <template v-if="result">
        <div class="d-flex flex-wrap align-center ga-2">
          <div class="text-subtitle-1 font-weight-medium">{{ result.title }}</div>
          <v-chip size="x-small" variant="tonal">{{ result.duration_ms }} ms</v-chip>
        </div>

        <v-alert v-if="result.truncated" type="info" variant="tonal" density="compact">Se muestran las primeras {{ result.spec.limit }} filas; los totales incluyen todo.</v-alert>
        <v-alert v-if="result.columns_truncated" type="info" variant="tonal" density="compact">Se muestran {{ result.columns.length }} columnas ({{ isPeriodColumn ? 'las más recientes' : 'las de mayor valor' }}); los totales incluyen todas.</v-alert>
        <v-alert v-for="note in coverageNotes" :key="note.key" type="warning" variant="tonal" density="compact" icon="mdi-database-alert-outline">{{ note.text }}</v-alert>

        <!-- Hallazgos -->
        <v-card v-if="result.findings?.length" class="tm-panel pa-3" elevation="0">
          <div class="text-subtitle-2 mb-2"><v-icon size="18" class="mr-1">mdi-lightbulb-on-outline</v-icon>Hallazgos</div>
          <div class="d-flex flex-column ga-2">
            <div
              v-for="f in result.findings" :key="f.key" class="finding d-flex align-start ga-2" :class="{ 'cell-link': !!f.cell }"
              @click="f.cell && openFinding(f)"
            >
              <v-icon :color="toneColor(f.tone)" size="20" class="mt-1">{{ f.icon }}</v-icon>
              <span class="text-body-2">{{ f.text }}<v-icon v-if="f.cell" size="14" class="ml-1 text-medium-emphasis">mdi-open-in-new</v-icon></span>
            </div>
          </div>
        </v-card>

        <!-- Totales -->
        <div class="d-flex flex-wrap ga-3">
          <v-card v-for="m in result.measures" :key="m.key" class="tm-panel pa-3" elevation="0" min-width="150">
            <div class="text-caption text-medium-emphasis">{{ m.label }}</div>
            <div class="text-h6">{{ fmt(result.totals.values[m.key], m.format) }}</div>
          </v-card>
        </div>

        <!-- Gráfica -->
        <v-card v-if="result.rows.length" class="tm-panel pa-3" elevation="0">
          <div class="d-flex flex-wrap align-center ga-3 mb-2">
            <span class="text-subtitle-2">Gráfica</span>
            <v-select v-model="chartMeasure" :items="result.measures" item-title="label" item-value="key" density="compact" variant="outlined" hide-details style="max-width: 240px" />
            <v-switch v-if="result.columns.length" v-model="chartStacked" label="Apiladas" density="compact" hide-details color="primary" />
            <span v-if="chartNote" class="text-caption text-medium-emphasis">{{ chartNote }}</span>
          </div>
          <ClientOnly>
            <apexchart type="bar" :height="smAndDown ? 300 : 360" :options="chartOptions" :series="chartSeries" />
          </ClientOnly>
        </v-card>

        <!-- Tabla dinámica -->
        <v-card class="tm-panel" elevation="0">
          <div ref="pivotWrap" class="pivot-wrap">
            <v-table density="compact" fixed-header class="pivot">
              <thead>
                <tr>
                  <th v-for="d in result.dimensions" :key="d.key" :rowspan="result.columns.length ? 2 : 1" class="text-left">{{ d.label }}</th>
                  <th v-if="!result.dimensions.length" :rowspan="result.columns.length ? 2 : 1" class="text-left">Total</th>
                  <th v-for="c in result.columns" :key="c.key" :colspan="result.measures.length" class="text-center tm-muted">
                    {{ c.label }}<v-chip v-if="isOpen(c.key)" size="x-small" class="ml-1" variant="tonal" color="warning">en curso</v-chip>
                  </th>
                  <th v-if="result.columns.length" :colspan="result.measures.length" class="text-center">Total</th>
                  <template v-else><th v-for="m in result.measures" :key="m.key" class="text-right">{{ m.label }}</th></template>
                  <th v-for="x in extraColumns" :key="x.key" :rowspan="result.columns.length ? 2 : 1" class="text-right">{{ x.label }}</th>
                </tr>
                <tr v-if="result.columns.length">
                  <template v-for="c in result.columns" :key="c.key"><th v-for="m in result.measures" :key="m.key" class="text-right tm-muted">{{ m.label }}</th></template>
                  <th v-for="m in result.measures" :key="m.key" class="text-right">{{ m.label }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, i) in result.rows" :key="i" :class="{ 'others-row': row.others }">
                  <td v-for="(d, di) in result.dimensions" :key="d.key" class="text-left">{{ row.others ? (di === 0 ? row.label : '') : valueLabel(d.key, row.keys[d.key]) }}</td>
                  <td v-if="!result.dimensions.length" class="text-left font-weight-medium">Total</td>
                  <template v-for="c in result.columns" :key="c.key">
                    <td v-for="m in result.measures" :key="m.key" class="text-right" :class="{ 'cell-link': !row.others }" @click="!row.others && row.cells[c.key] && openDetail(row, c.key)">
                      {{ row.cells[c.key] ? fmt(row.cells[c.key][m.key], m.format) : '' }}
                      <div v-if="m.key === result.spec.calc_measure && cellDelta(row, c.key)" class="delta" :class="cellDelta(row, c.key)!.cls">{{ cellDelta(row, c.key)!.text }}</div>
                    </td>
                  </template>
                  <td v-for="m in result.measures" :key="'t' + m.key" class="text-right font-weight-medium" :class="{ 'cell-link': !row.others }" @click="!row.others && openDetail(row, null)">{{ fmt(row.values[m.key], m.format) }}</td>
                  <td v-for="x in extraColumns" :key="x.key" class="text-right" :class="x.key === 'delta_pct' ? deltaClass(row.calc?.delta_pct, row.calc?.delta) : ''">{{ extraValue(row, x.key) }}</td>
                </tr>
              </tbody>
              <tfoot>
                <tr class="font-weight-bold">
                  <td :colspan="Math.max(result.dimensions.length, 1)" class="text-left">TOTAL</td>
                  <template v-for="c in result.columns" :key="c.key">
                    <td v-for="m in result.measures" :key="m.key" class="text-right">
                      {{ fmt(result.totals.cells[c.key]?.[m.key], m.format) }}
                      <div v-if="m.key === result.spec.calc_measure && totalDelta(c.key)" class="delta" :class="totalDelta(c.key)!.cls">{{ totalDelta(c.key)!.text }}</div>
                    </td>
                  </template>
                  <td v-for="m in result.measures" :key="'g' + m.key" class="text-right">{{ fmt(result.totals.values[m.key], m.format) }}</td>
                  <td v-for="x in extraColumns" :key="x.key" class="text-right">{{ x.key === 'share' ? '100%' : '' }}</td>
                </tr>
              </tfoot>
            </v-table>
          </div>
          <div v-if="!result.rows.length" class="pa-6 text-center text-medium-emphasis">Sin resultados con esos filtros.</div>
        </v-card>
      </template>
    </div>

    <!-- Detalle -->
    <v-dialog v-model="detailOpen" max-width="1280" scrollable :fullscreen="smAndDown">
      <v-card>
        <v-card-title class="d-flex align-center">
          <span class="text-subtitle-1">Referencias: {{ detailTitle }}</span>
          <v-spacer /><v-btn icon="mdi-close" variant="text" @click="detailOpen = false" />
        </v-card-title>
        <v-card-text class="pa-0">
          <v-data-table-server
            :headers="detailHeaders" :items="detail.items" :items-length="detail.total" :loading="loadingDetail" :items-per-page="detail.per_page"
            density="compact" @update:options="(o: any) => loadDetail(o.page, o.itemsPerPage)"
          >
            <template #item.service="{ item }">{{ item.service === 'air' ? 'Aéreo' : 'Marítimo' }}</template>
            <template #item.chargeable_weight_kg="{ item }">{{ item.chargeable_weight_kg === null ? '—' : fmt(Number(item.chargeable_weight_kg), 'decimal') }}</template>
            <template #item.direction="{ item }">{{ item.direction === 'import' ? 'Import' : 'Export' }}</template>
            <template #item.source="{ item }">{{ String(item.source).toUpperCase() }}</template>
            <template #item.eta_date="{ item }">{{ item.eta_date || '—' }}</template>
            <template #item.route="{ item }">{{ [item.pol_name, item.pod_name, item.destination_name].filter(Boolean).join(' → ') || '—' }}</template>
            <template #item.teus="{ item }">{{ fmt(Number(item.teus), 'decimal') }}</template>
            <template v-if="detailHasMoney" #item.profit_usd="{ item }">{{ fmt(Number(item.profit_usd), 'usd') }}</template>
          </v-data-table-server>
        </v-card-text>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
/**
 * Explorador de carga y profit (Reports > Management).
 * La consulta es una lista cerrada (catálogo del backend): filas, columnas, medidas, filtros y periodo.
 * El dinero solo aparece si el usuario tiene el permiso de profit del módulo.
 */
import { useDisplay, useTheme } from 'vuetify'

const { $api } = useNuxtApp()
const snackbar = useSnackbar()
const route = useRoute()
const theme = useTheme()
const { smAndDown } = useDisplay()

interface UiFilter { field: string; op: 'in' | 'not_in'; values: any[] }

const catalog = ref<any>(null)
const loadingCatalog = ref(true)
const result = ref<any>(null)
const pivotWrap = ref<HTMLElement | null>(null)
const running = ref(false)
const exporting = ref(false)

const ui = reactive({
  service: 'sea' as string,
  rows: ['customer'] as string[],
  columns: ['year'] as string[],
  measures: ['references', 'containers', 'teus'] as string[],
  filters: [] as UiFilter[],
  period: { base: 'eta', from: '' as string | null, to: '' as string | null, no_eta: 'separate' },
  order_by: 'teus',
  limit: 50,
  calculations: ['share', 'rank', 'vs_previous', 'others'] as string[],
  calc_measure: null as string | null,
})

// Una sola dimensión de columnas
const uiColumn = computed({
  get: () => ui.columns[0] ?? null,
  set: (v: string | null) => { ui.columns = v ? [v] : [] },
})

const periodBases = computed(() => catalog.value?.period_bases ?? [])
const baseLabel = computed(() => (ui.period.base === 'etd' ? 'ETD' : 'ETA'))

const groupedItems = (list: any[], titleKey = 'label') => {
  const out: any[] = []
  let current = ''
  for (const item of list) {
    if (item.group !== current) { current = item.group; out.push({ type: 'subheader', title: current }) }
    out.push({ title: item[titleKey], value: item.key })
  }
  return out
}
const dimensionItems = computed(() => groupedItems(catalog.value?.dimensions ?? []))
const measureItems = computed(() => groupedItems(catalog.value?.measures ?? []))
const additiveSelected = computed(() => (catalog.value?.measures ?? []).filter((m: any) => m.additive && ui.measures.includes(m.key)).map((m: any) => ({ title: m.label, value: m.key })))
watch(() => additiveSelected.value.map((m: any) => m.value).join(','), () => {
  if (ui.calc_measure && !additiveSelected.value.some((m: any) => m.value === ui.calc_measure)) ui.calc_measure = null
})
const orderItems = computed(() => (catalog.value?.measures ?? []).filter((m: any) => ui.measures.includes(m.key)).map((m: any) => ({ title: m.label, value: m.key })))
const filterItems = computed(() => (catalog.value?.filters ?? []).map((f: any) => ({ title: f.label, value: f.key })))

const limitRows = () => {
  const max = catalog.value?.limits?.max_row_dimensions ?? 2
  if (ui.rows.length > max) ui.rows = ui.rows.slice(0, max)
}
watch(() => ui.measures.slice(), (measures) => {
  if (!measures.includes(ui.order_by)) ui.order_by = measures[0] ?? ''
})

// ---- filtros
const textOptions = reactive<Record<string, any[]>>({})
const searching = ref('')
const FIXED: Record<string, any[]> = {
  direction: [{ title: 'Import', value: 'import' }, { title: 'Export', value: 'export' }],
  source: [{ title: 'TM1 (histórico)', value: 'tm1' }, { title: 'TM2', value: 'tm2' }],
}
const filterMeta = (field: string) => (catalog.value?.filters ?? []).find((f: any) => f.key === field)
const isRemote = (filter: UiFilter) => !FIXED[filter.field] && filterMeta(filter.field)?.kind === 'text'
const itemsFor = (filter: UiFilter) => {
  if (FIXED[filter.field]) return FIXED[filter.field]
  const meta = filterMeta(filter.field)
  if (meta?.kind === 'country') return (catalog.value?.countries ?? []).map((c: any) => ({ title: c.name, value: c.id }))
  const selected = (filter.values ?? []).map((v) => ({ title: String(v), value: v }))
  const found = (textOptions[filter.field] ?? []).filter((o) => !filter.values?.includes(o.value))
  return [...selected, ...found]
}
const searchValues = _Debounce(async (filter: UiFilter, q: string) => {
  const meta = filterMeta(filter.field)
  if (!meta || meta.kind !== 'text' || FIXED[filter.field] || !(catalog.value?.value_fields ?? []).includes(filter.field)) return
  searching.value = filter.field
  try {
    const res = await $api.analyticsExplorer.getValues(filter.field, q ?? '')
    textOptions[filter.field] = (res?.data ?? []).map((o: any) => ({ title: `${o.value} (${o.refs})`, value: o.value, textValue: o.value }))
  } finally {
    searching.value = ''
  }
}, 300)
const addFilter = (field: string) => {
  const filter: UiFilter = { field, op: 'in', values: [] }
  ui.filters.push(filter)
  if ((catalog.value?.value_fields ?? []).includes(field)) searchValues(filter, '')
}

// ---- consulta
const buildSpec = () => ({
  service: ui.service,
  rows: ui.rows,
  columns: ui.columns,
  measures: ui.measures,
  filters: ui.filters.filter((f) => f.values?.length).map((f) => ({ field: f.field, op: f.op, values: f.values })),
  period: { base: ui.period.base, from: ui.period.from || null, to: ui.period.to || null, no_eta: ui.period.no_eta },
  order_by: ui.order_by || ui.measures[0],
  limit: ui.limit,
  calculations: ui.calculations,
  calc_measure: ui.calculations.length ? ui.calc_measure || undefined : undefined,
})

const run = async () => {
  running.value = true
  try {
    const res = await $api.analyticsExplorer.run(buildSpec())
    result.value = res?.data ?? null
    chartMeasure.value = result.value?.spec?.order_by ?? result.value?.measures?.[0]?.key ?? ''
    chartStacked.value = (result.value?.columns?.length ?? 0) > 3
    // Con columnas de tiempo se abre en lo más reciente (y en los totales), no en los años más viejos.
    await nextTick()
    const scroller = pivotWrap.value?.querySelector('.v-table__wrapper') as HTMLElement | null
    if (scroller && isPeriodColumn.value) scroller.scrollLeft = scroller.scrollWidth
  } finally {
    running.value = false
  }
}

const exportExcel = async () => {
  exporting.value = true
  try {
    const blob = await $api.analyticsExplorer.exportExcel(buildSpec())
    const url = window.URL.createObjectURL(new Blob([blob as any], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `explorador_carga_${new Date().toISOString().slice(0, 10)}.xlsx`
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
  } catch {
    snackbar.add({ type: 'error', text: 'No se pudo descargar el Excel' })
  } finally {
    exporting.value = false
  }
}

// ---- plantillas
const applyTemplate = (t: any) => {
  const spec = t.spec
  ui.service = spec.service ?? 'sea'
  ui.rows = [...(spec.rows ?? [])]
  ui.columns = [...(spec.columns ?? [])]
  ui.measures = [...(spec.measures ?? [])]
  ui.filters = (spec.filters ?? []).map((f: any) => ({ ...f, values: [...f.values] }))
  ui.period = { base: spec.period?.base ?? 'eta', from: spec.period?.from ?? '', to: spec.period?.to ?? '', no_eta: spec.period?.no_eta ?? 'separate' }
  ui.order_by = spec.order_by ?? ui.measures[0]
  ui.limit = spec.limit ?? 50
  ui.calculations = [...(spec.calculations ?? [])]
  ui.calc_measure = spec.calc_measure ?? null
  if (t.needs_country) snackbar.add({ type: 'info', text: 'Elige el país en el filtro «País de descarga o destino final» y consulta.' })
  else run()
}

// ---- guardados y enlace
const prefs = useUiPreference('analytics-explorer:saved')
const saved = ref<{ name: string; state: any }[]>([])
const saveName = ref('')
const currentState = () => JSON.parse(JSON.stringify({ service: ui.service, rows: ui.rows, columns: ui.columns, measures: ui.measures, filters: ui.filters, period: ui.period, order_by: ui.order_by, limit: ui.limit, calculations: ui.calculations, calc_measure: ui.calc_measure }))
const applyState = (state: any) => {
  ui.service = state.service ?? 'sea'
  ui.rows = state.rows ?? []
  ui.columns = state.columns ?? []
  ui.measures = state.measures ?? []
  ui.filters = state.filters ?? []
  ui.period = { base: state.period?.base ?? 'eta', from: state.period?.from ?? '', to: state.period?.to ?? '', no_eta: state.period?.no_eta ?? 'separate' }
  ui.order_by = state.order_by ?? ui.measures[0]
  ui.limit = state.limit ?? 50
  ui.calculations = state.calculations ?? []
  ui.calc_measure = state.calc_measure ?? null
}
const saveCurrent = () => {
  const name = saveName.value.trim()
  saved.value = [...saved.value.filter((s) => s.name !== name), { name, state: currentState() }]
  prefs.persist(saved.value)
  saveName.value = ''
  snackbar.add({ type: 'success', text: 'Consulta guardada' })
}
const loadSaved = (item: { name: string; state: any }) => { applyState(item.state); run() }
const removeSaved = (index: number) => { saved.value = saved.value.filter((_, i) => i !== index); prefs.persist(saved.value) }

const copyLink = async () => {
  const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(currentState()))))
  const url = `${window.location.origin}/reports?dept=management&report=analytics-explorer&ae=${encodeURIComponent(encoded)}`
  try {
    await navigator.clipboard.writeText(url)
    snackbar.add({ type: 'success', text: 'Enlace copiado. Quien lo abra verá solo lo que sus permisos permitan.' })
  } catch {
    snackbar.add({ type: 'error', text: 'No se pudo copiar el enlace' })
  }
}

// ---- formato
const nf = (min: number, max: number) => new Intl.NumberFormat('es-MX', { minimumFractionDigits: min, maximumFractionDigits: max })
const FORMATS: Record<string, Intl.NumberFormat> = { int: nf(0, 0), decimal: nf(0, 2), usd: nf(0, 0), pct: nf(1, 1) }
const fmt = (value: any, format: string) => {
  if (value === null || value === undefined || value === '') return ''
  const n = Number(value)
  if (format === 'usd') return `${n < 0 ? '-' : ''}$${FORMATS.usd.format(Math.abs(n))}`
  if (format === 'pct') return `${FORMATS.pct.format(n)}%`
  return (FORMATS[format] ?? FORMATS.decimal).format(n)
}
const formatStamp = (value: string) => new Date(value.replace(' ', 'T') + (value.includes('Z') ? '' : 'Z')).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Mexico_City' })
const valueLabel = (dim: string, value: string) => {
  if (dim === 'service') return value === 'sea' ? 'Marítimo' : value === 'air' ? 'Aéreo' : value
  if (dim === 'direction') return value === 'import' ? 'Import' : value === 'export' ? 'Export' : value
  if (dim === 'source') return value === 'tm1' ? 'TM1 (histórico)' : value === 'tm2' ? 'TM2' : value
  return value
}

// ---- análisis: variaciones, columnas extra y hallazgos
const isOpen = (key: string) => (result.value?.open_columns ?? []).includes(key)
const toneColor = (tone: string) => ({ positive: 'success', negative: 'error', warning: 'warning' } as Record<string, string>)[tone] ?? 'primary'
const deltaClass = (pct: number | null | undefined, delta?: number | null) => {
  const value = pct ?? delta
  return value === null || value === undefined || value === 0 ? '' : value > 0 ? 'delta-up' : 'delta-down'
}
const deltaView = (calc?: { delta?: number; delta_pct?: number | null }) => {
  if (!calc || calc.delta === undefined || calc.delta === 0) return null
  const up = calc.delta > 0
  const text = calc.delta_pct === null || calc.delta_pct === undefined ? (up ? '▲ nuevo' : '▼') : `${up ? '▲' : '▼'} ${Math.abs(calc.delta_pct).toLocaleString('es-MX', { maximumFractionDigits: 0 })}%`
  return { text, cls: up ? 'delta-up' : 'delta-down' }
}
const cellDelta = (row: any, key: string) => deltaView(row.calc?.cells?.[key])
const totalDelta = (key: string) => deltaView(result.value?.totals?.calc?.[key])
const extraColumns = computed(() => {
  const calcs: string[] = result.value?.spec?.calculations ?? []
  const out: { key: string; label: string }[] = []
  if (calcs.includes('share')) out.push({ key: 'share', label: '% del total' })
  if (calcs.includes('rank')) out.push({ key: 'rank', label: '#' })
  if (calcs.includes('cumulative')) out.push({ key: 'cumulative', label: '% acum.' })
  if (calcs.includes('vs_previous') && !(result.value?.columns?.length) && (result.value?.rows ?? []).some((r: any) => r.calc?.delta_pct !== undefined)) out.push({ key: 'delta_pct', label: 'Var. % vs anterior' })
  return out
})
const extraValue = (row: any, key: string) => {
  const value = row.calc?.[key]
  if (value === null || value === undefined) return ''
  if (key === 'rank') return value
  return `${Number(value).toLocaleString('es-MX', { maximumFractionDigits: key === 'delta_pct' ? 0 : 1 })}%`
}
const openFinding = (finding: any) => {
  const rowLike = { keys: finding.cell.rows ?? {}, label: Object.values(finding.cell.rows ?? {}).join(' / ') || 'Resultado' }
  openDetail(rowLike, finding.cell.column ?? null)
}

// ---- cobertura (avisa cuando el corte usa un dato poco capturado)
const COVERAGE_LABELS: Record<string, string> = { origin: 'país de origen', pol: 'puerto o aeropuerto de salida', pod: 'puerto o aeropuerto de llegada', destination: 'destino final' }
const coverageNotes = computed(() => {
  if (!result.value) return []
  const spec = result.value.spec
  const used = new Set<string>()
  const map: Record<string, string[]> = {
    origin_country: ['origin'], origin_place: ['origin'], pol_country: ['pol'], pol_port: ['pol'], pod_country: ['pod'], pod_port: ['pod'],
    destination_country: ['destination'], destination_place: ['destination'], pod_or_destination_country: ['pod', 'destination'],
  }
  for (const d of [...spec.rows, ...spec.columns]) (map[d] ?? []).forEach((k) => used.add(k))
  for (const f of spec.filters) (map[f.field] ?? []).forEach((k) => used.add(k))
  const notes: { key: string; text: string }[] = []

  // Dinero: el aéreo de TM1 no tiene fórmula de profit validada, así que no entra en venta, costo ni profit.
  const money = result.value.coverage.money
  const moneyKeys = (catalog.value?.measures ?? []).filter((m: any) => m.money).map((m: any) => m.key)
  if (money?.total && money.covered < money.total && spec.measures.some((m: string) => moneyKeys.includes(m))) {
    notes.push({ key: 'money', text: `Venta, costo y profit solo incluyen ${money.covered} de ${money.total} referencias del resultado: el aéreo de TM1 no tiene profit validado, por eso el dinero aéreo es solo de TM2.` })
  }
  used.forEach((key) => {
    const c = result.value.coverage[key]
    if (!c?.total) return
    const pct = (c.covered / c.total) * 100
    if (pct < 95) notes.push({ key, text: `Solo ${pct.toFixed(0)}% de las referencias del resultado (${c.covered} de ${c.total}) tiene ${COVERAGE_LABELS[key]} capturado; el resto sale como «Sin dato / Sin país».` })
  })
  return notes
})

// ---- gráfica
const chartMeasure = ref('')
const chartStacked = ref(false)
const chartFormat = computed(() => result.value?.measures?.find((m: any) => m.key === chartMeasure.value)?.format ?? 'decimal')
const shortLabel = (text: string) => (text.length > 26 ? text.slice(0, 25) + '…' : text)
// La gráfica muestra pocas series para que se lea: en tiempo, las más recientes; en lo demás, las de mayor valor.
const MAX_CHART_SERIES = 8
const MAX_CHART_ROWS = 12
const isPeriodColumn = computed(() => ['year', 'quarter', 'month'].includes(result.value?.column_dimension?.key))
const allColumns = computed<any[]>(() => result.value?.columns ?? [])
const cellValue = (row: any, column: any) => row.cells[column.key]?.[chartMeasure.value] ?? 0

// Series: en tiempo, las más recientes; en lo demás, las de mayor valor.
const chartColumns = computed(() => {
  const columns = allColumns.value
  if (columns.length <= MAX_CHART_SERIES) return columns
  if (isPeriodColumn.value) return columns.slice(-MAX_CHART_SERIES)
  const total = (c: any) => (result.value?.rows ?? []).filter((r: any) => !r.others).reduce((sum: number, r: any) => sum + cellValue(r, c), 0)
  return [...columns].sort((a, b) => total(b) - total(a)).slice(0, MAX_CHART_SERIES)
})
// Filas: las de mayor valor en lo que la gráfica realmente muestra (no en todo el histórico).
const chartRows = computed(() => {
  const rows: any[] = (result.value?.rows ?? []).filter((r: any) => !r.others)
  if (allColumns.value.length && chartColumns.value.length < allColumns.value.length) {
    const shown = (r: any) => chartColumns.value.reduce((sum: number, c: any) => sum + cellValue(r, c), 0)
    return [...rows].sort((a, b) => shown(b) - shown(a)).filter((r) => shown(r) > 0).slice(0, MAX_CHART_ROWS)
  }
  return rows.slice(0, MAX_CHART_ROWS)
})
const chartNote = computed(() => {
  if (!result.value) return ''
  const hiddenColumns = allColumns.value.length > chartColumns.value.length
  if (hiddenColumns) return `La gráfica muestra ${chartColumns.value.length} de ${allColumns.value.length} columnas (${isPeriodColumn.value ? 'las más recientes' : 'las de mayor valor'}) y las ${MAX_CHART_ROWS} filas con más en ellas; la tabla trae todo.`
  if (result.value.rows.length > MAX_CHART_ROWS) return `La gráfica muestra las primeras ${MAX_CHART_ROWS} filas de ${result.value.rows.length}; la tabla trae todas.`
  return ''
})
const chartSeries = computed(() => {
  if (!result.value) return []
  const key = chartMeasure.value
  if (result.value.columns.length) {
    return chartColumns.value.map((c: any) => ({ name: c.label, data: chartRows.value.map((r: any) => r.cells[c.key]?.[key] ?? 0) }))
  }
  return [{ name: result.value.measures.find((m: any) => m.key === key)?.label ?? key, data: chartRows.value.map((r: any) => r.values[key] ?? 0) }]
})
const chartOptions = computed(() => ({
  chart: { toolbar: { show: true }, stacked: chartStacked.value, fontFamily: 'inherit', background: 'transparent' },
  plotOptions: { bar: { columnWidth: '70%', borderRadius: 2 } },
  dataLabels: { enabled: false },
  xaxis: { categories: chartRows.value.map((r: any) => shortLabel(r.label)), labels: { rotate: -35, trim: true } },
  yaxis: { labels: { formatter: (v: number) => fmt(v, chartFormat.value) } },
  tooltip: { y: { formatter: (v: number) => fmt(v, chartFormat.value) } },
  legend: { position: 'top' },
  grid: { borderColor: 'rgba(128,128,128,0.2)' },
  theme: { mode: theme.global.current.value.dark ? 'dark' : 'light' },
}))

// ---- detalle
const detailOpen = ref(false)
const loadingDetail = ref(false)
const detail = reactive<{ items: any[]; total: number; per_page: number }>({ items: [], total: 0, per_page: 25 })
const detailCell = ref<{ rows: Record<string, string>; column: string | null }>({ rows: {}, column: null })
const detailTitle = ref('')
const detailHasMoney = computed(() => detail.items.length > 0 && 'profit_usd' in detail.items[0])
const detailHeaders = computed(() => {
  const headers: any[] = [
    { title: 'Referencia', key: 'reference' }, ...(result.value?.spec?.service === 'all' ? [{ title: 'Servicio', key: 'service' }] : []), { title: 'Sistema', key: 'source' }, { title: 'Módulo', key: 'direction' },
    { title: 'Cliente', key: 'customer_name' }, { title: 'Línea', key: 'line_name' }, { title: 'ETA', key: 'eta_date' },
    { title: 'Ruta', key: 'route', sortable: false },
    ...(result.value?.spec?.service === 'air' ? [{ title: 'Peso cobrable (kg)', key: 'chargeable_weight_kg', align: 'end' }] : [{ title: 'Cont.', key: 'containers', align: 'end' }, { title: 'TEUs', key: 'teus', align: 'end' }]),
  ]
  if (detailHasMoney.value) headers.push({ title: 'Profit USD', key: 'profit_usd', align: 'end' })
  return headers.map((h) => ({ sortable: false, ...h }))
})
let lastDetailKey = ''
const openDetail = (row: any, column: string | null) => {
  detailCell.value = { rows: row.keys, column }
  detailTitle.value = [row.label, column].filter(Boolean).join(' · ')
  detail.items = []
  detail.total = 0
  lastDetailKey = ''
  detailOpen.value = true
  loadDetail(1, detail.per_page)
}
const loadDetail = async (page = 1, perPage = 25) => {
  if (!detailOpen.value || !result.value) return
  const key = `${page}|${perPage}|${JSON.stringify(detailCell.value)}`
  if (key === lastDetailKey) return
  lastDetailKey = key
  loadingDetail.value = true
  try {
    const res = await $api.analyticsExplorer.detail(result.value.spec, detailCell.value, page, perPage)
    Object.assign(detail, { items: res?.data?.items ?? [], total: res?.data?.total ?? 0, per_page: res?.data?.per_page ?? perPage })
  } finally {
    loadingDetail.value = false
  }
}

// ---- arranque
onMounted(async () => {
  try {
    const res = await $api.analyticsExplorer.getCatalog()
    catalog.value = res?.data ?? null
  } finally {
    loadingCatalog.value = false
  }
  if (!catalog.value) return

  const stored = (await prefs.loadServer()) ?? prefs.readLocal()
  if (Array.isArray(stored)) saved.value = stored

  const shared = route.query.ae
  if (typeof shared === 'string') {
    try { applyState(JSON.parse(decodeURIComponent(escape(atob(shared))))) } catch { /* enlace dañado: se ignora */ }
  }
  // Si pidieron dinero sin tener permiso, el enlace se limpia en vez de fallar.
  const allowed = new Set((catalog.value.measures ?? []).map((m: any) => m.key))
  ui.measures = ui.measures.filter((m) => allowed.has(m))
  if (!ui.measures.length) ui.measures = ['references', 'teus']
  if (!allowed.has(ui.order_by)) ui.order_by = ui.measures[0]
  if (ui.calc_measure && !ui.measures.includes(ui.calc_measure)) ui.calc_measure = null
  run()
})
</script>

<style scoped>
.ex-header { display: flex; align-items: center; gap: 16px; padding: 18px 24px; border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity)); }
.ex-header-icon { width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center; justify-content: center; background: rgb(var(--v-theme-primary)); }
.ex-title { font-size: 1.25rem; font-weight: 600; margin: 0; }
.ex-subtitle { margin: 2px 0 0; font-size: 0.85rem; color: rgba(var(--v-theme-on-surface), 0.6); }
.pivot-wrap { max-height: 560px; overflow: auto; }
.pivot :deep(th) { white-space: nowrap; font-weight: 600; }
/* La primera columna (cliente, país…) queda fija al desplazar horizontalmente. */
.pivot :deep(thead th:first-child), .pivot :deep(tbody td:first-child), .pivot :deep(tfoot td:first-child) { position: sticky; left: 0; z-index: 2; background: rgb(var(--v-theme-surface)); max-width: 240px; overflow: hidden; text-overflow: ellipsis; }
.pivot :deep(thead th:first-child) { z-index: 3; overflow: visible; text-overflow: clip; vertical-align: middle; }
@media (max-width: 960px) {
  .ex-header { flex-wrap: wrap; padding: 14px 16px; }
  .pivot-wrap { max-height: 480px; }
  .pivot :deep(thead th:first-child), .pivot :deep(tbody td:first-child), .pivot :deep(tfoot td:first-child) { max-width: 140px; }
}
.pivot :deep(td) { white-space: nowrap; }
.pivot :deep(tfoot td) { position: sticky; bottom: 0; background: rgb(var(--v-theme-surface)); border-top: 2px solid rgba(var(--v-border-color), var(--v-border-opacity)); }
.cell-link { cursor: pointer; }
.finding { padding: 4px 6px; border-radius: 6px; }
.finding.cell-link:hover { background: rgba(var(--v-theme-primary), 0.08); }
.others-row td { font-style: italic; background: rgba(var(--v-theme-on-surface), 0.04); }
.delta { font-size: 0.7rem; line-height: 1; margin-top: 2px; }
.delta-up { color: rgb(var(--v-theme-success)); }
.delta-down { color: rgb(var(--v-theme-error)); }
.cell-link:hover { background: rgba(var(--v-theme-primary), 0.08); }
</style>
