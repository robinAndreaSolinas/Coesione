<template>
  <div v-if="visible" class="fixed inset-0 z-[100000]" role="dialog" aria-modal="true" aria-labelledby="bookmark-hint-title">
    <div class="absolute inset-0 bg-gray-900/70" />

    <!-- Freccia verso la stella dei preferiti, in alto a destra nella barra degli indirizzi -->
    <div v-if="!mobile" class="pointer-events-none absolute right-6 top-1 flex flex-col items-end text-white sm:right-24">
      <svg class="h-28 w-28 animate-bounce drop-shadow-lg" viewBox="0 0 100 100" fill="none" aria-hidden="true">
        <path d="M20 95 C 25 55, 50 30, 80 12" stroke="currentColor" stroke-width="6" stroke-linecap="round" />
        <path d="M58 10 L82 10 L76 34" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      <span class="mr-10 rounded-md bg-white px-3 py-1 text-sm font-semibold text-gray-900 shadow">Clicca la stella ☆ qui in alto</span>
    </div>

    <div class="relative flex min-h-full items-center justify-center p-4">
      <div class="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl sm:p-8 dark:bg-gray-900">
        <p class="mb-2 text-sm font-semibold uppercase tracking-wide text-success-600">Benvenuto nel nuovo indirizzo</p>
        <h1 id="bookmark-hint-title" class="mb-4 text-2xl font-bold text-gray-900 sm:text-3xl dark:text-white">
          Salva questo indirizzo nei preferiti
        </h1>
        <p class="mb-3 text-base text-gray-700 dark:text-gray-300">
          Da oggi Coesione si trova qui. Il vecchio indirizzo smetterà di funzionare il 23 dicembre 2026.
        </p>
        <p class="mb-4 break-all rounded-lg border-2 border-brand-500 bg-brand-50 px-4 py-3 text-center text-lg font-semibold text-brand-700 dark:bg-gray-800 dark:text-brand-300">
          {{ address }}
        </p>
        <div class="rounded-lg bg-gray-50 p-4 text-base text-gray-800 dark:bg-gray-800 dark:text-gray-200">
          <p class="font-semibold">Come fare:</p>
          <p v-if="mobile">Apri il menu del browser (⋮ oppure il tasto Condividi) e scegli «Aggiungi ai preferiti».</p>
          <p v-else>
            Premi <kbd class="rounded border border-gray-300 bg-white px-2 py-0.5 font-mono text-sm dark:border-gray-600 dark:bg-gray-900">{{ shortcut }}</kbd>
            oppure clicca la stella ☆ a destra nella barra degli indirizzi, come indica la freccia.
          </p>
        </div>
        <p class="mt-3 text-sm text-gray-600 dark:text-gray-400">Per entrare usa le stesse credenziali di sempre.</p>
        <button
          type="button"
          class="mt-6 w-full rounded-lg bg-brand-500 px-4 py-3 font-medium text-white hover:bg-brand-600"
          @click="visible = false"
        >
          Fatto, l'ho salvato
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// Chi arriva dal vecchio dominio (?da=robinweb, aggiunto da DomainMovedNotice) vede come salvare
// il nuovo indirizzo. Il parametro si toglie subito dall'URL, così il preferito resta pulito.
import { onMounted, ref } from 'vue'

const fromOld = new URLSearchParams(window.location.search).get('da') === 'robinweb'
const visible = ref(fromOld && !/(^|\.)robinweb\.it$/i.test(window.location.hostname))
const mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)
const shortcut = /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent) ? '⌘ + D' : 'Ctrl + D'

const clean = new URL(window.location.href)
clean.searchParams.delete('da')
const address = `${clean.origin}${import.meta.env.BASE_URL}`

onMounted(() => {
  if (fromOld) window.history.replaceState(window.history.state, '', clean.toString())
})
</script>
