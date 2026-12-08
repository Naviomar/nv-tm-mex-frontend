<template>
  <div v-if="status" class="flex flex-col items-center gap-1">
    <v-chip :color="status.color" size="small">{{ status.label }}</v-chip>
    <span v-if="pending > 0" class="text-caption font-bold text-warning whitespace-nowrap">
      {{ formatToCurrency(pending) }} to invoice
    </span>
  </div>
  <span v-else class="text-caption opacity-60">—</span>
</template>
<script setup lang="ts">
const props = defineProps({
  container: {
    type: Object as PropType<any>,
    required: true,
  },
})

const pending = computed(() => Number(props.container?.demurrage_pending_invoice || 0))

const status = computed(() => {
  const invoices = props.container?.demurrage_invoices || []
  if (pending.value > 0) {
    return { color: 'warning', label: invoices.length ? 'Partially invoiced' : 'Not invoiced' }
  }
  if (!invoices.length) return null
  return invoices.every((invoice: any) => invoice.is_paid)
    ? { color: 'success', label: 'Paid' }
    : { color: 'warning', label: 'Pending payment' }
})
</script>
