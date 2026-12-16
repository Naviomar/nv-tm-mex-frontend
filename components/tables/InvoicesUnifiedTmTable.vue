<template>
  <div>
    <div @keyup.enter="onClickFilters">
      <div class="font-bold text-lg mb-3">Filters</div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
        <div><v-text-field v-model="filters.from" density="compact" type="date" label="Date from" /></div>
        <div><v-text-field v-model="filters.to" density="compact" type="date" label="Date to" /></div>
        <div>
          <v-autocomplete
            v-model="filters.serviceType"
            :items="[
              { id: 'all', value: 'All' },
              { id: 'sea', value: 'Maritime' },
              { id: 'air', value: 'Air' },
            ]"
            item-title="value"
            item-value="id"
            density="compact"
            label="Service type"
            @update:model-value="onServiceTypeChange"
          />
        </div>
        <div>
          <v-autocomplete
            v-model="filters.isProforma"
            :items="[
              { id: 1, value: 'Proforma' },
              { id: 0, value: 'Invoice' },
            ]"
            item-title="value"
            item-value="id"
            density="compact"
            label="Invoice type"
            clearable
          />
        </div>
        <div>
          <v-autocomplete
            v-model="filters.year"
            :items="prefixYears"
            density="compact"
            label="Year"
            @keyup.enter="getData"
          />
        </div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3 mt-3">
        <div>
          <v-text-field
            v-model="filters.referencia"
            density="compact"
            label="Add reference #"
            hint="Separate multiple references with commas"
            @keyup.enter="addReferencia"
          >
            <template #append-inner>
              <v-btn
                v-if="filters.referencia"
                icon="mdi-plus"
                size="x-small"
                variant="text"
                color="primary"
                @click="addReferencia"
                title="Add reference to filter"
              />
            </template>
          </v-text-field>
        </div>
        <div>
          <ACustomerSearch v-model="filters.consigneeId" />
        </div>
        <div>
          <v-text-field 
            v-model="filters.masterDocument" 
            density="compact" 
            type="text" 
            :label="filters.serviceType === 'air' ? 'Master AWB' : 'Master BL'" 
          />
        </div>
        <div class="">
          <v-autocomplete
            density="compact"
            label="Status"
            v-model="filters.deleted_status"
            :items="deletedStatus"
            item-title="name"
            item-value="value"
            @keyup.enter="getData"
            hide-details
          />
        </div>
        <div class="">
          <v-autocomplete
            density="compact"
            label="Payment status"
            v-model="filters.paymentStatus"
            :items="[
              { value: 'paid', name: 'Paid' },
              { value: 'parcial', name: 'Partial paid' },
              { value: 'pending', name: 'Pending' },
            ]"
            item-title="name"
            item-value="value"
            @keyup.enter="getData"
            hide-details
          />
        </div>
