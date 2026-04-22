import { useState, useEffect } from "react";
import {
  UserCircle,
  Star,
  Scissors,
  Trophy,
  Loader2,
  Edit3,
  LogOut,
} from "lucide-react";
import { api } from "../services/api";
import { useAuthStore } from "../store/useAuthStore";

export default function Profile() {
  const user = useAuthStore((state: any) => state.user);
  const logout = useAuthStore((state: any) => state.logout);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const response = await api.get(`/my-appointments?email=${user?.email}`);
        setAppointments(response.data);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    }
    if (user?.email) fetchStats();
  }, [user]);

  // Lógica do Cartão Fidelidade
  const concludedAppts = appointments.filter(
    (a) => a.status === "concluido",
  ).length;
  const cutsNeededForReward = 10;
  const currentProgress = concludedAppts % cutsNeededForReward;
  const pointsArray = Array.from({ length: cutsNeededForReward });

  if (isLoading)
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="animate-spin text-[#c5a059]" size={40} />
      </div>
    );

  return (
    <div className="max-w-2xl mx-auto p-4 md:p-6 mt-4 md:mt-8 w-full animate-in fade-in duration-500 pb-24">
      <div className="bg-[#120f0c] p-6 rounded-3xl border border-[#2a2218] flex flex-col items-center text-center relative overflow-hidden mb-8">
        <div className="absolute top-0 w-full h-24 bg-gradient-to-b from-[#c5a059]/20 to-transparent"></div>

        <div className="w-24 h-24 bg-[#0a0a0a] rounded-full border-4 border-[#c5a059] flex items-center justify-center relative z-10 shadow-xl mb-4">
          <UserCircle size={48} className="text-gray-500" />
        </div>

        <h1 className="text-2xl font-black text-white relative z-10">
          {user?.name}
        </h1>
        <p className="text-gray-400 text-sm mb-6 relative z-10">
          {user?.email}
        </p>

        <button
          onClick={logout}
          className="flex items-center gap-2 text-red-500 text-sm font-bold bg-red-500/10 px-4 py-2 rounded-xl hover:bg-red-500 hover:text-white transition-colors relative z-10"
        >
          <LogOut size={16} /> Sair da Conta
        </button>
      </div>

      <div className="bg-gradient-to-br from-[#c5a059]/10 to-[#120f0c] p-6 rounded-3xl border border-[#c5a059]/30 mb-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-black text-white flex items-center gap-2 uppercase tracking-tighter italic">
            <Trophy className="text-[#c5a059]" size={20} /> Fidelidade 53
          </h2>
          <span className="text-xs text-gray-400 font-bold bg-[#0a0a0a] px-3 py-1 rounded-lg border border-[#2a2218]">
            {currentProgress}/{cutsNeededForReward} Concluídos
          </span>
        </div>

        <div className="grid grid-cols-5 gap-3">
          {pointsArray.map((_, index) => {
            const isFilled = index < currentProgress;
            const isRewardNode = index === cutsNeededForReward - 1;

            return (
              <div key={index} className="flex flex-col items-center gap-2">
                <div
                  className={`w-10 h-10 md:w-14 md:h-14 rounded-full flex items-center justify-center transition-all ${
                    isFilled
                      ? "bg-[#c5a059] text-black shadow-[0_0_15px_rgba(197,160,89,0.4)]"
                      : "bg-[#0a0a0a] border border-[#2a2218] text-gray-700"
                  }`}
                >
                  {isRewardNode ? (
                    <Star size={18} className={isFilled ? "fill-black" : ""} />
                  ) : (
                    <Scissors size={18} />
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <p className="text-center text-[10px] md:text-xs text-gray-500 mt-6 uppercase tracking-widest">
          Complete 10 cortes e ganhe um serviço gratuito.
        </p>
      </div>
    </div>
  );
}
