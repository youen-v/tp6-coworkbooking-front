<template>
  <main style="max-width:900px;margin:0 auto;padding:16px">
    <h1>Réserver une salle</h1>

    <input
      v-model="query"
      placeholder="Rechercher une salle…"
      style="width:100%;padding:10px;margin:12px 0"
    />

    <LoadingState v-if="state==='loading'" title="Chargement des salles…" />

    <ErrorState
      v-else-if="state==='error'"
      :message="errorMessage"
      @retry="load"
    />

    <EmptyState
      v-else-if="state==='empty'"
      title="Aucune salle"
      message="Aucune salle ne correspond à votre recherche."
      cta="Réinitialiser"
      @action="reset"
    />

    <section v-else>
      <article
        v-for="room in filtered"
        :key="room.id"
        style="border:1px solid #ddd;border-radius:12px;padding:12px;margin-bottom:12px;display:flex;gap:12px"
      >
        <img :src="room.thumbnailUrl" style="width:160px;height:100px;object-fit:cover;border-radius:10px" />
        <div style="flex:1">
          <h2 style="margin:0">{{ room.name }}</h2>
          <p style="margin:6px 0;opacity:.8">
            {{ room.location }} • {{ room.capacity }} pers • {{ room.pricePerHour }}€/h
          </p>
          <RouterLink :to="`/rooms/${room.id}`">Voir le détail →</RouterLink>
        </div>
      </article>
    </section>
  </main>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { getRooms, type RoomListItem } from "../api/roomsApi";
import LoadingState from "../components/LoadingState.vue";
import ErrorState from "../components/ErrorState.vue";
import EmptyState from "../components/EmptyState.vue";

type UiState = "loading" | "error" | "empty" | "success";

const state = ref<UiState>("loading");
const rooms = ref<RoomListItem[]>([]);
const query = ref("");
const errorMessage = ref("Impossible de charger les salles.");

async function load() {
  state.value = "loading";
  try {
    const res = await getRooms();
    rooms.value = res.data;
    state.value = rooms.value.length ? "success" : "empty";
  } catch (e: any) {
    state.value = "error";
    errorMessage.value = e?.error?.message || "Erreur inconnue";
  }
}

const filtered = computed(() => {
  const q = query.value.trim().toLowerCase();
  const list = !q ? rooms.value : rooms.value.filter(r => r.name.toLowerCase().includes(q));
  if (state.value === "success" && list.length === 0) {
    // cas “aucune donnée” après filtre
    state.value = "empty";
  }
  return list;
});

function reset() {
  query.value = "";
  state.value = rooms.value.length ? "success" : "empty";
}

onMounted(load);
</script>
