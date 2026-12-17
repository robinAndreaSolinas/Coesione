<template>
  <div
    v-if="active"
    class="fixed inset-0 z-[100000] flex items-center justify-center bg-gray-900/90 p-4 backdrop-blur-sm"
    role="alertdialog"
    aria-modal="true"
    aria-labelledby="domain-moved-title"
    aria-describedby="domain-moved-text"
  >
    <div class="w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl sm:p-8 dark:bg-gray-900">
      <p class="mb-2 text-sm font-semibold uppercase tracking-wide text-error-600">Avviso importante</p>
      <h1 id="domain-moved-title" class="mb-4 text-2xl font-bold text-gray-900 sm:text-3xl dark:text-white">
        Coesione ha cambiato indirizzo
      </h1>
      <div id="domain-moved-text" class="space-y-3 text-base text-gray-700 dark:text-gray-300">
        <p>
          Questo indirizzo <strong>smetterà di funzionare il 23 dicembre 2026</strong>.
          Da quel giorno Coesione sarà raggiungibile solo dal nuovo indirizzo:
        </p>
        <p class="break-all rounded-lg border-2 border-brand-500 bg-brand-50 px-4 py-3 text-center text-lg font-semibold text-brand-700 dark:bg-gray-800 dark:text-brand-300">
          {{ newUrl }}
        </p>
        <p><strong>Salvalo subito nei preferiti</strong> e usa solo quello d'ora in poi. Al primo accesso dal nuovo indirizzo ti verrà chiesto di entrare di nuovo: <strong>usa le stesse credenziali di sempre</strong> (stessa email e stessa password).</p>
      </div>

      <div class="mt-6 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          class="flex-1 rounded-lg border border-gray-300 px-4 py-3 font-medium text-gray-800 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
          @click="copy"
        >
          {{ copied ? 'Indirizzo copiato' : 'Copia il nuovo indirizzo' }}
        </button>
        <a
          :href="target"
          class="flex-1 rounded-lg bg-brand-500 px-4 py-3 text-center font-medium text-white hover:bg-brand-600"
        >
          Vai subito al nuovo indirizzo
        </a>
      </div>

      <p class="mt-5 text-center text-sm text-gray-600 dark:text-gray-400" aria-live="polite">
        Ti porteremo automaticamente al nuovo indirizzo tra
        <strong class="text-gray-900 dark:text-white">{{ remaining }}</strong>
        {{ remaining === 1 ? 'secondo' : 'secondi' }}.
      </p>
      <div class="mt-2 h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-800">
        <div class="h-full bg-brand-500 transition-[width] duration-1000 ease-linear" :style="{ width: `${progress}%` }" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// Avviso di trasloco: robinweb.it scade il 23/12/2026. Visibile solo sui vecchi domini,
// non si può chiudere. L'attesa parte da 30 secondi e cresce di 15 a ogni nuovo accesso
// (contato in un cookie), poi porta al nuovo indirizzo mantenendo la pagina aperta.
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const OLD_DOMAIN = /(^|\.)robinweb\.it$/i
const COOKIE = 'coesione_avviso_accessi'
const FIRST_WAIT = 30
const STEP = 15

const newUrl = (import.meta.env.VITE_NEW_URL || 'https://dev-dashboard.qntech.it/coesione-349db862/').replace(/\/?$/, '/')
const active = OLD_DOMAIN.test(window.location.hostname)

function readVisits(): number {
  const match = document.cookie.match(new RegExp(`(?:^|; )${COOKIE}=(\\d+)`))
  return match ? Number(match[1]) : 0
}

const visits = active ? readVisits() + 1 : 0
const total = FIRST_WAIT + STEP * Math.max(visits - 1, 0)
const remaining = ref(total)
const copied = ref(false)
const progress = computed(() => ((total - remaining.value) / total) * 100)

// Stessa pagina sul nuovo indirizzo (il percorso è già sotto il prefisso, se c'è).
const target = computed(() => {
  const base = import.meta.env.BASE_URL
  let path = window.location.pathname
  if (path.startsWith(base)) path = path.slice(base.length)
  else path = path.replace(/^\//, '')
  // ?da=robinweb: sul nuovo indirizzo compare il suggerimento di salvarlo nei preferiti.
  const query = new URLSearchParams(window.location.search)
  query.set('da', 'robinweb')
  return `${newUrl}${path}?${query.toString()}${window.location.hash}`
})

let timer: ReturnType<typeof setInterval> | undefined

async function copy() {
  try {
    await navigator.clipboard.writeText(newUrl)
    copied.value = true
  } catch {
    copied.value = false
  }
}

onMounted(() => {
  if (!active) return
  document.cookie = `${COOKIE}=${visits}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax; Secure`
  timer = setInterval(() => {
    remaining.value -= 1
    if (remaining.value <= 0) {
      clearInterval(timer)
      window.location.assign(target.value)
    }
  }, 1000)
})

onBeforeUnmount(() => clearInterval(timer))
</script>
