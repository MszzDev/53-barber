import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Scissors,
  Calendar,
  Crown,
  MapPin,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";
import { api } from "../services/api";

// Função matemática para calcular o brilho da cor (Luminância)
const getLuminance = (hexcolor: string) => {
  let hex = (hexcolor || "#c5a059").replace("#", "");
  if (hex.length === 3)
    hex = hex
      .split("")
      .map((x) => x + x)
      .join("");
  const r = parseInt(hex.substr(0, 2), 16) || 0;
  const g = parseInt(hex.substr(2, 2), 16) || 0;
  const b = parseInt(hex.substr(4, 2), 16) || 0;
  return (r * 299 + g * 587 + b * 114) / 1000;
};

export default function Home() {
  const navigate = useNavigate();
  const user = useAuthStore((state: any) => state.user);

  const [settings, setSettings] = useState<any>(null);

  useEffect(() => {
    api
      .get("/settings/site")
      .then((res) => setSettings(res.data))
      .catch((err) => console.error("Erro ao carregar configurações:", err));
  }, []);

  if (!settings) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <Loader2 className="animate-spin text-gray-500" size={40} />
      </div>
    );
  }

  // Lógica de Adaptação de Cores
  const primaryColor = settings.primary_color || "#c5a059";
  const luminance = getLuminance(primaryColor);

  // Se a cor for clara, texto preto. Se for escura, texto branco.
  const buttonTextColor = luminance >= 128 ? "#000000" : "#ffffff";

  // Se a cor for EXTREMAMENTE escura (ex: preto), precisamos de um contorno branco para não sumir no fundo
  const isVeryDark = luminance < 60;

  const nameParts = (settings.barbershop_name || "53 BARBER").split(" ");
  const firstWord = nameParts[0];
  const restName = nameParts.slice(1).join(" ");

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white selection:bg-white/20">
      <section className="relative h-[85vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src={
              settings.background_url ||
              "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80"
            }
            className="w-full h-full object-cover opacity-20 grayscale"
            alt="Barbearia Background"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#0a0a0a]"></div>
        </div>

        <div className="relative z-10 text-center px-4">
          <div className="flex justify-center mb-6 animate-bounce">
            <div
              className="p-4 rounded-2xl shadow-[0_0_30px_rgba(0,0,0,0.5)] border border-white/5"
              style={{ backgroundColor: primaryColor, color: buttonTextColor }}
            >
              <Scissors size={40} />
            </div>
          </div>

          <h1 className="text-6xl md:text-8xl font-black mb-4 tracking-tighter italic uppercase">
            {firstWord}{" "}
            <span
              style={{
                color: primaryColor,
                WebkitTextStroke: isVeryDark
                  ? "1px rgba(255,255,255,0.3)"
                  : "0px",
                textShadow: isVeryDark
                  ? "0px 0px 20px rgba(255,255,255,0.1)"
                  : "none",
              }}
            >
              {restName}
            </span>
          </h1>

          <p className="text-xl text-gray-400 mb-8 max-w-lg mx-auto font-medium">
            {settings.slogan ||
              "Elevando sua confiança através do estilo clássico e atendimento premium."}
          </p>

          <div className="flex flex-col md:flex-row gap-4 justify-center">
            <button
              onClick={() => navigate(user ? "/agendar" : "/login")}
              style={{ backgroundColor: primaryColor, color: buttonTextColor }}
              className={`hover:brightness-110 font-black py-5 px-10 rounded-xl flex items-center justify-center gap-2 transition-all transform hover:scale-105 shadow-xl ${isVeryDark ? "border border-white/20" : ""}`}
            >
              <Calendar size={20} /> {user ? "IR PARA AGENDA" : "QUERO AGENDAR"}
            </button>
            <button
              onClick={() => navigate("/planos")}
              className="bg-white/5 hover:bg-white/10 border border-white/10 py-5 px-10 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
            >
              CLUBE VIP <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </section>

      <section className="py-20 px-6 max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
        <div className="p-8 bg-[#120f0c] rounded-3xl border border-[#2a2218] transition-colors group relative overflow-hidden">
          <div
            className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity"
            style={{ backgroundColor: isVeryDark ? "#ffffff" : primaryColor }}
          ></div>
          <div
            className="flex justify-center mb-4 group-hover:scale-110 transition-transform"
            style={{
              color: primaryColor,
              filter: isVeryDark
                ? "drop-shadow(0px 0px 4px rgba(255,255,255,0.3))"
                : "none",
            }}
          >
            <MapPin size={32} />
          </div>
          <h3 className="text-xl font-bold mb-2 relative z-10">Localização</h3>
          <p className="text-gray-400 text-sm relative z-10">
            {settings.location_text || "Sua Rua, 100 - Cidade"}
          </p>
        </div>

        <div className="p-8 bg-[#120f0c] rounded-3xl border border-[#2a2218] transition-colors group relative overflow-hidden">
          <div
            className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity"
            style={{ backgroundColor: isVeryDark ? "#ffffff" : primaryColor }}
          ></div>
          <div
            className="flex justify-center mb-4 group-hover:scale-110 transition-transform"
            style={{
              color: primaryColor,
              filter: isVeryDark
                ? "drop-shadow(0px 0px 4px rgba(255,255,255,0.3))"
                : "none",
            }}
          >
            <Crown size={32} />
          </div>
          <h3 className="text-xl font-bold mb-2 relative z-10">Clube VIP</h3>
          <p className="text-gray-400 text-sm relative z-10">
            Cortes ilimitados e prioridade na agenda por um valor fixo mensal.
          </p>
        </div>

        <div className="p-8 bg-[#120f0c] rounded-3xl border border-[#2a2218] transition-colors group relative overflow-hidden">
          <div
            className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity"
            style={{ backgroundColor: isVeryDark ? "#ffffff" : primaryColor }}
          ></div>
          <div
            className="flex justify-center mb-4 group-hover:scale-110 transition-transform"
            style={{
              color: primaryColor,
              filter: isVeryDark
                ? "drop-shadow(0px 0px 4px rgba(255,255,255,0.3))"
                : "none",
            }}
          >
            <Scissors size={32} />
          </div>
          <h3 className="text-xl font-bold mb-2 relative z-10">Excelência</h3>
          <p className="text-gray-400 text-sm relative z-10">
            Especialistas em barboterapia e os melhores produtos do mercado.
          </p>
        </div>
      </section>

      <footer className="py-12 border-t border-[#2a2218] text-center text-gray-600 text-xs tracking-widest uppercase font-bold">
        <p>{settings.footer_text || "© Todos os direitos reservados."}</p>
      </footer>
    </div>
  );
}
