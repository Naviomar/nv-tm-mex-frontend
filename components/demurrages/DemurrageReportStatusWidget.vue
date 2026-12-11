<template>
  <!-- Cuadrícula de tarjetas: formulario, resumen y gráficas comparten columnas y alturas por fila -->
  <div class="grid grid-cols-1 xl:grid-cols-2 gap-4 w-full items-stretch">
    <v-card class="dem-card @container" elevation="0">
      <div class="dem-card-header">
        <div class="dem-card-icon"><v-icon color="primary" size="20">mdi-file-chart-outline</v-icon></div>
        <div>
          <div class="dem-card-title">Demurrage Estatus Report</div>
          <div class="dem-card-subtitle">Filtros del reporte, Excel y gráficas</div>
        </div>
      </div>
      <v-divider />
      <div class="dem-card-body">
        <ACustomerSearch v-model="filters.customer_id" />

        <AGlobalSearch
          :onSearch="searchCustomerGroups"
          v-model="filters.customer_group_id"
          validate-key="customer_group_id"
          label="Custmer group *"
        />

        <v-autocomplete
          v-model="filters.is_parcial"
          label="Estatus *"
          :items="[
            { value: 1, name: 'Parcial' },
            { value: 0, name: 'Total' },
          ]"
          item-title="name"
          item-value="value"
          clearable
          density="compact"
          hide-details
        />

        <v-select
          v-model="filters.system"
          label="Sistema"
          :items="[
            { value: 'all', name: 'TM1 y TM2' },
            { value: 'tm2', name: 'Solo TM2 (sistema actual)' },
            { value: 'tm1', name: 'Solo TM1 (sistema anterior)' },
          ]"
          item-title="name"
          item-value="value"
          density="compact"
          hide-details
        />

        <v-select
          v-model="year"
          :items="yearOptions"
          label="Año de llegada (ETA)"
          prepend-inner-icon="mdi-calendar-blank-outline"
          clearable
          density="compact"
          hide-details
          @update:model-value="applyYear"
        />

        <div class="grid grid-cols-2 gap-3">
          <div class="min-w-0">
            <div class="text-caption text-medium-emphasis mb-1">Fecha de llegada (ETA) desde</div>
            <v-date-picker
              v-model="filters.startDate"
              density="compact"
              hide-header
              show-adjacent-months
              :max="filters.endDate ?? undefined"
              :first-day-of-week="1"
              locale="es"
              elevation="0"
              width="100%"
              class="tm-border"
            />
          </div>
          <div class="min-w-0">
            <div class="text-caption text-medium-emphasis mb-1">Fecha de llegada (ETA) hasta</div>
            <v-date-picker
              v-model="filters.endDate"
              density="compact"
              hide-header
              show-adjacent-months
              :min="filters.startDate ?? undefined"
              :first-day-of-week="1"
              locale="es"
              elevation="0"
              width="100%"
              class="tm-border"
            />
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <v-btn size="small" variant="tonal" @click="setRange('month')">Este mes</v-btn>
          <v-btn size="small" variant="tonal" @click="setRange('90')">Últimos 90 días</v-btn>
          <v-btn size="small" variant="tonal" @click="setRange('year')">Este año</v-btn>
          <v-btn size="small" variant="text" prepend-icon="mdi-close" @click="setRange('clear')">Limpiar</v-btn>
          <span v-if="filters.startDate || filters.endDate" class="text-caption text-medium-emphasis ml-auto">
            {{ formatDate(filters.startDate) || '…' }} → {{ formatDate(filters.endDate) || '…' }}
          </span>
        </div>

        <div class="flex gap-2 mt-auto">
          <v-btn color="primary" class="flex-1" @click="exportDemurragesReportXlsx" prepend-icon="mdi-file-excel">
            Exportar a Excel
          </v-btn>
          <v-btn color="primary" variant="outlined" class="flex-1" :loading="loadingCharts" @click="generateCharts" prepend-icon="mdi-chart-bar">
            Generar gráficas
          </v-btn>
        </div>
      </div>
    </v-card>

    <DemurrageReportCharts v-if="chartData" :data="chartData" />
    <v-card v-else class="dem-card items-center justify-center text-center pa-6" elevation="0">
      <v-icon size="40" color="primary" class="mb-2">mdi-chart-bar</v-icon>
      <div class="dem-card-title">Gráficas</div>
      <div class="dem-card-subtitle">Elige los filtros y pulsa «Generar gráficas».</div>
    </v-card>
  </div>
