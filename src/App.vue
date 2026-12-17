<template>
  <ThemeProvider>
    <SidebarProvider>
      <RouterView />
      <DomainMovedNotice />
      <BookmarkHint />
    </SidebarProvider>
  </ThemeProvider>
</template>

<script setup lang="ts">
import ThemeProvider from './components/layout/ThemeProvider.vue'
import SidebarProvider from './components/layout/SidebarProvider.vue'
import DomainMovedNotice from './components/common/DomainMovedNotice.vue'
import BookmarkHint from './components/common/BookmarkHint.vue'
</script>
