import { computed } from 'vue'
import { createRouter, createWebHistory, useRoute, useRouter } from 'vue-router'
import General from './views/General.vue'
import Economy from './views/Economy.vue'
import Admission from './views/Admission.vue'
import Business from './views/Business.vue'
import BusinessItem from './views/BusinessItem.vue'
import Plan from './views/Plan.vue'
import ChatView from './views/ChatView.vue'
import DocView from './views/DocView.vue'
import NoteView from './views/NoteView.vue'
import Settings from './views/Settings.vue'
import CustomSection from './views/CustomSection.vue'
import NewSection from './views/NewSection.vue'
import BlockTemplate from './views/BlockTemplate.vue'
import { state } from './api'

export const SECTIONS = [
  { path: '/', title: 'Общее', chat: 'general' },
  { path: '/economy', title: 'Экономика', chat: 'economy' },
  { path: '/admission', title: 'Поступление', chat: 'admission' },
  { path: '/business', title: 'Бизнес', chat: 'business' },
  { path: '/gym', title: 'Зал', chat: 'gym' },
  { path: '/food', title: 'Питание', chat: 'food' },
]

export const TAB_TITLES = { tasks: 'Задачи', notes: 'Заметки', mindsets: 'Установки', plan: 'План' }

// Встроенные разделы + свои (ключ чата своего раздела — s<id>)
export function allSections() {
  const custom = state.sections.map((s) => ({ path: `/s/${s.id}`, title: s.title, chat: `s${s.id}` }))
  const sections = SECTIONS.concat(custom)
  const misis = custom.find((s) => s.title.trim().replace(/\s+/g, ' ').toLowerCase() === 'ниту мисис')
  const second = misis ?? SECTIONS.find((s) => s.chat === 'admission')
  sections.splice(sections.indexOf(second), 1)
  sections.splice(1, 0, second)
  return sections
}

export const chatTitle = (chat) => allSections().find((s) => s.chat === chat)?.title

export default createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: General },
    { path: '/economy', component: Economy },
    { path: '/admission', component: Admission },
    { path: '/business', component: Business },
    { path: '/business/:id', component: BusinessItem, props: true },
    { path: '/gym', component: Plan, props: { section: 'gym' } },
    { path: '/food', component: Plan, props: { section: 'food' } },
    { path: '/chat/:chat', component: ChatView, props: true },
    { path: '/doc/:key(.*)', component: DocView, props: (r) => ({ docKey: r.params.key, title: r.query.title }) },
    { path: '/notes/:id', component: NoteView, props: true },
    { path: '/settings', component: Settings },
    { path: '/s/:id', component: CustomSection, props: true },
    { path: '/sections/new', component: NewSection },
    { path: '/blocks/template', component: BlockTemplate },
  ],
})

// Состояние в query-параметре, чтобы вкладка/дата сохранялись при возврате назад
export function useQuery(name, fallback) {
  const route = useRoute()
  const router = useRouter()
  return computed({
    get: () => route.query[name] ?? (typeof fallback === 'function' ? fallback() : fallback),
    set: (v) => router.replace({ query: { ...route.query, [name]: v } }),
  })
}
