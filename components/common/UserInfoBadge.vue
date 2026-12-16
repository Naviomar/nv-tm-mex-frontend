<template>
  <div class="relative">
    <!-- Content Slot -->
    <div class="flex gap-2 items-center">
      <div class="content-slot">
        <slot></slot>
      </div>

      <!-- Floating Button -->
      <div class="">
        <v-tooltip location="top">
          <template v-slot:activator="{ props }">
            <v-icon v-bind="props" @click="toggleDetails">mdi-account-question</v-icon>
          </template>

          <div class="">User details</div>
        </v-tooltip>
      </div>
    </div>

    <!-- Details Modal -->
    <v-dialog v-model="showDetails" :max-width="model ? 640 : 400">
      <v-card color="">
        <v-card-title>
          <div class="flex gap-2 items-center">
            <v-icon>mdi-account-details</v-icon>
            <div class="font-bold">Users Information</div>
          </div>
        </v-card-title>
        <v-card-text class="user-info-body">
          <v-progress-linear v-if="historyLoading" indeterminate class="mb-2" />
          <v-list lines="three" density="compact">
            <v-list-item
              v-for="(entry, i) in entries"
              :key="i"
              :title="entry.name"
              :subtitle="entry.email"
            >
              <template v-slot:prepend>
                <v-tooltip location="top">
                  <template v-slot:activator="{ props }">
                    <v-avatar v-bind="props">
                      <v-icon :color="entry.color">{{ entry.icon }}</v-icon>
                    </v-avatar>
                  </template>
                  <div>{{ entry.label }}</div>
                </v-tooltip>
              </template>
              <template v-slot:title>
                <span class="font-bold">{{ entry.name }}</span>
                <span class="text-xs text-medium-emphasis"> · {{ entry.label }}</span>
              </template>
              <template v-slot:subtitle>
                <div v-if="entry.email">{{ entry.email }}</div>
                <div class="italic text-xs font-bold">@ {{ formatDateString(entry.at) }}</div>
                <div v-if="entry.subject" class="text-xs mt-1 whitespace-normal">
                  {{ entry.subject }}
                  <div v-if="entry.recipients?.length" class="text-medium-emphasis">To: {{ entry.recipients.join(', ') }}</div>
                </div>
                <div v-if="entry.changes?.length" class="history-changes mt-1">
                  <div v-for="c in entry.changes" :key="c.field" class="history-change">
                    <span class="text-medium-emphasis">{{ fieldLabel(c.field) }}</span>
                    <span class="text-medium-emphasis line-through">{{ showVal(c.old) }}</span>
                    <v-icon size="x-small">mdi-arrow-right</v-icon>
                    <span class="font-medium">{{ showVal(c.new) }}</span>
                  </div>
                </div>
                <div v-else-if="entry.fields?.length" class="text-xs mt-1 text-medium-emphasis whitespace-normal">
                  {{ entry.fields.map(fieldLabel).join(', ') }}
                </div>
              </template>
            </v-list-item>
          </v-list>
          <div v-if="model" class="text-xs text-medium-emphasis mt-2">
            <span v-if="historyError" class="text-error">Could not load history. </span>
            Changes older than {{ retentionDays }} days are not kept in the log.
          </div>
        </v-card-text>
        <v-card-actions>
          <v-btn color="primary" size="x-small" @click="showDetails = false">Close</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
const { $api } = useNuxtApp()

/**
 * Props for the component:
 * - `item`: Object containing the created_by and updated_by and deleted_by fields.
 */
const props = defineProps({
  item: {
    type: Object,
    default: () => null,
  },
  createdByKey: {
    type: String,
    default: 'created_by',
  },
  // Nombre corto del modelo (p. ej. 'InvoiceSeaTm'); si se indica, el pop-up
  // muestra además el historial de eventos del registro.
  model: {
    type: String,
    default: null,
  },
  // Id del registro del historial cuando no es item.id (p. ej. la factura detrás de un servicio).
  historyId: {
    type: [Number, String],
    default: null,
  },
})

const usersStore = useUsersStore()
const createdBy = computed(() => {
  const keyVal = props.item?.[props.createdByKey]
  if (keyVal && typeof keyVal === 'object' && 'name' in keyVal) {
    return keyVal
  }
  if (props.item && 'creator' in props.item) {
    return props.item.creator
  }
  return usersStore.getUserById(keyVal)
})

