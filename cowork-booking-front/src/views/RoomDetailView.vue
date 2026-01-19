<template>
  <main style="max-width:900px;margin:0 auto;padding:16px">
    <RouterLink to="/">← Retour</RouterLink>

    <LoadingState v-if="state==='loading'" title="Chargement de la salle…" />

    <ErrorState
      v-else-if="state==='error'"
      :message="errorMessage"
      @retry="load"
    />

    <EmptyState
      v-else-if="state==='notfound'"
      title="Salle introuvable"
      message="Cette salle n’existe pas ou a été supprimée."
      cta="Retour liste"
      @action="$router.push('/')"
    />

    <section v-else>
      <h1>{{ room.name }}</h1>
      <p style="opacity:.85">{{ room.location }} • {{ room.capacity }} pers • {{ room.pricePerHour }}€/h</p>
      <p>{{ room.description }}</p>

      <h3>Équipements</h3>
      <ul>
        <li v-for="eq in room.equipments" :key="eq">{{ eq }}</li>
      </ul>

      <button style="margin-top:12px" @click="$router.push(`/rooms/${room.id}/book`)">
        Réserver cette salle
      </button>
    </section>
  </main>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { getRoom, type RoomDetail } from "../api/roomsApi";
import LoadingState from "../components/LoadingState.vue";
import ErrorState from "../components/ErrorState.vue";
import EmptyState from "../components/EmptyState.vue";

type UiState = "loading" | "error" | "notfound" | "success";

const route = useRoute();
const state = ref<UiState>("loading");
const room = ref<RoomDetail>({} as RoomDetail);
const errorMessage = ref("Erreur lors du chargement.");

async function load() {
  state.value = "loading";
  try {
    const res = await getRoom(route.params.id as string);
    room.value = res.data;
    state.value = "success";
  } catch (e: any) {
    if (e?.error?.code === "ROOM_NOT_FOUND") state.value = "notfound";
    else {
      state.value = "error";
      errorMessage.value = e?.error?.message || "Erreur inconnue";
    }
  }
}

onMounted(load);
</script>
