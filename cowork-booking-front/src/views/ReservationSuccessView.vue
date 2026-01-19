<template>
  <main style="max-width:900px;margin:0 auto;padding:16px">
    <h1>✅ Réservation confirmée</h1>
    <p>Votre réservation a bien été enregistrée.</p>

    <p style="opacity:.8">
      Référence : <strong>{{ id }}</strong>
    </p>

    <RouterLink to="/">Retour à l’accueil</RouterLink>
  </main>
</template>

<script setup lang="ts">
import { useRoute } from "vue-router";
const route = useRoute();
const id = route.params.id as string;
</script>