<div class="">
          <v-autocomplete
            density="compact"
            label="CFDI linked"
            v-model="filters.cfdi"
            :items="[
              { value: null, name: 'All' },
              { value: 'pending', name: 'Pending' },
              { value: 'linked', name: 'Linked' },
            ]"
            item-title="name"
            item-value="value"
            @keyup.enter="getData"
            hide-details
          />
        </div>
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-5 gap-4 mt-3">
        <div class="lg:col-span-2">
          <div class="flex items-start gap-2">
            <v-textarea
              v-model="filters.multipleid"
              density="compact"
              label="Invoice numbers"
              placeholder="Paste invoice numbers separated by spaces, commas or lines"
              rows="2"
              auto-grow
              hide-details
              @keydown.enter.prevent.stop
              @keyup.enter.prevent.stop="applyFolioSearch"
            />
            <v-btn
              icon="mdi-plus"
              size="small"
              color="primary"
              variant="tonal"
              class="mt-1"
              :disabled="!filters.multipleid?.trim()"
              @click="applyFolioSearch"
            />
          </div>
        </div>

        <div class="lg:col-span-3">
          <div v-if="filters.ids.length > 0" class="font-semibold mb-2">Searching invoices #</div>
          <div class="flex flex-wrap gap-2">
            <v-chip
              v-for="(folio, index) in filters.ids"
              size="small"
              color="green"
              :key="`folio-${index}`"
              closable
              @click:close="removeFolio(index)"
            >
              {{ folio }}
            </v-chip>
          </div>
        </div>

        
      </div>
      <div v-if="filters.referencias.length > 0" class="my-4">
        <div class="font-semibold mb-2">Filter by reference(s)</div>
        <div class="flex flex-wrap gap-2">
          <v-chip
            v-for="(ref, index) in filters.referencias"
            :key="`ref-search-${ref}`"
            closable
            @click:close="removeReferencia(index)"
          >
            {{ ref }}
          </v-chip>
        </div>
      </div>
      <div class="flex flex-wrap gap-2 my-4">
        <v-btn color="amber" size="small" @click="exportToExcel">Export to Excel</v-btn>
        <v-btn size="small" color="secondary" @click="clearFilters"> Clear </v-btn>
        <v-btn size="small" color="primary" @click="onClickFilters"> Search </v-btn>
      </div>
    </div>
    <div class="mt-6">
      <v-pagination
        v-model="tmInvoices.current_page"
        :length="tmInvoices.last_page"
        rounded="circle"
        @update:model-value="onClickPagination"
        density="compact"
      ></v-pagination>
      <div class="text-xs">
        Showing {{ tmInvoices.from }} to {{ tmInvoices.to }} from {{ tmInvoices.total }} total records
      </div>
      <div class="overflow-x-auto">
      <v-table density="compact" fixed-header height="75vh">
        <thead>
          <tr>
            <th id="actions">Actions</th>
            <th id="service-type">Service Type</th>
            <th id="services">Services #</th>
            <th id="status">Status</th>
            <th id="inv-type">Inv. type</th>
            <th id="credit-notes">Credit Notes</th>
            <th id="customer">Customer</th>
            <th id="concepts">Concepts</th>
            <th id="uso-cfdi">Uso CFDI</th>
            <th id="metodo-pago">Método pago</th>
            <th id="total">Total</th>
            <th id="currency">Currency</th>
            <th id="user-date">Usuario / Fecha</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(invoiceTm, index) in tmInvoices.data" :key="`invoice-${index}`" :class="rowClass(invoiceTm)">
            <td>
              <div class="flex flex-col items-center gap-2 my-2">
                <ViewButton :item="invoiceTm" @click="viewInvoice(invoiceTm)" />
                <PreviewTmInvoice :service="invoiceTm.service_type || 'sea'" :invoice="invoiceTm" size="small" />
                <InvoiceSendHistoryButton
                  v-if="invoiceTm.invoice?.id"
                  :invoice-id="invoiceTm.invoice.id"
                  :invoice-number="invoiceTm.invoice.invoice_number"
                />
              </div>
            </td>
            <td>
              <v-chip size="small" :color="invoiceTm.service_type === 'air' ? 'blue' : 'cyan'">
                {{ invoiceTm.service_type === 'air' ? 'Air' : 'Maritime' }}
              </v-chip>
            </td>
            <td>
              <div v-if="invoiceTm.is_free_format == 1">
                <v-chip size="small" color="primary"> Free format </v-chip>
              </div>
              <div v-if="invoiceTm.is_free_format == 0">
                <v-chip
                  v-for="(service, index) in (invoiceTm.cancelled_at && invoiceTm.services_all ? invoiceTm.services_all : invoiceTm.services)"
                  :key="`service-${index}`"
                  size="small"
                  color="primary"
                  @click="viewService(service, invoiceTm.service_type)"
                >
                  {{ getServiceReferenceNumber(service, invoiceTm.service_type) }}
                </v-chip>
              </div>
            </td>
            <td>
              <v-chip :color="getInvoiceStatusColor(invoiceTm)" size="small">
                {{ getInvoicePaidStatus(invoiceTm) }}
              </v-chip>
            </td>
            <td>
              <v-chip size="small" color="primary">
                {{ invoiceTm.is_proforma ? 'Profoma' : 'Invoice' }} #{{ invoiceTm.invoice.invoice_number }}
              </v-chip>
              <div v-if="invoiceTm.from_deleted_invoice != null" class="mt-1">
                <v-chip size="small" color="orange" variant="tonal">
                  Re-invoice from 
                  <NuxtLink 
                    :to="invoiceTm.service_type === 'air'
                      ? `/invoices/search/tm-air-view-${invoiceTm.from_deleted_invoice}`
                      : `/invoices/search/tm-view-${invoiceTm.from_deleted_invoice}`" 
                    target="_blank"
                    class="text-orange font-weight-bold text-decoration-underline ml-1"
                  >
                    #{{ invoiceTm.parent_deleted?.invoice?.invoice_number || invoiceTm.from_deleted_invoice }}
                  </NuxtLink>
                </v-chip>
              </div>
              <div v-if="invoiceTm.replacement_invoice_id != null" class="mt-1">
                <v-chip size="small" color="blue" variant="tonal">
                  Replaced by 
                  <NuxtLink 
                    :to="invoiceTm.service_type === 'air'
                      ? `/invoices/search/tm-air-view-${invoiceTm.replacement_invoice_id}`
                      : `/invoices/search/tm-view-${invoiceTm.replacement_invoice_id}`" 
                    target="_blank"
                    class="text-blue font-weight-bold text-decoration-underline ml-1"
                  >
                    #{{ invoiceTm.replacement_invoice?.invoice?.invoice_number || invoiceTm.replacement_invoice_id }}
                  </NuxtLink>
                </v-chip>
              </div>
            </td>
            <td>
              <div
                v-if="invoiceTm.invoice?.credit_notes?.length > 0"
                class="flex flex-col gap-1 items-center justify-center"
              >
                <v-chip
                  v-for="(creditNote, index) in invoiceTm.invoice?.credit_notes"
                  size="small"
                  color="red"
                  :key="`ccn-${index}`"
                  @click="viewCreditNote(creditNote)"
                >
                  <div class="flex gap-1"><v-icon>mdi-eye-outline</v-icon> CN #{{ creditNote.id }}</div>
                </v-chip>
              </div>
            </td>
            <td>{{ invoiceTm.consignee?.name }}</td>
            <td>
              <div class="grid grid-cols-1 gap-1 overflow-hidden">
                <div
                  v-for="(charge, index) in getInvoiceCharges(invoiceTm)"
                  :key="`charge-${index}`"
                  class="text-xs text-nowrap text-ellipsis"
                >
                  {{ charge.charge?.name }} - {{ charge.amount }}
                </div>
              </div>
            </td>
            <td>{{ invoiceTm.uso_cfdi }}</td>
            <td>{{ invoiceTm.metodo_pago }}</td>
            <td>
              <div v-for="(totalCurrency, index) in getCurrenciesTotal(invoiceTm)" :key="`currency-total-${index}`">
                {{ totalCurrency }}
              </div>
            </td>
            <td>{{ getCurrencyName(invoiceTm.invoice?.currency_id) }}</td>
            <td class="whitespace-nowrap">
              <UserInfoBadge :item="invoiceTm" :model="invoiceTm.service_type === 'air' ? 'InvoiceAirTm' : 'InvoiceSeaTm'">
                <div>{{ formatDateString(invoiceTm.created_at) }}</div>
              </UserInfoBadge>
            </td>
          </tr>
        </tbody>
      </v-table>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { prefixYears } from '~/utils/date'