</template>

<script setup lang="ts">
const { $api } = useNuxtApp()
const router = useRouter()
const loadingStore = useLoadingStore()
const snackbar = useSnackbar()

const filters = ref<any>({
  customer_id: '',
  customer_group_id: '',
  system: 'all',
  parcial_total: '',
  startDate: null as Date | null,
  endDate: null as Date | null,
})

// Fecha local (YYYY-MM-DD); toISOString() la correría un día en zonas UTC-
const formatDate = (d: Date | null) => {
  if (!d) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const year = ref<number | null>(null)
const yearOptions = computed(() => {
  const current = new Date().getFullYear()
  return Array.from({ length: current - 2021 }, (_, i) => current - i)
})
const applyYear = (value: number | null) => {
  if (!value) return setRange('clear')
  filters.value.startDate = new Date(value, 0, 1)
  filters.value.endDate = new Date(value, 11, 31)
}
// Un atajo o fechas elegidas a mano dejan de corresponder a un año completo.
watch(() => [filters.value.startDate, filters.value.endDate], ([from, to]) => {
  if (year.value && !(from && to && from.getFullYear() === year.value && to.getFullYear() === year.value && from.getMonth() === 0 && to.getMonth() === 11)) year.value = null
})

const setRange = (preset: 'month' | '90' | 'year' | 'clear') => {
  const today = new Date()
  const end = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  if (preset === 'clear') {
    filters.value.startDate = null
    filters.value.endDate = null
    return
  }
  filters.value.endDate = end
  if (preset === 'month') filters.value.startDate = new Date(end.getFullYear(), end.getMonth(), 1)
  else if (preset === 'year') filters.value.startDate = new Date(end.getFullYear(), 0, 1)
  else filters.value.startDate = new Date(end.getFullYear(), end.getMonth(), end.getDate() - 90)
}

const searchCustomerGroups = async () => {
  try {
    loadingStore.loading = true
    const body = {
      name: filters.value.customer_id,
    }
    const response = await $api.consigneeGroups.searchByName(body)
    return response
  } catch (e) {
    console.error(e)
  } finally {
    setTimeout(() => {
      loadingStore.stop()
    }, 250)
  }
}

const reportQuery = () =>
  flattenArraysToCommaSeparatedString({
    ...filters.value,
    startDate: formatDate(filters.value.startDate),
    endDate: formatDate(filters.value.endDate),
  })

const chartData = ref<any>(null)
const loadingCharts = ref(false)

const generateCharts = async () => {
  try {
    loadingCharts.value = true
    chartData.value = await $api.demurrages.reportCharts({ query: reportQuery() })
  } catch (e) {
    console.error(e)
    snackbar.add({ type: 'error', text: 'No se pudieron generar las gráficas.' })
  } finally {
    loadingCharts.value = false
  }
}

const exportDemurragesReportXlsx = async () => {
  try {
    loadingStore.start()

    const response = (await $api.demurrages.exportXlsxReport({
      query: reportQuery(),
    })) as any

    const blob = new Blob([response], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    })
    const link = document.createElement('a')
    link.href = window.URL.createObjectURL(blob)
    // agrega timestamp to filename
    const timestamp = new Date().toISOString().replace(/[-:.]/g, '')
    link.download = `reporte-demoras-${timestamp}.xlsx`
    link.click()
  } catch (e) {
    console.error(e)
  } finally {
    setTimeout(() => {
      loadingStore.stop()
    }, 250)
  }
}
</script>

<style scoped>
.dem-card {
  display: flex;
  flex-direction: column;
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 14px;
  background: rgb(var(--v-theme-surface));
  min-width: 0;
}
.dem-card-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
}
.dem-card-icon {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background: rgba(var(--v-theme-primary), 0.1);
}
.dem-card-title {
  font-size: 1.02rem;
  font-weight: 700;
  letter-spacing: -0.2px;
  line-height: 1.2;
}
.dem-card-subtitle {
  font-size: 0.76rem;
  color: rgba(var(--v-theme-on-surface), 0.55);
}
.dem-card-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 16px;
  padding: 16px 18px;
}
</style>
