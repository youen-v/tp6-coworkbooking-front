<template>
  <main style="max-width:900px;margin:0 auto;padding:16px">
    <RouterLink :to="`/rooms/${roomId}`">← Retour détail</RouterLink>
    <h1>Créer une réservation</h1>

    <section style="border:1px solid #ddd;border-radius:12px;padding:12px">
      <label>Date</label>
      <input type="date" v-model="date" @change="loadSlots" style="display:block;padding:10px;margin:8px 0;width:100%" />

      <LoadingState v-if="slotsState==='loading'" title="Chargement des créneaux…" />

      <ErrorState
        v-else-if="slotsState==='error'"
        :message="slotsError"
        @retry="loadSlots"
      />

      <EmptyState
        v-else-if="slotsState==='empty'"
        title="Aucun créneau"
        message="Aucun créneau disponible pour cette date."
      />

      <div v-else>
        <p><strong>Créneaux</strong></p>

        <div style="display:flex;flex-wrap:wrap;gap:8px">
          <button
            v-for="s in slots"
            :key="s.start"
            :disabled="!s.isAvailable"
            @click="selectSlot(s.start, s.end)"
            :style="{
              padding:'8px 10px',
              borderRadius:'10px',
              border: selectedStart===s.start ? '2px solid black' : '1px solid #ccc',
              opacity: s.isAvailable ? 1 : 0.4
            }"
          >
            {{ s.start }}–{{ s.end }}
          </button>
        </div>
      </div>

      <hr style="margin:16px 0" />

      <label>Nom complet</label>
      <input v-model="fullName" style="display:block;padding:10px;margin:8px 0;width:100%" />

      <label>Email</label>
      <input v-model="email" style="display:block;padding:10px;margin:8px 0;width:100%" />
      <p v-if="fieldError" style="color:#b00020">{{ fieldError }}</p>

      <p v-if="globalError" style="color:#b00020;margin-top:8px">{{ globalError }}</p>

      <button
        :disabled="!canSubmit || submitState==='loading'"
        @click="submit"
        style="margin-top:12px"
      >
        {{ submitState==='loading' ? "Réservation en cours…" : "Confirmer la réservation" }}
      </button>
    </section>
  </main>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { getAvailability } from "../api/roomsApi";
import { createReservation } from "../api/reservationsApi";
import LoadingState from "../components/LoadingState.vue";
import ErrorState from "../components/ErrorState.vue";
import EmptyState from "../components/EmptyState.vue";

const route = useRoute();
const router = useRouter();
const roomId = route.params.id as string;

type Slot = { start: string; end: string; isAvailable: boolean };
type UiState = "idle" | "loading" | "error" | "empty" | "success";

const date = ref("");
const slots = ref<Slot[]>([]);
const selectedStart = ref("");
const selectedEnd = ref("");

const slotsState = ref<UiState>("idle");
const slotsError = ref("");

const fullName = ref("");
const email = ref("");

const fieldError = ref("");
const globalError = ref("");
const submitState = ref<UiState>("idle");

function validate() {
  fieldError.value = "";
  if (!fullName.value.trim()) return "Nom requis";
  if (!email.value.includes("@")) return "Email invalide";
  if (!date.value) return "Date requise";
  if (!selectedStart.value) return "Créneau requis";
  return "";
}

const canSubmit = computed(() => validate() === "" && slotsState.value === "success");

async function loadSlots() {
  selectedStart.value = "";
  selectedEnd.value = "";
  globalError.value = "";

  if (!date.value) return;

  slotsState.value = "loading";
  try {
    const res = await getAvailability(roomId, date.value);
    slots.value = res.data.slots;
    slotsState.value = slots.value.length ? "success" : "empty";
  } catch (e: any) {
    slotsState.value = "error";
    slotsError.value = e?.error?.message || "Impossible de charger les créneaux";
  }
}

function selectSlot(start: string, end: string) {
  selectedStart.value = start;
  selectedEnd.value = end;
}

async function submit() {
  globalError.value = "";
  fieldError.value = validate();
  if (fieldError.value) return;

  submitState.value = "loading";
  try {
    const payload = {
      roomId,
      date: date.value,
      start: selectedStart.value,
      end: selectedEnd.value,
      customer: { fullName: fullName.value, email: email.value }
    };

    const res = await createReservation(payload);
    submitState.value = "success";
    router.push(`/reservations/${res.data.reservationId}/success`);
  } catch (e: any) {
    submitState.value = "error";

    if (e?.error?.code === "SLOT_ALREADY_BOOKED") {
      globalError.value = "Ce créneau vient d’être réservé. Choisissez-en un autre.";
    } else if (e?.error?.code === "VALIDATION_ERROR") {
      globalError.value = "Certaines données sont invalides.";
    } else {
      globalError.value = e?.error?.message || "Erreur serveur";
    }
  }
}
</script>
