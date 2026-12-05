<template>
  <div>
    <div v-if="checklist && checklist.can_proceed === false">
      <template v-if="!checklist.authorized">
        <v-alert type="error" class="mb-4" border="start" prominent>{{ checklist.message }}</v-alert>
        <!-- Executives also get the point by point detail, even when they can edit the reference -->
        <RevalidationChecks v-if="isExecutive && checklist.checks?.length" :checks="checklist.checks" class="mb-4" />
      </template>
      <v-alert v-else type="success" class="mb-4" border="start" prominent>
        Autorización concedida. Puedes continuar con la revalidación electrónica a pesar de los temas pendientes.
      </v-alert>

      <ProcessAuthorizationWrapper
        processName="sea-import-electronic-revalidation"
        :requestKey="`${props.referenceId}`"
        label="Electronic revalidation"
        :displayName="props.referenceNumber ? `Ref. ${props.referenceNumber}` : `Ref. ID ${props.referenceId}`"
      >
        <template #auth>
          <SeaImportElectronicRevForm :referenceId="referenceId" @update-reference="refresh" />
        </template>
      </ProcessAuthorizationWrapper>
    </div>

    <div v-if="checklist && checklist.can_proceed === true">
      <SeaImportElectronicRevForm :referenceId="referenceId" @update-reference="refresh" />
    </div>
  </div>
</template>
<script setup lang="ts">
const { $api, $notifications } = useNuxtApp()
const snackbar = useSnackbar()
const confirm = $notifications.useConfirm()
const loadingStore = useLoadingStore()

const props = defineProps({
  referenceId: {
    type: [String, Number],
    required: true,
  },
  referenceNumber: {
    type: String,
    default: null,
  },
})

const checklist = ref<any>(null)

const { can } = useCheckUser()
const isExecutive = computed(() => can('sea-import-revalidation-request'))

const emits = defineEmits(['updateReference'])

const refresh = () => {
  emits('updateReference')
}

const getReferenciaChecklist = async () => {
  try {
    loadingStore.start()
    const response = (await $api.referencias.getChecklistRevalidationIsOk(props.referenceId.toString())) as any
    checklist.value = response
  } catch (e) {
    console.error(e)
  } finally {
    setTimeout(() => {
      loadingStore.stop()
    }, 250)
  }
}

watch(
  () => props.referenceId,
  (value: any) => {
    if (value) {
      getReferenciaChecklist()
    }
  },
  { immediate: true }
)
</script>
