<script setup>
import { computed } from 'vue'
import { useQuery } from '../router'
import Page from '../components/Page.vue'
import Tabs from '../components/Tabs.vue'
import TaskList from '../components/TaskList.vue'
import NoteList from '../components/NoteList.vue'

const tab = useQuery('tab', 0)
const activeTab = computed({
  get: () => [1, 3].includes(Number(tab.value)) ? 1 : 0,
  set: (value) => { tab.value = value },
})
</script>

<template>
  <Page title="Общее" chat="general" memory="memory:general" memory-title="Память · Общее">
    <template #actions>
      <router-link to="/settings" class="top-btn" aria-label="Настройки" title="Настройки">⚙</router-link>
    </template>
    <Tabs v-model="activeTab" :tabs="['Задачи', 'Заметки']" />
    <TaskList v-if="activeTab === 0" />
    <NoteList v-else list="general" />
  </Page>
</template>
