import { useState, useEffect } from "react";
import {
  Check,
  X,
  Loader2,
  Crown,
  Scissors,
  Users,
  Star,
  Box,
  CalendarOff,
  PlusCircle,
  ShoppingBag,
  Trash2,
  TrendingUp,
  Calendar,
  DollarSign,
  Edit2,
  Save,
  UserPlus,
  Tag,
  LayoutTemplate,
  RotateCcw,
} from "lucide-react";
import toast from "react-hot-toast";
import { api } from "../services/api";
import { useAuthStore } from "../store/useAuthStore";

const generateNextDays = (daysToGenerate: number) => {
  const days = [];
  for (let i = 0; i < daysToGenerate; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    days.push({
      fullDate: date.toISOString().split("T")[0],
      weekDay: date
        .toLocaleDateString("pt-BR", { weekday: "short" })
        .replace(".", ""),
      day: date.getDate(),
      month: date
        .toLocaleDateString("pt-BR", { month: "short" })
        .replace(".", ""),
    });
  }
  return days;
};

export default function Dashboard() {
  const user = useAuthStore((state: any) => state.user);
  const isAdmin =
    user?.role === "admin" ||
    String(user?.email).toLowerCase() === "adm@barber.com";

  const [activeTab, setActiveTab] = useState<
    | "dashboard"
    | "agendamentos"
    | "equipe"
    | "servicos"
    | "pdv"
    | "cupons"
    | "bloqueios"
    | "site"
  >("dashboard");
  const [statusFilter, setStatusFilter] = useState<
    "todos" | "pendente" | "concluido" | "cancelado"
  >("todos");

  const [appointments, setAppointments] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [barbers, setBarbers] = useState<any[]>([]);
  const [vips, setVips] = useState<any[]>([]);
  const [promotions, setPromotions] = useState<any[]>([]);
  const [blocks, setBlocks] = useState<any[]>([]);
  const [vipDiscount, setVipDiscount] = useState("20");

  const [siteSettings, setSiteSettings] = useState({
    barbershop_name: "",
    slogan: "",
    primary_color: "",
    background_url: "",
    location_text: "",
    footer_text: "",
  });

  const [isLoading, setIsLoading] = useState(true);

  const [modalParams, setModalParams] = useState({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: async () => {},
  });

  const [newProduct, setNewProduct] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
  });
  const [newBlock, setNewBlock] = useState({
    blocked_date: "",
    blocked_time: "",
    reason: "",
  });
  const [newService, setNewService] = useState({
    name: "",
    price: "",
    duration: "",
  });
  const [newBarber, setNewBarber] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [newPromo, setNewPromo] = useState({
    name: "",
    discount_percentage: "",
  });

  const [editingServiceId, setEditingServiceId] = useState<number | null>(null);
  const [editPrice, setEditPrice] = useState("");

  const nextDays = generateNextDays(30);

  async function fetchData() {
    try {
      const [
        apptRes,
        prodRes,
        servRes,
        barbRes,
        vipRes,
        promoRes,
        discRes,
        blocksRes,
        siteRes,
      ] = await Promise.all([
        api.get(
          `/appointments?role=${isAdmin ? "admin" : "barber"}&barber_id=${user?.id}`,
        ),
        api.get("/products"),
        api.get("/services"),
        api.get("/barbers"),
        isAdmin ? api.get("/subscriptions") : Promise.resolve({ data: [] }),
        isAdmin ? api.get("/promotions") : Promise.resolve({ data: [] }),
        isAdmin
          ? api.get("/settings/vip-discount")
          : Promise.resolve({ data: { discount: 20 } }),
        api.get("/schedule/blocks"),
        isAdmin ? api.get("/settings/site") : Promise.resolve({ data: {} }),
      ]);
      setAppointments(apptRes.data);
      setProducts(prodRes.data);
      setServices(servRes.data);
      setBarbers(barbRes.data);
      setVips(vipRes.data);
      setPromotions(promoRes.data);
      setVipDiscount(discRes.data.discount.toString());
      setBlocks(blocksRes.data);
      if (siteRes.data) setSiteSettings(siteRes.data);
    } catch (e) {
      toast.error("Erro ao carregar dados.");
    } finally {
      setIsLoading(false);
    }
  }
  useEffect(() => {
    fetchData();
  }, [user, isAdmin]);

  const concludedAppts = appointments.filter((a) => a.status === "concluido");
  const totalRevenue = concludedAppts.reduce(
    (sum, a) => sum + Number(a.price),
    0,
  );
  const ticketMedio =
    concludedAppts.length > 0 ? totalRevenue / concludedAppts.length : 0;

  const confirmAction = (
    title: string,
    message: string,
    action: () => Promise<void>,
  ) => {
    setModalParams({
      isOpen: true,
      title,
      message,
      onConfirm: async () => {
        await action();
        setModalParams((prev) => ({ ...prev, isOpen: false }));
      },
    });
  };

  const handleStatus = async (id: string, status: string) => {
    await api.patch(`/appointments/${id}/status`, { status });
    fetchData();
    toast.success("Status atualizado!");
  };
  const handleDeleteService = (id: number) => {
    confirmAction("Excluir Serviço", "Certeza?", async () => {
      await api.delete(`/services/${id}`);
      fetchData();
      toast.success("Excluído!");
    });
  };
  const handleDeleteProduct = (id: number) => {
    confirmAction("Excluir Produto", "Certeza?", async () => {
      await api.delete(`/products/${id}`);
      fetchData();
      toast.success("Excluído!");
    });
  };
  const handleDeleteBarber = (id: number) => {
    confirmAction("Demitir Profissional", "Certeza?", async () => {
      await api.delete(`/admin/barbers/${id}`);
      fetchData();
      toast.success("Removido!");
    });
  };
  const handleDeletePromo = (id: number) => {
    confirmAction("Excluir Cupom", "Certeza?", async () => {
      await api.delete(`/promotions/${id}`);
      fetchData();
      toast.success("Excluído!");
    });
  };
  const handleDeleteBlock = (id: number) => {
    confirmAction("Desbloquear", "Liberar agenda?", async () => {
      await api.delete(`/schedule/blocks/${id}`);
      fetchData();
      toast.success("Liberada!");
    });
  };

  const handleAddBlock = async (e: any) => {
    e.preventDefault();
    if (!newBlock.blocked_date) {
      toast.error("Escolha uma data");
      return;
    }
    await api.post("/schedule/blocks", { ...newBlock, barber_id: user?.id });
    setNewBlock({ blocked_date: "", blocked_time: "", reason: "" });
    toast.success("Horário bloqueado!");
    fetchData();
  };
  const handleAddProduct = async (e: any) => {
    e.preventDefault();
    await api.post("/products", {
      ...newProduct,
      price: parseFloat(newProduct.price),
      stock: parseInt(newProduct.stock),
    });
    setNewProduct({ name: "", description: "", price: "", stock: "" });
    fetchData();
    toast.success("Produto salvo!");
  };
  const handleSellProduct = async (id: number) => {
    await api.post(`/products/${id}/sell`, { quantity: 1 });
    fetchData();
    toast.success("Venda!");
  };
  const handleAddService = async (e: any) => {
    e.preventDefault();
    await api.post("/services", {
      ...newService,
      price: parseFloat(newService.price),
    });
    setNewService({ name: "", price: "", duration: "" });
    fetchData();
    toast.success("Serviço criado!");
  };
  const handleUpdatePrice = async (id: number) => {
    await api.patch(`/services/${id}`, { price: parseFloat(editPrice) });
    setEditingServiceId(null);
    fetchData();
    toast.success("Atualizado!");
  };
  const handleAddBarber = async (e: any) => {
    e.preventDefault();
    try {
      await api.post("/admin/barbers", newBarber);
      setNewBarber({ name: "", email: "", password: "" });
      fetchData();
      toast.success("Conta criada!");
    } catch (e: any) {
      toast.error("Erro ao criar conta");
    }
  };
  const handleAddPromo = async (e: any) => {
    e.preventDefault();
    await api.post("/promotions", {
      name: newPromo.name,
      discount_percentage: parseInt(newPromo.discount_percentage),
    });
    setNewPromo({ name: "", discount_percentage: "" });
    fetchData();
    toast.success("Cupom gerado!");
  };
  const handleUpdateVip = async () => {
    await api.post("/settings/vip-discount", { discount: vipDiscount });
    toast.success("VIP Atualizado!");
  };

  const handleUpdateSite = async (e: any) => {
    e.preventDefault();
    try {
      await api.post("/settings/site", siteSettings);
      toast.success("Site Atualizado com Sucesso!");
    } catch (err) {
      toast.error("Erro ao salvar as configurações.");
    }
  };

  const handleResetSite = () => {
    const defaultSettings = {
      barbershop_name: "53 BARBER",
      slogan:
        "Elevando sua confiança através do estilo clássico e atendimento premium.",
      primary_color: "#c5a059",
      background_url:
        "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80",
      location_text: "Rua da Tecnologia, 100 - Centro, São Paulo SP",
      footer_text:
        "© 2026 53 BARBEARIA PREMIUM - UNINTER SOFTWARE ENGINEERING PROJECT",
    };

    confirmAction(
      "Restaurar Padrão",
      "Tem certeza que deseja apagar todas as customizações e voltar para as cores e textos originais do sistema?",
      async () => {
        try {
          await api.post("/settings/site", defaultSettings);
          setSiteSettings(defaultSettings);
          toast.success("Configurações originais restauradas!");
        } catch (err) {
          toast.error("Erro ao restaurar o padrão.");
        }
      },
    );
  };

  const StatusChip = ({ status }: { status: string }) => {
    switch (status) {
      case "concluido":
        return (
          <span className="bg-[#052e16] text-[#10b981] px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border border-[#10b981]/20 whitespace-nowrap">
            Concluído
          </span>
        );
      case "pendente":
        return (
          <span className="bg-[#1e1b4b] text-[#6366f1] px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border border-[#6366f1]/20 whitespace-nowrap">
            Agendado
          </span>
        );
      default:
        return (
          <span className="bg-[#450a0a] text-[#ef4444] px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border border-[#ef4444]/20 whitespace-nowrap">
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
    <div className="px-4 py-6 md:px-8 max-w-7xl mx-auto space-y-6 md:space-y-8 animate-in fade-in duration-500 w-full overflow-x-hidden relative">
      <header className="mb-6 md:mb-8">
        <h1 className="text-2xl md:text-3xl font-black text-white italic tracking-tighter truncate">
          PAINEL {isAdmin ? "ADMINISTRATIVO" : "DO BARBEIRO"}
        </h1>
        <p className="text-xs md:text-sm text-gray-500">
          {siteSettings.barbershop_name || "53 Barbearia"} • Visão Geral do
          Sistema
        </p>
      </header>

      <div className="flex gap-2 md:gap-4 border-b border-[#2a2a2a] pb-4 overflow-x-auto scrollbar-hide w-full">
        {[
          "dashboard",
          "agendamentos",
          "equipe",
          "servicos",
          "pdv",
          "cupons",
          "bloqueios",
          "site",
        ].map((tab) => {
          if (!isAdmin && ["equipe", "cupons", "site"].includes(tab))
            return null;
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`font-bold text-xs md:text-sm uppercase px-3 py-2 rounded-lg transition-all whitespace-nowrap ${activeTab === tab ? "bg-[#c5a059]/10 text-[#c5a059] border border-[#c5a059]/50" : "text-gray-500 hover:text-white bg-[#120f0c] border border-transparent"}`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {activeTab === "dashboard" && (
        <div className="space-y-6 animate-in slide-in-from-left-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-[#120f0c] p-6 rounded-2xl border border-[#2a2218] flex flex-col justify-between">
              <div className="flex justify-between items-start mb-2">
                <TrendingUp size={18} className="text-[#c5a059]" />
              </div>
              <div>
                <h3 className="text-2xl font-black text-white mt-4">
                  R$ {totalRevenue.toFixed(2)}
                </h3>
                <p className="text-xs text-gray-500 uppercase font-medium">
                  Faturamento
                </p>
              </div>
            </div>
            <div className="bg-[#120f0c] p-6 rounded-2xl border border-[#2a2218] flex flex-col justify-between">
              <div className="flex justify-between items-start mb-2">
                <Calendar size={18} className="text-[#6366f1]" />
              </div>
              <div>
                <h3 className="text-2xl font-black text-white mt-4">
                  {appointments.length}
                </h3>
                <p className="text-xs text-gray-500 uppercase font-medium">
                  Agendamentos
                </p>
              </div>
            </div>
            {isAdmin && (
              <div className="bg-[#120f0c] p-6 rounded-2xl border border-[#2a2218] flex flex-col justify-between">
                <div className="flex justify-between items-start mb-2">
                  <Crown size={18} className="text-[#a855f7]" />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-white mt-4">
                    {vips.length}
                  </h3>
                  <p className="text-xs text-gray-500 uppercase font-medium">
                    VIPs Ativos
                  </p>
                </div>
              </div>
            )}
            <div className="bg-[#120f0c] p-6 rounded-2xl border border-[#2a2218] flex flex-col justify-between">
              <div className="flex justify-between items-start mb-2">
                <DollarSign size={18} className="text-[#10b981]" />
              </div>
              <div>
                <h3 className="text-2xl font-black text-white mt-4">
                  R$ {ticketMedio.toFixed(2)}
                </h3>
                <p className="text-xs text-gray-500 uppercase font-medium">
                  Ticket Médio
                </p>
              </div>
            </div>
          </div>

          <div className="bg-[#120f0c] p-4 md:p-6 rounded-2xl border border-[#2a2218]">
            <h3 className="text-lg font-bold text-white mb-4">
              Últimos Agendamentos
            </h3>
            <div className="space-y-4">
              {appointments.slice(0, 5).map((a) => (
                <div
                  key={a.id}
                  className="flex flex-col sm:flex-row sm:justify-between sm:items-center border-b border-[#2a2218] pb-4 gap-3 last:border-0 last:pb-0"
                >
                  <div className="flex gap-4 items-start sm:items-center">
                    <span className="text-[#c5a059] font-mono text-sm bg-[#c5a059]/10 px-2 py-1 rounded">
                      {a.time}
                    </span>
                    <div>
                      <p className="font-bold text-white text-sm md:text-base">
                        {a.clientName
                          ? a.clientName.split("@")[0]
                          : "Cliente Antigo"}
                      </p>
                      <p className="text-[10px] md:text-xs text-gray-500 line-clamp-1">
                        {a.service}{" "}
                        {isAdmin && a.barber_name ? `• ${a.barber_name}` : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto">
                    <span className="font-bold text-[#c5a059] text-sm">
                      R$ {Number(a.price).toFixed(2)}
                    </span>
                    <StatusChip status={a.status} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === "agendamentos" && (
        <div className="bg-[#120f0c] rounded-2xl border border-[#2a2218] overflow-hidden animate-in slide-in-from-left-4 w-full">
          <div className="p-4 md:p-6 border-b border-[#2a2218] flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <h3 className="text-lg font-bold text-white">
              Todos os Agendamentos
            </h3>
            <div className="flex bg-[#0a0a0a] p-1 rounded-lg border border-[#2a2218] overflow-x-auto w-full md:w-auto scrollbar-hide">
              {["todos", "pendente", "concluido", "cancelado"].map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status as any)}
                  className={`px-4 py-2 text-xs font-bold uppercase rounded-md transition-all whitespace-nowrap ${statusFilter === status ? "bg-[#2a2218] text-white" : "text-gray-500 hover:text-gray-300"}`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
          <div className="overflow-x-auto w-full max-w-[calc(100vw-2rem)] md:max-w-none">
            <table className="w-full text-left text-sm text-gray-400 min-w-[700px]">
              <thead className="text-xs uppercase text-gray-500 bg-[#0f0c0a] border-b border-[#2a2218]">
                <tr>
                  <th className="py-4 px-6 font-medium">Cliente</th>
                  <th className="py-4 px-6 font-medium">Serviço</th>
                  {isAdmin && (
                    <th className="py-4 px-6 font-medium">Barbeiro</th>
                  )}
                  <th className="py-4 px-6 font-medium">Horário / Data</th>
                  <th className="py-4 px-6 font-medium">Valor</th>
                  <th className="py-4 px-6 font-medium">Status / Ação</th>
                </tr>
              </thead>
              <tbody>
                {appointments
                  .filter((a) =>
                    statusFilter === "todos" ? true : a.status === statusFilter,
                  )
                  .map((a) => (
                    <tr
                      key={a.id}
                      className="border-b border-[#2a2218]/50 hover:bg-white/5 transition-colors"
                    >
                      <td className="py-4 px-6 font-bold text-white whitespace-nowrap">
                        {a.clientName
                          ? a.clientName.split("@")[0]
                          : "Cliente Antigo"}
                      </td>
                      <td
                        className="py-4 px-6 truncate max-w-[200px]"
                        title={a.service}
                      >
                        {a.service}
                      </td>
                      {isAdmin && (
                        <td className="py-4 px-6 whitespace-nowrap">
                          {a.barber_name || "-"}
                        </td>
                      )}
                      <td className="py-4 px-6 font-mono text-xs whitespace-nowrap">
                        {new Date(a.date).toLocaleDateString()} <br />
                        <span className="text-white font-bold">{a.time}</span>
                      </td>
                      <td className="py-4 px-6 font-bold text-[#c5a059] whitespace-nowrap">
                        R$ {Number(a.price).toFixed(2)}
                      </td>
                      <td className="py-4 px-6 flex items-center gap-2">
                        <StatusChip status={a.status} />
                        {a.status === "pendente" && (
                          <div className="flex gap-2 ml-2">
                            <button
                              onClick={() => handleStatus(a.id, "concluido")}
                              className="p-1.5 bg-[#052e16] text-[#10b981] rounded border border-[#10b981]/30 hover:bg-[#10b981] hover:text-black transition-colors"
                            >
                              <Check size={14} />
                            </button>
                            <button
                              onClick={() => handleStatus(a.id, "cancelado")}
                              className="p-1.5 bg-[#450a0a] text-[#ef4444] rounded border border-[#ef4444]/30 hover:bg-[#ef4444] hover:text-white transition-colors"
                            >
                              <X size={14} />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "equipe" && isAdmin && (
        <div className="space-y-6 animate-in slide-in-from-left-4">
          <div className="space-y-4">
            {barbers.map((b) => {
              const myAppts = appointments.filter(
                (a) => a.barber_name === b.name && a.status === "concluido",
              );
              const myRevenue = myAppts.reduce(
                (sum, a) => sum + Number(a.price),
                0,
              );
              return (
                <div
                  key={b.id}
                  className="bg-[#120f0c] p-4 md:p-6 rounded-2xl border border-[#2a2218] flex flex-col md:flex-row justify-between md:items-center gap-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 md:w-14 md:h-14 bg-gradient-to-br from-[#c5a059] to-[#8c6d31] rounded-full flex items-center justify-center text-black font-black text-lg md:text-xl shadow-lg shrink-0">
                      {b.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-bold text-white text-base md:text-lg">
                          {b.name}
                        </h4>
                        <span className="bg-[#052e16] text-[#10b981] text-[9px] px-2 py-0.5 rounded-sm font-bold uppercase">
                          Ativo
                        </span>
                      </div>
                      <p className="text-[10px] md:text-xs text-gray-500">
                        {b.role === "admin" ? "Master / Admin" : "Barber"}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 md:flex items-center gap-2 md:gap-8 w-full md:w-auto bg-[#0a0a0a] md:bg-transparent p-3 md:p-0 rounded-xl">
                    <div className="text-center">
                      <p className="text-base md:text-xl font-black text-[#c5a059]">
                        {myAppts.length}
                      </p>
                      <p className="text-[8px] md:text-[10px] text-gray-500 uppercase">
                        Cortes
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-base md:text-xl font-black text-white">
                        R${(myRevenue / 1000).toFixed(1)}k
                      </p>
                      <p className="text-[8px] md:text-[10px] text-gray-500 uppercase">
                        Receita
                      </p>
                    </div>
                    <div className="text-center">
                      {b.role !== "admin" ? (
                        <button
                          onClick={() => handleDeleteBarber(b.id)}
                          className="w-8 h-8 md:w-10 md:h-10 mx-auto flex items-center justify-center rounded-xl bg-[#450a0a]/30 text-red-500 border border-red-900/30 hover:bg-red-500 hover:text-white transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      ) : (
                        <div className="h-8 md:h-10 flex items-center justify-center">
                          <Crown size={18} className="text-[#a855f7]" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <form
            onSubmit={handleAddBarber}
            className="bg-[#120f0c] p-4 md:p-6 rounded-2xl border border-[#2a2218] mt-8 max-w-xl"
          >
            <h3 className="font-bold text-white mb-4">Adicionar Barbeiro</h3>
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Nome"
                required
                value={newBarber.name}
                onChange={(e) =>
                  setNewBarber({ ...newBarber, name: e.target.value })
                }
                className="w-full bg-[#0a0a0a] border border-[#2a2218] p-3 rounded-xl text-sm text-white outline-none focus:border-[#c5a059]"
              />
              <input
                type="email"
                placeholder="E-mail"
                required
                value={newBarber.email}
                onChange={(e) =>
                  setNewBarber({ ...newBarber, email: e.target.value })
                }
                className="w-full bg-[#0a0a0a] border border-[#2a2218] p-3 rounded-xl text-sm text-white outline-none focus:border-[#c5a059]"
              />
              <input
                type="password"
                placeholder="Senha"
                required
                value={newBarber.password}
                onChange={(e) =>
                  setNewBarber({ ...newBarber, password: e.target.value })
                }
                className="w-full bg-[#0a0a0a] border border-[#2a2218] p-3 rounded-xl text-sm text-white outline-none focus:border-[#c5a059]"
              />
              <button
                type="submit"
                className="bg-[#c5a059] text-black font-black py-3 px-6 rounded-xl w-full"
              >
                CRIAR CONTA
              </button>
            </div>
          </form>
        </div>
      )}

      {activeTab === "servicos" && (
        <div className="grid md:grid-cols-2 gap-4 md:gap-6 animate-in slide-in-from-left-4">
          <div className="space-y-3">
            {services.map((s) => (
              <div
                key={s.id}
                className="bg-[#120f0c] p-4 md:p-5 rounded-2xl border border-[#2a2218] flex justify-between items-center"
              >
                <div>
                  <h4 className="font-bold text-white text-base md:text-lg truncate max-w-[150px]">
                    {s.name}
                  </h4>
                  <p className="text-[10px] md:text-xs text-gray-500">
                    {s.duration}
                  </p>
                </div>
                <div className="flex gap-2 md:gap-4 items-center">
                  {editingServiceId === s.id ? (
                    <>
                      <input
                        type="number"
                        value={editPrice}
                        onChange={(e) => setEditPrice(e.target.value)}
                        className="w-16 bg-[#0a0a0a] border border-[#c5a059] text-white p-1 rounded-lg outline-none text-center text-sm"
                      />
                      <button
                        onClick={() => handleUpdatePrice(s.id)}
                        className="p-2 text-green-500 bg-green-500/10 rounded-lg"
                      >
                        <Save size={16} />
                      </button>
                    </>
                  ) : (
                    <span className="font-black text-[#c5a059] text-sm md:text-xl">
                      R$ {Number(s.price).toFixed(2)}
                    </span>
                  )}
                  {isAdmin && editingServiceId !== s.id && (
                    <>
                      <button
                        onClick={() => {
                          setEditingServiceId(s.id);
                          setEditPrice(s.price.toString());
                        }}
                        className="p-2 text-gray-400 bg-[#0a0a0a] rounded-lg hover:text-white"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => handleDeleteService(s.id)}
                        className="p-2 text-red-500 bg-red-500/10 rounded-lg"
                      >
                        <Trash2 size={14} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
          {isAdmin && (
            <form
              onSubmit={handleAddService}
              className="bg-[#120f0c] p-4 md:p-6 rounded-2xl border border-[#2a2218] h-fit space-y-3"
            >
              <h3 className="font-bold text-white mb-4">Novo Serviço</h3>
              <input
                type="text"
                placeholder="Nome"
                required
                value={newService.name}
                onChange={(e) =>
                  setNewService({ ...newService, name: e.target.value })
                }
                className="w-full bg-[#0a0a0a] border border-[#2a2218] rounded-xl p-3 text-sm text-white outline-none focus:border-[#c5a059]"
              />
              <input
                type="number"
                placeholder="Preço (R$)"
                required
                value={newService.price}
                onChange={(e) =>
                  setNewService({ ...newService, price: e.target.value })
                }
                className="w-full bg-[#0a0a0a] border border-[#2a2218] rounded-xl p-3 text-sm text-white outline-none focus:border-[#c5a059]"
              />
              <input
                type="text"
                placeholder="Duração"
                required
                value={newService.duration}
                onChange={(e) =>
                  setNewService({ ...newService, duration: e.target.value })
                }
                className="w-full bg-[#0a0a0a] border border-[#2a2218] rounded-xl p-3 text-sm text-white outline-none focus:border-[#c5a059]"
              />
              <button
                type="submit"
                className="w-full bg-[#c5a059] text-black font-bold py-3 rounded-xl mt-2 hover:bg-[#b08d4b]"
              >
                ADICIONAR
              </button>
            </form>
          )}
        </div>
      )}

      {activeTab === "pdv" && (
        <div className="grid md:grid-cols-2 gap-4 md:gap-6 animate-in slide-in-from-left-4">
          <div className="space-y-3">
            {products.map((p) => (
              <div
                key={p.id}
                className="bg-[#120f0c] p-4 md:p-5 rounded-2xl border border-[#2a2218] flex justify-between items-center"
              >
                <div>
                  <p className="font-bold text-white text-sm md:text-base">
                    {p.name}
                  </p>
                  <p className="text-[10px] md:text-xs text-gray-500">
                    Estoque: {p.stock} un
                  </p>
                </div>
                <div className="flex gap-2 items-center">
                  <span className="text-[#c5a059] font-black text-sm md:text-base">
                    R$ {Number(p.price).toFixed(2)}
                  </span>
                  <button
                    onClick={() => handleSellProduct(p.id)}
                    disabled={p.stock <= 0}
                    className="p-2 bg-[#c5a059]/20 text-[#c5a059] rounded-lg hover:bg-[#c5a059] hover:text-black disabled:opacity-30"
                  >
                    <ShoppingBag size={16} />
                  </button>
                  {isAdmin && (
                    <button
                      onClick={() => handleDeleteProduct(p.id)}
                      className="p-2 text-red-500 bg-red-500/10 rounded-lg"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
          {isAdmin && (
            <form
              onSubmit={handleAddProduct}
              className="bg-[#120f0c] p-4 md:p-6 rounded-3xl border border-[#2a2218] space-y-3"
            >
              <h3 className="font-bold text-white">Cadastrar Produto</h3>
              <input
                type="text"
                placeholder="Nome"
                required
                value={newProduct.name}
                onChange={(e) =>
                  setNewProduct({ ...newProduct, name: e.target.value })
                }
                className="w-full bg-[#0a0a0a] border border-[#2a2218] p-3 rounded-xl text-sm text-white outline-none focus:border-[#c5a059]"
              />
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Preço"
                  required
                  value={newProduct.price}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, price: e.target.value })
                  }
                  className="w-1/2 bg-[#0a0a0a] border border-[#2a2218] p-3 rounded-xl text-sm text-white outline-none focus:border-[#c5a059]"
                />
                <input
                  type="number"
                  placeholder="Estoque"
                  required
                  value={newProduct.stock}
                  onChange={(e) =>
                    setNewProduct({ ...newProduct, stock: e.target.value })
                  }
                  className="w-1/2 bg-[#0a0a0a] border border-[#2a2218] p-3 rounded-xl text-sm text-white outline-none focus:border-[#c5a059]"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-[#c5a059] text-black font-black py-3 rounded-xl"
              >
                SALVAR
              </button>
            </form>
          )}
        </div>
      )}

      {activeTab === "cupons" && isAdmin && (
        <div className="grid md:grid-cols-2 gap-4 md:gap-6 animate-in slide-in-from-left-4">
          <div className="space-y-4 md:space-y-6">
            <div className="bg-gradient-to-br from-[#c5a059]/20 to-[#120f0c] p-4 md:p-6 rounded-3xl border border-[#c5a059]/30">
              <h3 className="text-lg md:text-xl font-black text-white mb-4">
                Clube VIP
              </h3>
              <div className="flex items-center gap-4">
                <input
                  type="number"
                  value={vipDiscount}
                  onChange={(e) => setVipDiscount(e.target.value)}
                  className="w-20 md:w-24 bg-[#0a0a0a] border border-[#c5a059] p-2 md:p-3 rounded-xl text-white text-center font-black text-lg md:text-xl outline-none"
                />
                <span className="text-[#c5a059] font-bold text-sm">
                  % OFF Base
                </span>
              </div>
              <button
                onClick={handleUpdateVip}
                className="w-full bg-[#c5a059] text-black font-black py-3 rounded-xl mt-4"
              >
                SALVAR
              </button>
            </div>

            <form
              onSubmit={handleAddPromo}
              className="bg-[#120f0c] p-4 md:p-6 rounded-3xl border border-[#2a2218] h-fit space-y-3"
            >
              <h3 className="font-bold text-white mb-2 flex items-center gap-2">
                <Tag size={16} className="text-[#c5a059]" /> Criar Promoção
              </h3>
              <input
                type="text"
                placeholder="Nome (Ex: NATAL20)"
                required
                value={newPromo.name}
                onChange={(e) =>
                  setNewPromo({ ...newPromo, name: e.target.value })
                }
                className="w-full bg-[#0a0a0a] border border-[#2a2218] p-3 rounded-xl text-sm text-white outline-none uppercase"
              />
              <input
                type="number"
                placeholder="Desconto (%)"
                required
                value={newPromo.discount_percentage}
                onChange={(e) =>
                  setNewPromo({
                    ...newPromo,
                    discount_percentage: e.target.value,
                  })
                }
                className="w-full bg-[#0a0a0a] border border-[#2a2218] p-3 rounded-xl text-sm text-white outline-none"
              />
              <button
                type="submit"
                className="w-full bg-white text-black font-black py-3 rounded-xl"
              >
                GERAR CUPOM
              </button>
            </form>
          </div>

          <div className="bg-[#120f0c] p-4 md:p-6 rounded-3xl border border-[#2a2218]">
            <h3 className="font-bold text-white mb-4">
              Membros Ativos ({vips.length})
            </h3>
            <div className="space-y-3">
              {vips.length === 0 ? (
                <p className="text-gray-500 text-sm">Nenhum membro ativo.</p>
              ) : (
                vips.map((v) => (
                  <div
                    key={v.id}
                    className="border-b border-[#2a2218] pb-3 last:border-0 last:pb-0"
                  >
                    <p className="text-white font-bold text-sm md:text-base">
                      {v.client_name}
                    </p>
                    <p className="text-[#c5a059] font-mono text-[10px] md:text-xs">
                      {v.services_included}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === "bloqueios" && (
        <div className="max-w-2xl bg-[#120f0c] p-4 md:p-6 rounded-3xl border border-[#2a2218] animate-in slide-in-from-left-4 w-full mx-auto">
          <h3 className="text-[10px] md:text-xs font-black uppercase text-[#c5a059] tracking-widest mb-4 flex items-center gap-2">
            <CalendarOff size={16} /> Bloquear Data
          </h3>

          <div className="grid grid-cols-5 sm:grid-cols-7 gap-2 mb-6 w-full">
            {nextDays.map((dateObj) => (
              <button
                key={dateObj.fullDate}
                type="button"
                onClick={() =>
                  setNewBlock({ ...newBlock, blocked_date: dateObj.fullDate })
                }
                className={`py-3 rounded-xl border flex flex-col items-center justify-center transition-all ${newBlock.blocked_date === dateObj.fullDate ? "border-red-500 bg-red-500/10 text-red-500 scale-105 shadow-lg shadow-red-500/20" : "border-[#2a2218] bg-[#0a0a0a] text-gray-500 hover:border-gray-400 hover:bg-[#1a1510]"}`}
              >
                <span className="text-[9px] uppercase font-bold">
                  {dateObj.weekDay}
                </span>
                <span className="text-xl md:text-2xl font-black my-1">
                  {dateObj.day}
                </span>
                <span className="text-[9px] uppercase">{dateObj.month}</span>
              </button>
            ))}
          </div>

          <form
            onSubmit={handleAddBlock}
            className="space-y-4 bg-[#0a0a0a] p-4 md:p-5 rounded-2xl border border-[#2a2218]"
          >
            <div>
              <label className="text-[10px] md:text-xs text-gray-500 font-bold uppercase ml-1">
                Horário (Vazio = Bloqueia o Dia Todo)
              </label>
              <input
                type="time"
                value={newBlock.blocked_time}
                onChange={(e) =>
                  setNewBlock({ ...newBlock, blocked_time: e.target.value })
                }
                className="w-full bg-[#120f0c] border border-[#2a2218] p-3 md:p-4 rounded-xl text-white outline-none focus:border-red-500 font-bold text-sm md:text-base mt-1"
              />
            </div>
            <div>
              <label className="text-[10px] md:text-xs text-gray-500 font-bold uppercase ml-1">
                Motivo (Opcional)
              </label>
              <input
                type="text"
                placeholder="Ex: Almoço, Folga, Médico"
                required
                value={newBlock.reason}
                onChange={(e) =>
                  setNewBlock({ ...newBlock, reason: e.target.value })
                }
                className="w-full bg-[#120f0c] border border-[#2a2218] p-3 md:p-4 rounded-xl text-white outline-none focus:border-red-500 text-sm md:text-base mt-1"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-red-500 text-white font-black py-3 md:py-4 rounded-xl hover:bg-red-600 transition-all mt-4 text-sm md:text-base flex items-center justify-center gap-2"
            >
              <CalendarOff size={18} /> CONFIRMAR BLOQUEIO
            </button>
          </form>

          <div className="mt-8">
            <h3 className="text-[10px] md:text-xs font-black uppercase text-[#c5a059] tracking-widest mb-4 flex items-center gap-2">
              <Check size={16} /> Meus Bloqueios Ativos
            </h3>
            <div className="space-y-3">
              {blocks.filter((b) => isAdmin || b.barber_id === user?.id)
                .length === 0 ? (
                <p className="text-gray-500 text-sm italic bg-[#0a0a0a] p-4 rounded-xl border border-[#2a2218]">
                  Sua agenda está totalmente livre.
                </p>
              ) : (
                blocks
                  .filter((b) => isAdmin || b.barber_id === user?.id)
                  .map((b) => (
                    <div
                      key={b.id}
                      className="bg-[#0a0a0a] p-4 rounded-xl border border-[#2a2218] flex justify-between items-center hover:border-gray-600 transition-colors"
                    >
                      <div>
                        <p className="font-bold text-white text-sm">
                          {b.blocked_date
                            .split("T")[0]
                            .split("-")
                            .reverse()
                            .join("/")}
                          <span className="text-red-500 ml-2">
                            {b.blocked_time
                              ? `às ${b.blocked_time.substring(0, 5)}`
                              : "O Dia Todo"}
                          </span>
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {b.reason || "Sem motivo registrado"}
                        </p>
                      </div>
                      <button
                        onClick={() => handleDeleteBlock(b.id)}
                        className="p-2.5 text-red-500 bg-red-500/10 rounded-xl hover:bg-red-500 hover:text-white transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === "site" && isAdmin && (
        <div className="max-w-3xl mx-auto bg-[#120f0c] p-6 md:p-8 rounded-3xl border border-[#2a2218] animate-in slide-in-from-left-4">
          <div className="flex justify-between items-center border-b border-[#2a2218] pb-4 mb-6">
            <h2 className="text-xl font-black text-white flex items-center gap-2">
              <LayoutTemplate className="text-[#c5a059]" /> Personalizar Meu
              Site
            </h2>
            <button
              onClick={handleResetSite}
              type="button"
              className="text-xs font-bold text-gray-500 hover:text-white flex items-center gap-1 transition-colors px-3 py-1.5 rounded-lg border border-gray-800 hover:bg-[#1a1510]"
            >
              <RotateCcw size={14} /> Restaurar Padrão
            </button>
          </div>

          <form onSubmit={handleUpdateSite} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">
                  Nome da Barbearia
                </label>
                <input
                  type="text"
                  value={siteSettings.barbershop_name}
                  onChange={(e) =>
                    setSiteSettings({
                      ...siteSettings,
                      barbershop_name: e.target.value,
                    })
                  }
                  className="w-full bg-[#0a0a0a] border border-[#2a2218] p-4 rounded-xl text-white outline-none focus:border-[#c5a059]"
                  placeholder="Ex: 53 BARBER"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">
                  Cor Principal (HEX)
                </label>
                <div className="flex gap-3">
                  <input
                    type="color"
                    value={siteSettings.primary_color}
                    onChange={(e) =>
                      setSiteSettings({
                        ...siteSettings,
                        primary_color: e.target.value,
                      })
                    }
                    className="w-14 h-14 rounded-xl cursor-pointer bg-transparent border-0 p-0"
                  />
                  <input
                    type="text"
                    value={siteSettings.primary_color}
                    onChange={(e) =>
                      setSiteSettings({
                        ...siteSettings,
                        primary_color: e.target.value,
                      })
                    }
                    className="w-full bg-[#0a0a0a] border border-[#2a2218] p-4 rounded-xl text-white outline-none focus:border-[#c5a059]"
                    placeholder="#c5a059"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">
                Slogan (Frase de Efeito)
              </label>
              <textarea
                value={siteSettings.slogan}
                onChange={(e) =>
                  setSiteSettings({ ...siteSettings, slogan: e.target.value })
                }
                className="w-full bg-[#0a0a0a] border border-[#2a2218] p-4 rounded-xl text-white outline-none focus:border-[#c5a059] h-24 resize-none"
                placeholder="Elevando sua confiança..."
              ></textarea>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">
                URL da Imagem de Fundo (Capa)
              </label>
              <input
                type="text"
                value={siteSettings.background_url}
                onChange={(e) =>
                  setSiteSettings({
                    ...siteSettings,
                    background_url: e.target.value,
                  })
                }
                className="w-full bg-[#0a0a0a] border border-[#2a2218] p-4 rounded-xl text-white outline-none focus:border-[#c5a059]"
                placeholder="https://link-da-imagem.com/foto.jpg"
              />
              <p className="text-[10px] text-gray-600 mt-1">
                Dica: Pegue links de imagens no site Unsplash ou cole o link do
                seu Instagram.
              </p>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">
                Endereço Físico
              </label>
              <input
                type="text"
                value={siteSettings.location_text}
                onChange={(e) =>
                  setSiteSettings({
                    ...siteSettings,
                    location_text: e.target.value,
                  })
                }
                className="w-full bg-[#0a0a0a] border border-[#2a2218] p-4 rounded-xl text-white outline-none focus:border-[#c5a059]"
                placeholder="Sua Rua, 100 - Bairro"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">
                Texto do Rodapé (Direitos Autorais)
              </label>
              <input
                type="text"
                value={siteSettings.footer_text}
                onChange={(e) =>
                  setSiteSettings({
                    ...siteSettings,
                    footer_text: e.target.value,
                  })
                }
                className="w-full bg-[#0a0a0a] border border-[#2a2218] p-4 rounded-xl text-gray-400 outline-none focus:border-[#c5a059] text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-[#c5a059] hover:bg-yellow-600 text-black font-black py-4 rounded-xl transition-all shadow-lg text-lg flex justify-center items-center gap-2"
            >
              <Save size={20} /> SALVAR ALTERAÇÕES DO SITE
            </button>
          </form>
        </div>
      )}

      {modalParams.isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 px-4 backdrop-blur-sm">
          <div className="bg-[#120f0c] border border-[#2a2218] p-6 rounded-3xl max-w-sm w-full shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="text-xl font-black text-white mb-2">
              {modalParams.title}
            </h3>
            <p className="text-sm text-gray-400 mb-6">{modalParams.message}</p>
            <div className="flex gap-3">
              <button
                onClick={() =>
                  setModalParams({ ...modalParams, isOpen: false })
                }
                className="flex-1 bg-[#0a0a0a] border border-[#2a2218] text-white py-3 rounded-xl font-bold hover:bg-[#1a1510] transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={modalParams.onConfirm}
                className="flex-1 bg-red-500 text-white py-3 rounded-xl font-bold hover:bg-red-600 transition-colors"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