const updatedBy = computed(() => {
  const keyVal = props.item?.updated_by
  if (keyVal && typeof keyVal === 'object' && 'name' in keyVal) {
    return keyVal
  }
  if (props.item && 'updator' in props.item) {
    return props.item.updator
  }
  return usersStore.getUserById(keyVal)
})

const deletedBy = computed(() => {
  const keyVal = props.item?.deleted_by
  if (keyVal && typeof keyVal === 'object' && 'name' in keyVal) {
    return keyVal
  }
  if (props.item && 'deletor' in props.item) {
    return props.item.deletor
  }
  return usersStore.getUserById(keyVal)
})

// Reactive states for tooltip and dialog
const showDetails = ref(false)

// Method to toggle the details modal
function toggleDetails() {
  showDetails.value = !showDetails.value
  if (showDetails.value) loadHistory()
}

const history = ref<any[]>([])

const personOf = (u: any) => (u && typeof u === 'object' ? { name: u.name, email: u.email } : { name: null, email: null })

// Una sola lista: creación y eliminación salen del propio registro (siempre
// disponibles); los cambios y correos salen de la bitácora. Si la bitácora no
// tiene cambios, se muestra la última actualización del registro.
const entries = computed(() => {
  const list: any[] = []
  const created = personOf(createdBy.value)
  if (created.name) {
    list.push({ ...created, kind: 'created', at: props.item?.created_at, ...eventMeta({ kind: 'created' }) })
  }
  const events = history.value.filter((e) => e.kind !== 'created' && e.kind !== 'deleted')
  if (events.length) {
    for (const ev of events) {
      list.push({ ...ev, name: ev.user || 'System', at: ev.at, ...eventMeta(ev) })
    }
  } else {
    const updated = personOf(updatedBy.value)
    if (updated.name) {
      list.push({ ...updated, kind: 'updated', at: props.item?.updated_at, ...eventMeta({ kind: 'updated' }) })
    }
  }
  const deleted = personOf(deletedBy.value)
  if (deleted.name && props.item?.deleted_at != null) {
    list.push({ ...deleted, kind: 'deleted', at: props.item.deleted_at, ...eventMeta({ kind: 'deleted' }) })
  }
  return list
})

const fieldLabel = (f: string) => {
  const t = String(f).replace(/_/g, ' ')
  return t.charAt(0).toUpperCase() + t.slice(1)
}
const historyLoading = ref(false)
const historyError = ref(false)
const retentionDays = ref(30)

async function loadHistory() {
  const recordId = props.historyId ?? props.item?.id
  if (!props.model || !recordId) return
  historyLoading.value = true
  historyError.value = false
  try {
    const res: any = await $api.systemLogs.recordHistory(props.model, recordId)
    history.value = res?.data ?? []
    retentionDays.value = res?.retention_days ?? 30
  } catch (e) {
    historyError.value = true
  } finally {
    historyLoading.value = false
  }
}

function eventMeta(ev: any) {
  switch (ev.kind) {
    case 'created':
      return { label: 'Created', color: 'green', icon: 'mdi-creation-outline' }
    case 'deleted':
      return { label: 'Deleted', color: 'red', icon: 'mdi-delete-outline' }
    case 'mail':
      return { label: 'Email sent', color: 'blue', icon: 'mdi-email-fast-outline' }
    default:
      return { label: 'Updated', color: 'amber', icon: 'mdi-update' }
  }
}

function showVal(v: any) {
  if (v === null || v === undefined || v === '') return '∅'
  return String(v)
}

onMounted(() => {
  usersStore.ensureUsers($api)
})
</script>

<style scoped>
/* Floating button styles */
.user-info-pin {
  position: fixed;
  bottom: 16px;
  left: 16px;
  z-index: 10;
  background-color: #6200ea;
  color: white;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  justify-content: center;
  align-items: center;
  transition: transform 0.3s ease;
  cursor: pointer;
}

/* Tooltip styles */
.tooltip {
  position: absolute;
  bottom: 50px;
  left: 50%;
  transform: translateX(-50%);
  background-color: #333;
  color: white;
  padding: 8px 12px;
  border-radius: 4px;
  font-size: 12px;
  white-space: nowrap;
}

.user-info-body {
  max-height: 70vh;
  overflow-y: auto;
}

.history-changes {
  border-left: 2px solid rgba(var(--v-border-color), var(--v-border-opacity));
  padding-left: 8px;
}

.history-change {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px;
  font-size: 12px;
  white-space: normal;
  word-break: break-word;
}

/* Content slot container */
.content-slot {
  position: relative;
  z-index: 1;
}
</style>
