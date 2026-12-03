<template>
  <div>
    <div class="flex flex-wrap items-center gap-3 mb-3">
      <v-select
        v-model="year"
        :items="years"
        label="Validity year"
        density="compact"
        variant="outlined"
        hide-details
        style="max-width: 160px"
      />
      <v-select
        v-model="status"
        :items="statusOptions"
        label="Status"
        density="compact"
        variant="outlined"
        hide-details
        style="max-width: 240px"
      />
      <v-text-field
        v-model="search"
        label="Customer"
        prepend-inner-icon="mdi-magnify"
        density="compact"
        variant="outlined"
        hide-details
        clearable
        style="max-width: 320px"
      />
      <span class="text-medium-emphasis text-sm">{{ clients.length }} customer(s)</span>
      <v-spacer />
      <v-btn color="success" variant="outlined" prepend-icon="mdi-microsoft-excel" :loading="exporting" @click="exportExcel">
        Export
      </v-btn>
    </div>

    <Can permission="customers-edit">
      <div v-if="selected.size" class="tm-panel tm-border border rounded p-3 mb-3 flex flex-wrap items-center gap-3">
        <strong>{{ selected.size }} letter(s) selected</strong>
        <v-text-field
          v-model="receivedOn"
          type="date"
          :max="today"
          label="Received on"
          density="compact"
          variant="outlined"
          hide-details
          style="max-width: 180px"
        />
        <v-btn color="primary" size="small" :disabled="!receivedOn || saving" @click="mark('email', receivedOn)">
          Mark email received
        </v-btn>
        <v-btn color="success" size="small" :disabled="!receivedOn || saving" @click="mark('original', receivedOn)">
          Mark original received
        </v-btn>
        <v-btn variant="text" size="small" :disabled="saving" @click="clearMark('email')">Clear email</v-btn>
        <v-btn variant="text" size="small" :disabled="saving" @click="clearMark('original')">Clear original</v-btn>
        <v-spacer />
        <v-btn variant="text" size="small" @click="selected = new Set()">Deselect</v-btn>
      </div>
    </Can>

    <v-progress-linear v-if="loading" indeterminate color="primary" />
    <v-table density="compact">
      <thead>
        <tr>
          <th rowspan="2" style="width: 96px"></th>
          <th rowspan="2" class="text-left">Customer</th>
          <th colspan="2" class="text-center">Guarantee letter</th>
          <th colspan="2" class="text-center">Entrust letter</th>
        </tr>
        <tr>
          <th class="text-center">By email</th>
          <th class="text-center">Original</th>
          <th class="text-center">By email</th>
          <th class="text-center">Original</th>
        </tr>
      </thead>
      <tbody>
        <template v-for="client in clients" :key="client.consignee_id">
          <tr>
            <td class="whitespace-nowrap">
              <div class="flex items-center">
                <Can permission="customers-edit">
                  <v-checkbox-btn
                    :model-value="isClientSelected(client)"
                    :indeterminate="isClientPartiallySelected(client)"
                    :aria-label="`Select all letters of ${client.name}`"
                    @update:model-value="toggleClient(client)"
                  />
                </Can>
                <v-btn
                  size="x-small"
                  variant="text"
                  :icon="expanded.has(client.consignee_id) ? 'mdi-chevron-down' : 'mdi-chevron-right'"
                  :aria-label="`Show letters of ${client.name}`"
                  @click="toggleExpanded(client.consignee_id)"
                />
              </div>
            </td>
            <td>
              <NuxtLink :to="`/configuration/customers/view-${client.consignee_id}`" class="hover:underline">
                {{ client.name }}
              </NuxtLink>
            </td>
            <td v-for="cell in cells(client)" :key="cell.key" class="text-center whitespace-nowrap">
              <span v-if="!cell.total" class="text-medium-emphasis">No letter</span>
              <v-chip
                v-else
                size="small"
                :color="cell.done === cell.total ? 'success' : cell.done ? 'warning' : undefined"
                variant="tonal"
              >
                {{ cell.done === cell.total ? 'Received' : `${cell.done}/${cell.total}` }}
                <span v-if="cell.date" class="ml-1">· {{ cell.date }}</span>
              </v-chip>
            </td>
          </tr>
          <tr v-if="expanded.has(client.consignee_id)" class="tm-row-muted">
            <td></td>
            <td colspan="5" class="py-2">
              <v-table density="compact">
                <thead>
                  <tr>
                    <th></th>
                    <th class="text-left">Letter</th>
                    <th class="text-left">Customs agent</th>
                    <th class="text-left">Port</th>
                    <th class="text-left">Validity</th>
                    <th class="text-left">By email</th>
                    <th class="text-left">Original</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="letter in client.letters" :key="letterKey(letter)">
                    <td style="width: 48px">
                      <Can permission="customers-edit">
                        <v-checkbox-btn
                          :model-value="selected.has(letterKey(letter))"
                          :aria-label="`Select ${typeLabels[letter.type]} letter`"
                          @update:model-value="toggleLetter(letter)"
                        />
                      </Can>
                    </td>
                    <td>{{ typeLabels[letter.type] }}</td>
                    <td>{{ letter.agent }}</td>
                    <td>{{ letter.port }}</td>
                    <td class="whitespace-nowrap">{{ letter.valid_from }} to {{ letter.valid_to }}</td>
                    <td class="whitespace-nowrap">
                      {{ letter.email_received_at || 'Pending' }}
                      <div v-if="letter.email_received_by" class="text-medium-emphasis text-xs">{{ letter.email_received_by }}</div>
                    </td>
                    <td class="whitespace-nowrap">
                      {{ letter.original_received_at || 'Pending' }}
                      <div v-if="letter.original_received_by" class="text-medium-emphasis text-xs">{{ letter.original_received_by }}</div>
                    </td>
                  </tr>
                </tbody>
              </v-table>
            </td>
          </tr>
        </template>
        <tr v-if="!loading && !clients.length">
          <td colspan="6" class="text-center text-medium-emphasis py-6">No letters match these filters.</td>
        </tr>
      </tbody>
    </v-table>
  </div>
