<template>
  <div class="displayOptions">
    <div class="displayOptions__item">
      <div class="displayOptions__name">{{ dictionary.display }}:</div>
      <VBtnGroup density="compact" variant="outlined" divided>
        <VTooltip v-for="config in displayTypeConfigs" :key="config.type" location="bottom">
          <template #activator="{ props }">
            <VBtn
              v-bind="{ ...props, ...getSelectedColor(config.type === displayType) }"
              icon
              class="displayOptions__button"
              @click="displayType = config.type"
            >
              <VIcon :icon="config.icon"></VIcon>
            </VBtn>
          </template>
          {{ config.tooltip }}
        </VTooltip>
      </VBtnGroup>
    </div>
    <div class="displayOptions__item">
      <div class="displayOptions__name">{{ dictionary.sort }}:</div>
      <VBtnGroup density="compact" variant="outlined" divided>
        <VTooltip v-for="config in sortTypeConfigs" :key="config.type" location="bottom">
          <template #activator="{ props }">
            <VBtn
              v-bind="{ ...props, ...getSelectedColor(config.type === sortType) }"
              icon
              class="displayOptions__button"
              @click="sortType = config.type"
            >
              <VIcon :icon="config.icon"></VIcon>
            </VBtn>
          </template>
          {{ config.tooltip }}
        </VTooltip>
      </VBtnGroup>
    </div>
  </div>
</template>

<script setup lang="ts">
import { dictionary } from '@packages/popup/constants'
import { useDisplayOptionsService } from '@packages/popup/services'
import { sortTypeConfigs, displayTypeConfigs } from '@packages/popup/config'

const { displayType, sortType } = useDisplayOptionsService()

// Vuetify's VBtn `color` no longer accepts undefined, so only bind it when selected.
const getSelectedColor = (isSelected: boolean) => (isSelected ? { color: 'primary' } : {})
</script>

<style lang="scss" scoped>
.displayOptions {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  background-color: rgb(var(--v-theme-tertiary));

  &__item {
    text-align: right;
  }

  &__item + &__item {
    padding-left: 32px;
  }

  &__name {
    display: inline;
    padding-right: 8px;
    font-size: 0.8rem;
    text-transform: uppercase;
  }

  &__button {
    min-width: 36px;
  }
}
</style>
