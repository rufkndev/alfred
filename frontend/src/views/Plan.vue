<script setup>
import { chatTitle, useQuery } from '../router'
import Page from '../components/Page.vue'
import DocEditor from '../components/DocEditor.vue'
import MealDiary from '../components/MealDiary.vue'
import Tabs from '../components/Tabs.vue'

// Зал и питание: план, который ведёт ИИ
const props = defineProps({ section: String })
const title = chatTitle(props.section)
const tab = useQuery('tab', 0)
</script>

<template>
  <Page :title="title" :chat="section" :memory="`memory:${section}`" :memory-title="`Память · ${title}`">
    <Tabs v-if="section === 'food'" v-model="tab" :tabs="['План', 'Дневник питания']" />
    <MealDiary v-if="section === 'food' && Number(tab) === 1" />
    <DocEditor v-else :doc-key="`plan:${section}`" markdown placeholder="План пока пуст — обсуди его в чате, и Альфред его составит." />
  </Page>
</template>
