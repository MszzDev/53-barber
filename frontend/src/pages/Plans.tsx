import { useState, useEffect } from "react";
import { Star, CheckCircle2, Loader2, Minus, Plus, Crown } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "../services/api";
import { useAuthStore } from "../store/useAuthStore";
import { useNavigate } from "react-router-dom";

interface Service {
  id: number;
  name: string;
  price: number;
  duration: string;
}

export default function Plans() {
  const [services, setServices] = useState<Service[]>([]);
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const [dynamicDiscount, setDynamicDiscount] = useState(20);
  const [hasExistingPlan, setHasExistingPlan] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const user = useAuthStore((state: any) => state.user);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchPlanData() {
      try {
        const [servRes, discRes, subsRes] = await Promise.all([
          api.get("/services"),
          api.get("/settings/vip-discount"),
          api.get("/subscriptions"), // Busca todas, vamos filtrar no frontend para o cliente logado
        ]);

        const allServices = servRes.data;
        setServices(allServices);
        setDynamicDiscount(discRes.data.discount);

        const initial: Record<number, number> = {};
        allServices.forEach((s: Service) => {
          initial[s.id] = 0;
        });

        // Verifica se O CLIENTE LOGADO tem assinatura ativa
        const mySub = subsRes.data.find(
          (sub: any) => sub.client_email === user?.email,
        );

        if (mySub) {
          setHasExistingPlan(true);
          // A lógica abaixo lê o texto "2x Corte Clássico + 1x Barba Terapia" e preenche os botões
          const includedParts = mySub.services_included.split(" + ");
          includedParts.forEach((part: string) => {
            const [qtyStr, ...nameParts] = part.split("x ");
            const serviceName = nameParts.join("x ").trim();
            const serviceMatch = allServices.find(
              (s: Service) => s.name === serviceName,
            );
            if (serviceMatch) {
              initial[serviceMatch.id] = parseInt(qtyStr.trim());
            }
          });
        }
        setQuantities(initial);
      } catch (error) {
        toast.error("Erro ao carregar o Clube VIP.");
      } finally {
        setIsLoading(false);
      }
    }
    fetchPlanData();
  }, [user]);

  const updateQty = (id: number, delta: number) => {
    setQuantities((prev) => ({
      ...prev,
      [id]: Math.max(0, (prev[id] || 0) + delta),
    }));
  };

  const subtotal = services.reduce(
    (acc, curr) => acc + Number(curr.price) * (quantities[curr.id] || 0),
    0,
  );
  const discountAmount = subtotal * (dynamicDiscount / 100);
  const finalPrice = subtotal - discountAmount;
  const totalItems = Object.values(quantities).reduce((a, b) => a + b, 0);

  const handleSubscribe = async () => {
    if (totalItems === 0 || !user) return;
    setIsSubmitting(true);

    const included = services
      .filter((s) => quantities[s.id] > 0)
      .map((s) => `${quantities[s.id]}x ${s.name}`)
      .join(" + ");

    try {
      await api.post("/subscribe", {
        clientEmail: user.email,
        clientName: user.name || user.email.split("@")[0],
        servicesIncluded: included,
        totalPrice: finalPrice,
      });
      toast.success(
        hasExistingPlan
          ? "Seu pacote VIP foi atualizado!"
          : "Parabéns! Seu pacote VIP foi ativado.",
      );
      navigate("/perfil");
    } catch {
      toast.error("Erro na assinatura. Tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading)
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 className="animate-spin text-[#c5a059]" size={40} />
      </div>
    );

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-6 mt-4 md:mt-8 w-full overflow-x-hidden animate-in fade-in duration-500 pb-40 md:pb-8">
      <header className="text-center mb-8 md:mb-12">
        <div className="bg-[#c5a059]/10 w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center mx-auto mb-4 border border-[#c5a059]/30">
          <Star size={32} className="text-[#c5a059]" />
        </div>
        <h1 className="text-3xl md:text-4xl font-black text-white italic uppercase tracking-tighter">
          Clube <span className="text-[#c5a059]">53 VIP</span>
        </h1>
        <p className="text-gray-400 text-xs md:text-sm mt-2 max-w-md mx-auto">
          {hasExistingPlan
            ? "Edite os serviços da sua assinatura atual. O novo valor será atualizado."
            : `Monte sua assinatura mensal e ganhe ${dynamicDiscount}% de desconto fixo.`}
        </p>
      </header>

      <div className="grid lg:grid-cols-5 gap-6 md:gap-8 items-start">
        <div className="lg:col-span-3 space-y-3">
          <h2 className="text-[10px] md:text-xs font-black uppercase text-gray-500 tracking-widest mb-4 flex items-center gap-2">
            <CheckCircle2 size={14} /> 1. Escolha as Quantidades no Mês
          </h2>
          {services.map((s) => (
            <div
              key={s.id}
              className="flex flex-row items-center justify-between bg-[#120f0c] p-4 rounded-2xl border border-[#2a2218] transition-colors hover:border-[#c5a059]/50"
            >
              <div className="pr-4">
                <p className="font-bold text-white text-sm md:text-base line-clamp-1">
                  {s.name}
                </p>
                <p className="text-[#c5a059] text-xs md:text-sm font-bold mt-1">
                  R$ {Number(s.price).toFixed(2)}{" "}
                  <span className="text-gray-600 text-[9px] font-normal uppercase">
                    / un
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-2 bg-[#0a0a0a] p-1.5 rounded-xl border border-[#2a2218] shrink-0">
                <button
                  onClick={() => updateQty(s.id, -1)}
                  disabled={!quantities[s.id]}
                  className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#2a2218] rounded-lg transition-colors disabled:opacity-30"
                >
                  <Minus size={16} />
                </button>
                <span className="text-white font-black w-6 text-center text-sm">
                  {quantities[s.id] || 0}
                </span>
                <button
                  onClick={() => updateQty(s.id, 1)}
                  className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#2a2218] rounded-lg transition-colors"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-2">
          <div className="fixed bottom-16 left-0 w-full p-4 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a] to-[#0a0a0a]/90 md:static md:bg-none md:p-0 md:mt-8 z-40 border-t border-[#2a2218] md:border-none">
            <div className="w-full max-w-4xl mx-auto md:bg-gradient-to-br md:from-[#c5a059]/10 md:to-[#120f0c] md:p-6 md:rounded-3xl md:border md:border-[#c5a059]/30">
              <h3 className="hidden md:flex font-bold text-white mb-6 items-center gap-2">
                <Crown size={20} className="text-[#c5a059]" /> Resumo do Pacote
              </h3>
              <div className="space-y-2 mb-4 md:mb-6">
                <div className="flex justify-between text-gray-400 text-xs md:text-sm">
                  <span>Valor Original:</span>
                  <span className="line-through">R$ {subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[#10b981] text-xs md:text-sm font-bold">
                  <span>Desconto VIP ({dynamicDiscount}%):</span>
                  <span>- R$ {discountAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-white text-lg md:text-xl font-black border-t border-[#2a2218] md:border-[#c5a059]/20 pt-3 mt-3">
                  <span>Total Mensal:</span>
                  <span className="text-[#c5a059]">
                    R$ {finalPrice.toFixed(2)}
                  </span>
                </div>
              </div>
              <button
                onClick={handleSubscribe}
                disabled={isSubmitting || totalItems === 0}
                className="w-full bg-[#c5a059] text-black font-black py-3.5 md:py-4 rounded-xl hover:bg-[#b08d4b] transition-all flex justify-center shadow-lg disabled:opacity-30 disabled:shadow-none"
              >
                {isSubmitting ? (
                  <Loader2 className="animate-spin" size={24} />
                ) : totalItems === 0 ? (
                  "ADICIONE SERVIÇOS"
                ) : hasExistingPlan ? (
                  "ATUALIZAR PACOTE VIP"
                ) : (
                  "ASSINAR PACOTE VIP"
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
