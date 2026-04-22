// Aqui vamos armazenar os dados temporariamente enquanto o servidor estiver rodando.
// Quando você for usar um banco de dados real (PostgreSQL, MySQL), basta trocar as chamadas deste arquivo.

export const db = {
  users: [
    { id: "1", name: "Administrador", email: "adm@barber.com", role: "barber" },
    {
      id: "2",
      name: "Cliente Teste",
      email: "cliente@teste.com",
      role: "customer",
    },
  ],

  appointments: [
    {
      id: "1",
      clientId: "2",
      clientName: "Cliente Teste",
      service: "Corte Clássico",
      time: "14:00",
      date: "2026-04-17",
      price: 45,
      status: "confirmed",
    },
  ],

  // Lista de assinaturas com a tipagem correta para o TypeScript não reclamar
  subscriptions: [] as Array<{
    id: string;
    clientEmail: string;
    planName: string;
    status: string;
  }>,
};
