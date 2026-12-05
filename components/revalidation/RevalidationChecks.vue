<template>
  <div class="rev-checks">
    <div class="rev-checks__header" :class="pending.length ? 'is-pending' : 'is-complete'">
      <v-icon :color="pending.length ? 'error' : 'success'" size="22">
        {{ pending.length ? 'mdi-alert-circle' : 'mdi-check-circle' }}
      </v-icon>
      <div class="rev-checks__title">Revalidation checklist</div>
      <v-chip v-if="pending.length" color="error" variant="flat" size="small">
        {{ pending.length }} {{ pending.length === 1 ? 'pendiente' : 'pendientes' }}
      </v-chip>
      <span class="text-caption text-medium-emphasis">{{ done.length }} de {{ checks.length }} cumplidos</span>
    </div>

    <ul v-if="pending.length" class="rev-checks__pending">
      <li v-for="check in pending" :key="check.key + (check.label_es ?? '')">
        <v-icon color="error" size="20">mdi-close-circle</v-icon>
        <div class="rev-checks__text">
          <div class="font-weight-bold">{{ check.label_es || check.label }}</div>
          <div class="text-body-2 text-medium-emphasis">{{ check.issue }}</div>
        </div>
        <v-chip v-if="check.detail" color="error" variant="tonal" size="small">{{ check.detail }}</v-chip>
      </li>
    </ul>

    <ul v-if="done.length" class="rev-checks__done">
      <li v-for="check in done" :key="check.key + (check.label_es ?? '')">
        <v-icon color="success" size="18">mdi-check-circle</v-icon>
        <span class="text-body-2">
          {{ check.label_es || check.label }}
          <span v-if="check.detail" class="text-medium-emphasis">· {{ check.detail }}</span>
        </span>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
// Result of each checklist point that applies to the reference (backend `checks[]`).
// It draws its own surface: placing it on a solid colored background hides the status colors.
const props = defineProps<{
  checks: { key: string; label: string; label_es?: string; ok: boolean; detail?: string | null; issue: string }[]
}>()

const pending = computed(() => props.checks.filter((check) => !check.ok))
const done = computed(() => props.checks.filter((check) => check.ok))
</script>

<style scoped>
.rev-checks {
  background: rgb(var(--v-theme-surface));
  color: rgb(var(--v-theme-on-surface));
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 8px;
  overflow: hidden;
}

.rev-checks ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

.rev-checks__header {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  padding: 10px 16px;
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.rev-checks__header.is-pending {
  box-shadow: inset 4px 0 0 rgb(var(--v-theme-error));
}

.rev-checks__header.is-complete {
  box-shadow: inset 4px 0 0 rgb(var(--v-theme-success));
}

.rev-checks__title {
  font-weight: 700;
  margin-right: auto;
}

.rev-checks__pending li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 16px;
  background: rgba(var(--v-theme-error), 0.07);
  border-bottom: 1px solid rgba(var(--v-theme-error), 0.18);
}

.rev-checks__text {
  flex: 1;
  min-width: 0;
}

.rev-checks__done {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 8px 24px;
  padding: 12px 16px !important;
}

.rev-checks__done li {
  display: flex;
  align-items: center;
  gap: 10px;
}
</style>
