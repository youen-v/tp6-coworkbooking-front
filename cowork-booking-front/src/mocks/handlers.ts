import { http, HttpResponse } from "msw";

const rooms = [
  {
    id: "room_101",
    name: "Salle Atlas",
    capacity: 6,
    pricePerHour: 25,
    location: "Paris 11",
    thumbnailUrl:
      "https://www.centre-affaires-aix-en-provence.fr/wp-content/uploads/2022/11/Salle-de-reunion-sous-verriere-Aix-en-Provence-2.jpg",
    description: "Salle lumineuse avec écran.",
    equipments: ["TV", "Tableau blanc", "WiFi"],
    images: [
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSU6EohOEjrSB6yzxlK-SI5KYS0gFTq4ao1xw&s",
      "https://www.expansiontv.be/sites/default/files/styles/large/public/solutions/ecran-salle-de-reunion.jpg?itok=BMi1xc2C",
    ],
  },
  {
    id: "room_102",
    name: "Salle Orion",
    capacity: 10,
    pricePerHour: 45,
    location: "Paris 10",
    thumbnailUrl:
      "https://www.coworking-development.com/wp-content/uploads/sites/1597/2017/03/location-ecran-projection-boutique-coworking.jpg",
    description: "Grande salle pour réunions d’équipe.",
    equipments: ["Projecteur", "WiFi"],
    images: [
      "https://www.coworking-development.com/wp-content/uploads/sites/1597/2017/03/location-ecran-projection-boutique-coworking.jpg",
    ],
  },
];

export const handlers = [
  http.get("/api/v1/rooms", () => {
    return HttpResponse.json({ data: rooms });
  }),

  http.get("/api/v1/rooms/:id", ({ params }) => {
    const room = rooms.find((r) => r.id === params.id);
    if (!room) {
      return HttpResponse.json(
        { error: { code: "ROOM_NOT_FOUND", message: "Salle introuvable" } },
        { status: 404 },
      );
    }
    return HttpResponse.json({ data: room });
  }),
  http.get("/api/v1/rooms/:id/availability", ({ params, request }) => {
    const url = new URL(request.url);
    const date = url.searchParams.get("date");

    const room = rooms.find((r) => r.id === params.id);
    if (!room) {
      return HttpResponse.json(
        { error: { code: "ROOM_NOT_FOUND", message: "Salle introuvable" } },
        { status: 404 },
      );
    }

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return HttpResponse.json(
        { error: { code: "INVALID_DATE", message: "Date invalide" } },
        { status: 400 },
      );
    }

    // Simulation créneaux
    const slots = [
      { start: "09:00", end: "10:00", isAvailable: true },
      { start: "10:00", end: "11:00", isAvailable: false },
      { start: "11:00", end: "12:00", isAvailable: true },
    ];

    return HttpResponse.json({ data: { date, slots } });
  }),

  http.post("/api/v1/reservations", async ({ request }) => {
    const body = (await request.json()) as any;

    if (!body?.customer?.email?.includes("@")) {
      return HttpResponse.json(
        {
          error: {
            code: "VALIDATION_ERROR",
            message: "Données invalides",
            details: {
              fieldErrors: [
                { field: "customer.email", message: "Email invalide" },
              ],
            },
          },
        },
        { status: 400 },
      );
    }

    // Simuler conflit créneau déjà réservé
    if (body?.start === "10:00") {
      return HttpResponse.json(
        {
          error: {
            code: "SLOT_ALREADY_BOOKED",
            message: "Ce créneau n'est plus disponible",
          },
        },
        { status: 409 },
      );
    }

    return HttpResponse.json(
      {
        data: {
          reservationId: "res_9001",
          status: "CONFIRMED",
          roomId: body.roomId,
          date: body.date,
          start: body.start,
          end: body.end,
        },
      },
      { status: 201 },
    );
  }),
];
