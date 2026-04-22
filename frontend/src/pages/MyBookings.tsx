import { useState, useEffect } from "react";
import { Loader2, Calendar, Scissors, Clock } from "lucide-react"; // <-- CLOCK ADICIONADO AQUI
import toast from "react-hot-toast";
import { api } from "../services/api";
import { useAuthStore } from "../store/useAuthStore";

export default function MyBookings() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const user = useAuthStore((state: any) => state.user);

  useEffect(() => {
    async function fetchMyBookings() {
      try {
        const response = await api.get(`/my-appointments?email=${user?.email}`);
        setAppointments(response.data);
      } catch (error) {
        toast.error("Erro ao carregar seu histórico.");
      } finally {
        setIsLoading(false);
      }
    }
    if (user?.email) fetchMyBookings();
  }, [user]);

  const StatusChip = ({ status }: { status: string }) => {
    switch (status) {
      case "concluido":
        return (
          <span className="bg-[#052e16] text-[#10b981] px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border border-[#10b981]/20">
            Concluído
          </span>
        );
      case "pendente":
        return (
          <span className="bg-[#1e1b4b] text-[#6366f1] px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border border-[#6366f1]/20">
            Agendado
          </span>
        );
      default:
        return (
          <span className="bg-[#450a0a] text-[#ef4444] px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border border-[#ef4444]/20">
            Cancelado
          </span>
        );
    }
  };

  if (isLoading)
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="animate-spin text-[#c5a059]" size={40} />
      </div>
    );

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6 mt-4 md:mt-8 w-full animate-in fade-in duration-500 pb-24">
      <header className="text-center mb-8 md:mb-10">
        <h1 className="text-2xl md:text-3xl text-white font-black mb-2 tracking-tighter flex justify-center items-center gap-2">
          <Calendar className="text-[#c5a059]" /> Meus Cortes
        </h1>
        <p className="text-gray-400 text-xs md:text-sm">
          Seu histórico na 53 Barbearia.
        </p>
      </header>

      {appointments.length === 0 ? (
        <div className="text-center bg-[#120f0c] p-10 rounded-3xl border border-[#2a2218]">
          <Scissors
            size={48}
            className="text-gray-600 mx-auto mb-4 opacity-50"
          />
          <p className="text-gray-400 font-bold">
            Você ainda não tem agendamentos.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {appointments.map((appt) => (
            <div
              key={appt.id}
              className="bg-[#120f0c] p-4 md:p-6 rounded-2xl border border-[#2a2218] flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all hover:border-[#c5a059]/50"
            >
              <div className="flex items-start gap-4">
                <div className="bg-[#c5a059]/10 border border-[#c5a059]/30 rounded-xl p-3 text-center min-w-[70px]">
                  <p className="text-[10px] font-bold text-[#c5a059] uppercase">
                    {new Date(appt.date)
                      .toLocaleDateString("pt-BR", { month: "short" })
                      .replace(".", "")}
                  </p>
                  <p className="text-xl font-black text-white">
                    {new Date(appt.date).getDate()}
                  </p>
                </div>
                <div>
                  <h3 className="font-bold text-white text-lg">
                    {appt.service}
                  </h3>
                  <p className="text-sm text-gray-500 mb-1">
                    Com {appt.barber_name || "Profissional"}
                  </p>
                  <p className="text-xs text-gray-400 font-mono flex items-center gap-1">
                    <Clock size={12} /> {appt.time}
                  </p>
                </div>
              </div>
              <div className="flex flex-row md:flex-col items-center md:items-end justify-between border-t border-[#2a2218] md:border-none pt-4 md:pt-0 mt-2 md:mt-0">
                <span className="text-[#c5a059] font-black text-lg md:mb-2">
                  R$ {Number(appt.price).toFixed(2)}
                </span>
                <StatusChip status={appt.status} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