import { deletedStatus, currencies } from '@/utils/data/systemData'
import { formatToCurrency } from '@/utils/formatters'
import { useTableFilters } from '~/composables/useTableFilters'

const { $api } = useNuxtApp()
const snackbar = useSnackbar()
const loadingStore = useLoadingStore()
const router = useRouter()

const initialFilters = {
  from: '',
  to: '',
  year: '',
  referencia: '',
  referencias: [] as string[],
  isProforma: null as number | null,
  multipleid: null as string | null,
  ids: [] as string[],
  masterDocument: '',
  masterBl: '',
  masterAwb: '',
  houseBl: '',
  consigneeId: '',
  freight_forwarder_id: '',
  deleted_status: '',
  paymentStatus: null as string | null,
  cfdi: null as string | null,
  serviceType: 'all' as string,
}

const {
  filters,
  currentPage,
  syncToUrl,
  resetFilters: resetFiltersComposable,
  getFilteredUrl,
} = useTableFilters(initialFilters, {
  storageKey: 'invoices-unified-tm-filters',
  arrayFields: ['referencias', 'ids'],
})

const tmInvoices = ref<any>({
  data: [] as any,
  current_page: 1,
  page: 1,
  perPage: 10,
  last_page: 1,
})

const backUrl = computed(() => getFilteredUrl('/invoices/search/tm'))
provide('catalogBackUrl', backUrl)

