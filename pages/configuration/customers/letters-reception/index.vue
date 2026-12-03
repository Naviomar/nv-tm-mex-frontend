<template>
  <v-container fluid>
    <h1 class="text-xl font-bold">Letters reception</h1>
    <p class="text-medium-emphasis text-sm">
      Guarantee and entrust letters by customer: copy received by email and original document received. For follow-up only,
      it does not affect revalidations.
    </p>
    <v-btn color="primary" size="small" variant="outlined" to="/configuration/customers" class="my-4">
      Back to customers
    </v-btn>
    <LetterReceptionControl />
  </v-container>
</template>
<script setup lang="ts">
definePageMeta({
  title: 'Letters reception',
  layout: 'default',
})
</script>
