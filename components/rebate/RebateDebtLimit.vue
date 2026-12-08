<template>
  <div class="limit-panel rounded-lg pa-3 mb-4">
    <div class="flex items-center gap-2 mb-2">
      <v-icon size="18" color="primary">mdi-scale-balance</v-icon>
      <span class="font-medium">Request limit</span>
      <span class="d-inline-flex">
        <v-icon size="16" class="text-medium-emphasis">mdi-information-outline</v-icon>
        <v-tooltip activator="parent" location="top" max-width="380">
          Each customer is checked on its own: their available rebate minus their own overdue debt. A customer's debt never holds the rebate of another one.
        </v-tooltip>
      </span>
      <v-spacer />
      <v-btn icon="mdi-refresh" size="x-small" variant="text" :loading="loading" @click="load" />
    </div>

    <div v-if="loading && !limits.length" class="text-sm text-medium-emphasis">Reading the account statements of the customers…</div>
    <div v-else-if="error" class="text-sm text-error">{{ error }}</div>
    <div v-else-if="needsExecutive" class="text-sm text-medium-emphasis">Choose an executive in the filters to see their limit.</div>
    <div v-else-if="!limits.length" class="text-sm text-medium-emphasis">No executive linked to your user.</div>

    <div v-for="limit in limits" :key="limit.executive_id" class="limit-row">
      <div class="font-medium text-sm mb-1">{{ limit.executive }}</div>
      <!-- The whole calculation in one line: what is still unpaid, minus what is already requested, minus the overdue debt. -->
      <div class="grid grid-cols-2 md:grid-cols-5 gap-2">
        <div>
          <div class="text-xs text-medium-emphasis">Released rebate, not paid yet</div>
          <div class="text-lg font-bold">{{ formatToCurrency(limit.rebate + limit.requested) }}</div>
        </div>
        <div>
          <div class="text-xs text-medium-emphasis">− Already requested (not paid)</div>
          <div class="text-lg font-bold text-warning">{{ formatToCurrency(limit.requested) }}</div>
        </div>
        <div>
          <div class="text-xs text-medium-emphasis">= Available (not requested)</div>
          <div class="text-lg font-bold">{{ formatToCurrency(limit.rebate) }}</div>
        </div>
        <div>
          <div class="text-xs text-medium-emphasis">
            − Held by overdue debt
            <v-icon v-if="limit.customers.length" size="14">mdi-chevron-down</v-icon>
            <v-menu v-if="limit.customers.length" activator="parent" location="bottom start">
              <v-card max-width="560">
                <v-table density="compact">
                  <thead>
                    <tr>
                      <th>Customer</th>
                      <th class="text-right">Rebate</th>
                      <th class="text-right">Overdue debt</th>
                      <th class="text-right">Can request</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="row in limit.customers" :key="row.customer">
                      <td>{{ row.customer }}</td>
                      <td class="text-right whitespace-nowrap">{{ formatToCurrency(row.rebate) }}</td>
                      <td class="text-right whitespace-nowrap">{{ formatToCurrency(row.amount) }}</td>
                      <td class="text-right whitespace-nowrap">{{ formatToCurrency(row.available) }}</td>
                    </tr>
                  </tbody>
                </v-table>
              </v-card>
            </v-menu>
          </div>
          <div class="text-lg font-bold text-error">{{ formatToCurrency(limit.debt) }}</div>
        </div>
        <div>
          <div class="text-xs text-medium-emphasis">= Can request</div>
          <div class="text-lg font-bold" :class="limit.available > 0 ? 'text-success' : 'text-error'">{{ formatToCurrency(limit.available) }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ executiveId?: number | null }>()
const emit = defineEmits<{ (e: 'loaded', limits: any[]): void }>()

const { $api } = useNuxtApp()
const loading = ref(false)
const error = ref('')
const limits = ref<any[]>([])
const needsExecutive = ref(false)

async function load() {
  loading.value = true
  error.value = ''
  try {
    const { data } = await $api.rebate.getDebtLimit(props.executiveId ? { executive_id: props.executiveId } : {})
    limits.value = data.executives ?? []
    needsExecutive.value = !!data.needs_executive
  } catch {
    limits.value = []
    error.value = 'Could not read the request limit'
  } finally {
    loading.value = false
    emit('loaded', limits.value)
  }
}

watch(() => props.executiveId, load)
onMounted(load)

defineExpose({ load })
</script>

<style scoped>
.limit-panel {
  border: 1px solid rgba(var(--v-theme-on-surface), 0.12);
  background: rgb(var(--v-theme-surface));
}
.limit-row + .limit-row {
  border-top: 1px solid rgba(var(--v-theme-on-surface), 0.08);
  margin-top: 8px;
  padding-top: 8px;
}
</style>
