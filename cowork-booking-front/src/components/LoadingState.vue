<template>
  <div style="padding:16px">
    <p><strong>{{ title }}</strong></p>
    <p style="opacity:.7">Veuillez patienter…</p>
  </div>
</template>

<script setup lang="ts">
defineProps<{ title: string }>();
</script>
