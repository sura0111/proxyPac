<template>
  <section class="bypassList">
    <div class="bypassList__label">{{ dictionary.bypassList }}</div>
    <div class="bypassList__hint">{{ dictionary.bypassListHint }}</div>
    <VAlert
      v-if="errorMessage"
      type="error"
      density="compact"
      class="bypassList__error"
      :text="errorMessage"
      closable
      @click:close="errorMessage = null"
    ></VAlert>
    <VTextarea
      v-model="text"
      class="bypassList__input"
      variant="outlined"
      density="compact"
      rows="3"
      auto-grow
      hide-details
      spellcheck="false"
      placeholder="example.com&#10;*.local"
      @update:model-value="isSaved = false"
    ></VTextarea>
    <div class="bypassList__actions">
      <VBtn color="primary" variant="flat" size="small" :disabled="!isDirty || isSaving" :loading="isSaving" @click="onSave">
        {{ dictionary.save }}
      </VBtn>
      <span v-if="isSaved" class="bypassList__saved">{{ dictionary.bypassListSaved }}</span>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { dictionary } from '@packages/popup/constants'
import { getPacValue } from '@packages/popup/helpers'
import { parseBypassList } from '@packages/popup/lib'
import { applyPac, useBypassListStorage, usePacService } from '@packages/popup/services'

const bypassList = await useBypassListStorage()
const { pac } = await usePacService()

const text = ref(bypassList.value.join('\n'))
const isSaving = ref(false)
const isSaved = ref(false)
const errorMessage = ref<string | null>(null)

const isDirty = computed(() => parseBypassList(text.value).join('\n') !== bypassList.value.join('\n'))

const onSave = async () => {
  const entries = parseBypassList(text.value)
  isSaving.value = true
  errorMessage.value = null
  try {
    bypassList.value = entries
    text.value = entries.join('\n')
    // Re-apply the active PAC so the new list takes effect immediately.
    const applyResult = await applyPac(getPacValue(pac.value) ?? undefined)
    if (applyResult.ok) {
      isSaved.value = true
    } else {
      errorMessage.value = applyResult.error
    }
  } finally {
    isSaving.value = false
  }
}
</script>

<style lang="scss" scoped>
.bypassList {
  &__label {
    font-weight: 600;
  }

  &__hint {
    margin-bottom: 8px;
    font-size: 0.75rem;
    opacity: 0.7;
  }

  &__error {
    margin-bottom: 8px;
  }

  &__input {
    :deep(textarea) {
      font-family: Menlo, 'Courier New', Courier, monospace;
      font-size: 0.85rem;
    }
  }

  &__actions {
    display: flex;
    gap: 8px;
    align-items: center;
    margin-top: 8px;
  }

  &__saved {
    font-size: 0.75rem;
    color: rgb(var(--v-theme-success));
  }
}
</style>
