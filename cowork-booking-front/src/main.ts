import { createApp } from "vue";
import { createPinia } from "pinia";
import { createRouter, createWebHistory } from "vue-router";
import App from "./App.vue";

import RoomsListView from "./views/RoomsListView.vue";
import RoomDetailView from "./views/RoomDetailView.vue";
import ReservationCreateView from "./views/ReservationCreateView.vue";
import ReservationSuccessView from "./views/ReservationSuccessView.vue";

const { worker } = await import("./mocks/browser");
await worker.start({ onUnhandledRequest: "bypass" });

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", component: RoomsListView },
    { path: "/rooms/:id", component: RoomDetailView },
    { path: "/rooms/:id/book", component: ReservationCreateView },
    { path: "/reservations/:id/success", component: ReservationSuccessView },
  ],
});

createApp(App).use(createPinia()).use(router).mount("#app");