</template>

<script setup lang="ts">
import type { LetterReceptionClient, LetterReceptionKind, LetterReceptionLetter } from '~/typings/catalogs/letterReception'

const { $api, $notifications } = useNuxtApp()
const snackbar = useSnackbar()
const confirm = $notifications.useConfirm()

const typeLabels = { warranty: 'Guarantee', entrust: 'Entrust' } as const
const statusOptions = [
  { title: 'All', value: '' },
  { title: 'Nothing received yet', value: 'unreceived' },
  { title: 'Original pending', value: 'pending_original' },
  { title: 'All originals received', value: 'complete' },
]

// The API validates dates in Mexico City time: a browser ahead of it must not offer "tomorrow".
const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Mexico_City' })
const now = new Date()
// Next year's letters start arriving during the last quarter.
const year = ref(now.getMonth() >= 9 ? now.getFullYear() + 1 : now.getFullYear())
const years = ref<number[]>([year.value])
const status = ref('')
const search = ref<string | null>('')
const receivedOn = ref(today)

const clients = ref<LetterReceptionClient[]>([])
const expanded = ref(new Set<number>())
const selected = ref(new Set<string>())
const loading = ref(false)
const saving = ref(false)
const exporting = ref(false)

const params = () => ({
  year: year.value,
  status: status.value || undefined,
  search: search.value?.trim() || undefined,
})

let lastRequest = 0
const load = async () => {
  const request = ++lastRequest
  loading.value = true
  try {
    const response = await $api.consignees.getLettersReception(params())
    if (request !== lastRequest) return
    clients.value = response.clients
    years.value = response.years
  } catch (error) {
    console.error(error)
    if (request === lastRequest) snackbar.add({ type: 'error', text: 'Could not load the letters' })
  } finally {
    if (request === lastRequest) loading.value = false
  }
}

// A filter change drops the selection: nothing hidden should get marked.
const reload = () => {
  selected.value = new Set()
  load()
}
let searchTimer: ReturnType<typeof setTimeout> | undefined
watch([year, status], reload)
watch(search, () => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(reload, 350)
})
onMounted(load)
onBeforeUnmount(() => clearTimeout(searchTimer))

const cells = (client: LetterReceptionClient) =>
  (['warranty', 'entrust'] as const).flatMap((type) =>
    (['email', 'original'] as const).map((kind) => ({
      key: `${type}-${kind}`,
      total: client[type].total,
      done: client[type][kind],
      date: client[type][`${kind}_date`],
    })),
  )

const letterKey = (letter: LetterReceptionLetter) => `${letter.type}:${letter.id}`
const selectedCount = (client: LetterReceptionClient) =>
  client.letters.filter((letter) => selected.value.has(letterKey(letter))).length
const isClientSelected = (client: LetterReceptionClient) => selectedCount(client) === client.letters.length
const isClientPartiallySelected = (client: LetterReceptionClient) =>
  selectedCount(client) > 0 && !isClientSelected(client)

const toggleClient = (client: LetterReceptionClient) => {
  const next = new Set(selected.value)
  const remove = isClientSelected(client)
  client.letters.forEach((letter) => (remove ? next.delete(letterKey(letter)) : next.add(letterKey(letter))))
  selected.value = next
}

const toggleLetter = (letter: LetterReceptionLetter) => {
  const next = new Set(selected.value)
  const key = letterKey(letter)
  if (!next.delete(key)) next.add(key)
  selected.value = next
}

const toggleExpanded = (id: number) => {
  const next = new Set(expanded.value)
  if (!next.delete(id)) next.add(id)
  expanded.value = next
}

const mark = async (kind: LetterReceptionKind, date: string | null) => {
  saving.value = true
  try {
    const letters = [...selected.value].map((key) => {
      const [type, id] = key.split(':')
      return { type, id: Number(id) }
    })
    const { updated } = await $api.consignees.markLettersReception({ letters, kind, date })
    snackbar.add({ type: 'success', text: `${updated} letter(s) updated` })
    selected.value = new Set()
    await load()
  } catch (error) {
    console.error(error)
    snackbar.add({ type: 'error', text: 'Could not save. Check the date and reload the list.' })
  } finally {
    saving.value = false
  }
}

const clearMark = async (kind: LetterReceptionKind) => {
  const accepted = await confirm({
    title: 'Are you sure?',
    content: `The ${kind === 'email' ? 'email' : 'original'} reception date will be removed from ${selected.value.size} letter(s).`,
    dialogProps: { persistent: true, maxWidth: 500 },
  })
  if (accepted) await mark(kind, null)
}

const exportExcel = async () => {
  exporting.value = true
  try {
    const response = await $api.consignees.exportLettersReception(params())
    const url = window.URL.createObjectURL(new Blob([response]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `letters_reception_${year.value}.xlsx`)
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
  } catch (error) {
    console.error(error)
    snackbar.add({ type: 'error', text: 'Could not export the letters' })
  } finally {
    exporting.value = false
  }
}
</script>
