<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { del, get, post } from '../api'

const diary = ref(null)
const text = ref('')
const saving = ref(false)
const loadError = ref('')
const saveError = ref('')
const entries = computed(() => diary.value?.entries ?? [])
const pending = computed(() => entries.value.some((meal) => meal.status === 'pending'))
const incomplete = computed(() => entries.value.some((meal) => meal.status !== 'ready'))
const totals = computed(() => entries.value.reduce((sum, meal) => {
  if (meal.status === 'ready') {
    sum.calories += meal.calories
    sum.protein += Number(meal.protein_g)
  }
  return sum
}, { calories: 0, protein: 0 }))
const format = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 }).format

let timer
let request = 0
let active = true

async function load() {
  clearTimeout(timer)
  const current = ++request
  if (!active || document.hidden) return
  try {
    const data = await get('/meals')
    if (!active || current !== request) return
    diary.value = data
    loadError.value = ''
  } catch (error) {
    if (!active || current !== request) return
    loadError.value = error.message
  }
  if (!document.hidden) {
    const untilTomorrow = Date.parse(diary.value?.next_day_at) - Date.now()
    const delay = pending.value ? 1000 : 15000
    timer = setTimeout(load, loadError.value ? 5000 : Math.min(delay, Math.max(1000, untilTomorrow)))
  }
}

onMounted(() => {
  load()
  document.addEventListener('visibilitychange', load)
})

onBeforeUnmount(() => {
  active = false
  clearTimeout(timer)
  document.removeEventListener('visibilitychange', load)
})

async function save(action) {
  if (saving.value) return
  saving.value = true
  saveError.value = ''
  try {
    await action()
  } catch (error) {
    saveError.value = error.message
  } finally {
    saving.value = false
    load()
  }
}

function add() {
  const value = text.value.trim()
  if (!value) return
  return save(async () => {
    await post('/meals', { text: value })
    if (text.value.trim() === value) text.value = ''
  })
}

const retry = (meal) => save(() => post(`/meals/${meal.id}/retry`))
const remove = (meal) => save(() => del(`/meals/${meal.id}`))
</script>

<template>
  <div>
    <form class="row" @submit.prevent="add">
      <input
        v-model="text"
        class="row-input"
        aria-label="Что ты сегодня ел"
        placeholder="Например, 2 яйца и 150 г творога"
        enterkeyhint="done"
        maxlength="2000"
      />
      <button class="meal-action" type="submit" :disabled="saving || !text.trim()">Добавить</button>
    </form>

    <p v-if="loadError || saveError" class="hint danger" role="alert">{{ saveError || loadError }}</p>
    <p v-else-if="diary && !entries.length" class="hint">Сегодня ещё нет записей.</p>

    <ul v-if="entries.length" class="meal-list">
      <li v-for="meal in entries" :key="meal.id" class="row">
        <div class="meal-body">
          <div class="meal-text">{{ meal.text }}</div>
          <div class="meal-details" aria-live="polite">
            <template v-if="meal.status === 'ready'">≈ {{ format(meal.calories) }} ккал · {{ format(meal.protein_g) }} г белка</template>
            <template v-else-if="meal.status === 'pending'">Альфред считает…</template>
            <template v-else>
              Не удалось посчитать.
              <button class="meal-action" type="button" :disabled="saving" @click="retry(meal)">Повторить</button>
            </template>
          </div>
        </div>
        <button class="meal-remove" type="button" :disabled="saving" :aria-label="`Удалить: ${meal.text}`" @click="remove(meal)">×</button>
      </li>
    </ul>

    <div v-if="diary" class="meal-total" aria-live="polite">
      <strong>Итого за сегодня</strong>
      <div>{{ format(totals.calories) }} ккал · {{ format(totals.protein) }} г белка</div>
      <p v-if="incomplete" class="hint">В итог вошли только посчитанные записи.</p>
    </div>
  </div>
</template>

<style scoped>
.meal-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.meal-body {
  flex: 1;
  min-width: 0;
  padding: 10px 0;
}

.meal-text {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.meal-details {
  margin-top: 4px;
  color: var(--muted);
  font-size: 13px;
}

.meal-action {
  min-height: 32px;
  font-size: 14px;
  font-weight: 500;
}

.meal-remove {
  width: 44px;
  height: 44px;
  color: var(--muted);
  font-size: 22px;
  text-align: center;
}

button:disabled {
  opacity: 0.45;
}

.hint.danger {
  color: var(--danger);
}

.meal-total {
  margin-top: 16px;
  padding: 12px 16px;
  border-radius: 10px;
  background: var(--soft);
}

.meal-total .hint {
  margin: 4px 0 0;
}
</style>