const catalogs = ref<any>({
  consignees: [],
  freightForwarders: [],
})

const rowClass = (invoice: any) => {
  if (invoice.deleted_at) {
    return 'bg-red-100! dark:bg-red-900!'
  }
  if (invoice.is_proforma === 1) {
    return 'bg-stone-200'
  }
  return ''
}

const getFolioValues = (value: string | null | undefined) => {
  if (!value) return []

  return Array.from(new Set(value.split(/[\s,;|]+/g).map((item: string) => item.trim().replace(/^#+/, '')).filter(Boolean)))
}

const addFolio = () => {
  const ids = getFolioValues(filters.value.multipleid)

  if (!ids.length) return

  filters.value.ids = [...filters.value.ids, ...ids]
  filters.value.ids = Array.from(new Set(filters.value.ids))
  filters.value.multipleid = ''
}

const applyFolioSearch = async () => {
  await onClickFilters()
}

const removeFolio = (index: number) => {
  filters.value.ids.splice(index, 1)
}

const viewCreditNote = (creditNote: any) => {
  router.push(`/invoices/search/credit-notes/view-${creditNote.id}`)
}

const onServiceTypeChange = async () => {
  currentPage.value = 1
  tmInvoices.value.current_page = 1
  await syncToUrl()
  await getData()
}

const onClickPagination = async (page: number) => {
  currentPage.value = page
  tmInvoices.value.current_page = page
  await syncToUrl()
  await getData()
}

const onClickFilters = async () => {
  addReferencia()
  addFolio()
  currentPage.value = 1
  tmInvoices.value.current_page = 1
  await syncToUrl()
  await getData()
}

// Una factura cancelada ya no tiene cargos activos: sus conceptos y total salen de los cargos cancelados.
const useCancelledCharges = (invoice: any) => !!invoice.cancelled_at && !!invoice.invoice?.charges_cancelled?.length

const getInvoiceCharges = (invoice: any) => {
  return useCancelledCharges(invoice) ? invoice.invoice.charges_cancelled : invoice.invoice_charges
}

const getInvoiceTotal = (invoice: any) => {
  if (!useCancelledCharges(invoice)) return invoice.invoice_total
  return invoice.invoice.charges_cancelled.reduce((acc: any, charge: any) => {
    acc[charge.currency_id] = (acc[charge.currency_id] || 0) + parseFloat(charge.amount) + parseFloat(charge.amount_iva || 0)
    return acc
  }, {})
}

const getCurrenciesTotal = (invoice: any) => {
  const invoiceTotal = getInvoiceTotal(invoice)
  if (!invoiceTotal) return []
  const totales = Object.keys(invoiceTotal).map((currency_id: any) => {
    const currency = currencies.find((c) => c.id == currency_id)
    return `${currency?.name}: ${formatToCurrency(invoiceTotal[currency_id])}`
  })
  return totales
}

const clearFilters = async () => {
  await resetFiltersComposable()
  tmInvoices.value.current_page = 1
  await getData()
}

const addReferencia = () => {
  if (filters.value.referencia) {
    filters.value.referencia = filters.value.referencia.replace(/\s/g, '')
    const refs = Array.from(new Set(filters.value.referencia.split(','))).filter((ref) => ref !== '')

    refs.forEach((ref) => {
      filters.value.referencias.push(ref)
    })
    filters.value.referencias = [...new Set(filters.value.referencias)]
    filters.value.referencia = ''
    syncToUrl()
  }
}

const removeReferencia = (index: number) => {
  filters.value.referencias.splice(index, 1)
  syncToUrl()
}

const getServiceReferenceNumber = (service: any, serviceType: string) => {
  if (serviceType === 'air') {
    return service.air_reference?.reference_number
  }
  return service.referencia?.reference_number
}

const viewService = (service: any, serviceType: string) => {
  if (serviceType === 'air') {
    if (service.air_reference?.impoExpo === 'I') {
      router.push(`/invoices/search/air-import/view-${service.air_reference?.id}`)
    }
    if (service.air_reference?.impoExpo === 'E') {
      router.push(`/invoices/search/air-export/view-${service.air_reference?.id}`)
    }
  } else {
    if (service.referencia?.impoExpo === 'I') {
      router.push(`/invoices/search/sea-import/view-${service.referencia.id}`)
    }
    if (service.referencia?.impoExpo === 'E') {
      router.push(`/invoices/search/sea-export/view-${service.referencia.id}`)
    }
  }
}

const getInvoicePaidStatus = (invoiceTm: any) => {
  if (invoiceTm.deleted_at) {
    return 'Cancelled'
  }
  if (!invoiceTm.invoice) {
    return 'Pending invoice'
  }
  if (invoiceTm.invoice?.is_paid) {
    return 'Paid @ ' + formatDateOnlyString(invoiceTm.invoice.paid_at)
  }
  return checkParcialPaid(invoiceTm)
}

const getInvoiceStatusColor = (invoiceTm: any) => {
  if (invoiceTm.deleted_at) {
    return 'red'
  }
  if (!invoiceTm.invoice) {
    return 'purple'
  }
  if (invoiceTm.invoice?.is_paid) {
    return 'green'
  }
  if (checkParcialPaid(invoiceTm) === 'Partial paid') {
    return 'amber'
  }
  if (checkParcialPaid(invoiceTm) === 'Pending payment') {
    return 'red'
  }
  return 'purple'
}

const checkParcialPaid = (invoiceTm: any) => {
  if (invoiceTm.invoice?.charges) {
    const totalPaid = invoiceTm.invoice.charges.reduce((acc: number, charge: any) => {
      return acc + Number.parseFloat(charge.amount_paid)
    }, 0)
    if (totalPaid === invoiceTm.invoice.total) {
      return 'Paid @ ' + formatDateOnlyString(invoiceTm.invoice.paid_at)
    }
    if (totalPaid > 0) {
      return 'Partial paid'
    }
  }
  return 'Pending payment'
}

const getCatalogs = async () => {
  try {
    loadingStore.start()
    const response = await $api.tmInvoices.getFilterCatalogs()

    catalogs.value = response
  } catch (e) {
    console.error(e)
  } finally {
    setTimeout(() => {
      loadingStore.stop()
    }, 250)
  }
}

const exportToExcel = async () => {
  try {
    loadingStore.start()

    const response = (await $api.tmInvoices.exportInvoicesToExcel({
      query: {
        ...flattenArraysToCommaSeparatedString(prepareFiltersForApi()),
      },
    })) as any

    const blob = new Blob([response], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    })
    const today = new Date()
    const currentDate = today.getFullYear() + '-' + (today.getMonth() + 1) + '-' + today.getDate()
    const link = document.createElement('a')
    link.href = window.URL.createObjectURL(blob)
    link.download = `export-invoices-tm-${currentDate}.xlsx`
    link.click()
  } catch (e) {
    console.error(e)
  } finally {
    setTimeout(() => {
      loadingStore.stop()
    }, 250)
  }
}

const prepareFiltersForApi = () => {
  const { masterDocument, ...apiFilters } = filters.value
  
  if (masterDocument) {
    apiFilters.masterBl = masterDocument
    apiFilters.masterAwb = masterDocument
  }
  
  return apiFilters
}

const getData = async () => {
  try {
    loadingStore.loading = true
    
    const apiFilters = prepareFiltersForApi()
    
    const response = (await $api.tmInvoices.getUnifiedPaged({
      query: {
        page: currentPage.value,
        perPage: tmInvoices.value.perPage,
        ...flattenArraysToCommaSeparatedString(apiFilters),
      },
    })) as any

    tmInvoices.value = response
    tmInvoices.value.current_page = currentPage.value

    if (response.data.length === 0) {
      snackbar.add({
        type: 'info',
        text: 'No data found',
      })
    }
  } catch (e) {
    console.error(e)
  } finally {
    setTimeout(() => {
      loadingStore.stop()
    }, 250)
  }
}

onMounted(() => {
  tmInvoices.value.current_page = currentPage.value
  getData()
  getCatalogs()
})

const viewInvoice = (invoice: any) => {
  if (invoice.service_type === 'air') {
    router.push(`/invoices/search/tm-air-view-${invoice.id}`)
  } else {
    router.push(`/invoices/search/tm-view-${invoice.id}`)
  }
}
</script>
