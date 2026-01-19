<template>
  <div style="padding:16px">
    <p><strong>Erreur</strong></p>
    <p style="opacity:.8">{{ message }}</p>
    <button @click="$emit('retry')">Réessayer</button>
  </div>
</template>

<script setup lang="ts">
defineProps<{ message: string }>();
defineEmits<{ (e:"retry"): void }>();
</script>
