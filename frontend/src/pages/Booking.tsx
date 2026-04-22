import { useState, useEffect, useMemo } from "react";
import {
  Clock,
  CheckCircle2,
  Loader2,
  CreditCard,
  QrCode,
  Wallet,
  ChevronLeft,
  User as UserIcon,
  Calendar as CalendarIcon,
  Crown,
} from "lucide-react";
import toast from "react-hot-toast";
import { api } from "../services/api";
import { useAuthStore } from "../store/useAuthStore";
import { PixModal } from "../components/PixModal"; // Garanta que criou este arquivo

interface Service {
  id: number;
  name: string;
  price: number;
  duration: string;
}
interface Barber {
  id: number;
  name: string;
  email: string;
}

const BASE_TIMES = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
  "17:30",
  "18:00",
  "18:30",
  "19:00",
];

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

export default function Booking() {
  const user = useAuthStore((state: any) => state.user);

  // Estados de Dados
  const [services, setServices] = useState<Service[]>([]);
  const [barbers, setBarbers] = useState<Barber[]>([]);
  const [isVip, setIsVip] = useState(false);

  // Estados de Seleção
  const [selectedBarber, setSelectedBarber] = useState<number | null>(null);
  const [selectedServices, setSelectedServices] = useState<number[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [availableTimes, setAvailableTimes] = useState<string[]>([]);

  // Estados de Fluxo e Pagamento
  const [step, setStep] = useState<"booking" | "checkout">("booking");
  const [paymentMethod, setPaymentMethod] = useState<
    "pix" | "cartao" | "local" | null
  >(null);
  const [isLoading, setIsLoading] = useState(false);

  // Estados do Mercado Pago (Pix)
  const [pixData, setPixData] = useState<{
    qr_code: string;
    qr_code_base64: string;
  } | null>(null);
  const [showPixModal, setShowPixModal] = useState(false);

  // Lógica de dias: 14 para VIP, 7 para Normal
  const nextDays = useMemo(() => generateNextDays(isVip ? 14 : 7), [isVip]);

  useEffect(() => {
    async function fetchData() {
      try {
        const [servRes, barbRes, vipRes] = await Promise.all([
          api.get("/services"),
          api.get("/barbers"),
          api.get("/subscriptions"),
        ]);
        setServices(servRes.data);
        setBarbers(barbRes.data);

        if (user?.email) {
          const isUserVip = vipRes.data.some(
            (v: any) => v.client_name === user.email,
          );
          setIsVip(isUserVip);
        }

        if (barbRes.data.length === 1) setSelectedBarber(barbRes.data[0].id);
      } catch (error) {
        toast.error("Erro ao conectar com o servidor.");
      }
    }
    fetchData();
  }, [user]);

  useEffect(() => {
    async function checkAvailability() {
      if (!selectedBarber || !selectedDate) {
        setAvailableTimes([]);
        return;
      }
      try {
        const [blocksRes, apptsRes] = await Promise.all([
          api.get(
            `/schedule/blocks?barber_id=${selectedBarber}&date=${selectedDate}`,
          ),
          api.get("/appointments"),
        ]);

        const blockedData = blocksRes.data;
        const allAppts = apptsRes.data;

        if (blockedData.some((b: any) => !b.blocked_time)) {
          setAvailableTimes([]);
          return;
        }

        const blockedTimes = blockedData.map((b: any) =>
          b.blocked_time.substring(0, 5),
        );
        const takenTimes = allAppts
          .filter(
            (a: any) =>
              a.barber_id === selectedBarber &&
              a.date.split("T")[0] === selectedDate &&
              a.status !== "cancelado",
          )
          .map((a: any) => a.time);

        const allOccupied = [...blockedTimes, ...takenTimes];
        const freeTimes = BASE_TIMES.filter((t) => !allOccupied.includes(t));

        setAvailableTimes(freeTimes);
        setSelectedTime(null);
      } catch (error) {
        toast.error("Erro ao verificar horários.");
      }
    }
    checkAvailability();
  }, [selectedBarber, selectedDate]);

  const toggleService = (id: number) =>
    setSelectedServices((prev) =>
      prev.includes(id)
        ? prev.filter((serviceId) => serviceId !== id)
        : [...prev, id],
    );

  const selectedServicesDetails = services.filter((s) =>
    selectedServices.includes(s.id),
  );
  const totalPrice = selectedServicesDetails.reduce(
    (acc, curr) => acc + Number(curr.price),
    0,
  );
  const serviceNames = selectedServicesDetails.map((s) => s.name).join(" + ");
  const chosenBarberName =
    barbers.find((b) => b.id === selectedBarber)?.name || "Profissional";

  // Função para limpar tudo após sucesso
  const resetFields = () => {
    setSelectedServices([]);
    setSelectedTime(null);
    setSelectedDate("");
    setPaymentMethod(null);
    setStep("booking");
    setShowPixModal(false);
    setPixData(null);
  };

  // Finalização Real do Agendamento no Banco
  const finishAppointment = async () => {
    setIsLoading(true);
    try {
      await api.post("/appointments", {
        clientName: user.email,
        service: `${serviceNames} (${paymentMethod?.toUpperCase()})`,
        price: totalPrice,
        time: selectedTime,
        date: selectedDate,
        barber_id: selectedBarber,
      });

      toast.success("Agendamento confirmado com sucesso!");
      resetFields();
    } catch (e) {
      toast.error("Erro ao salvar agendamento.");
    } finally {
      setIsLoading(false);
    }
  };

  // Handler Principal do Botão de Finalizar
  const handleBooking = async () => {
    if (
      selectedServices.length === 0 ||
      !selectedTime ||
      !user ||
      !paymentMethod ||
      !selectedBarber ||
      !selectedDate
    )
      return;
    setIsLoading(true);

    try {
      if (paymentMethod === "pix") {
        const pixResponse = await api.post("/payments/pix", {
          transaction_amount: totalPrice,
          description: `53 Barber - ${serviceNames}`,
          email: user.email,
        });

        setPixData({
          qr_code: pixResponse.data.qr_code,
          qr_code_base64: pixResponse.data.qr_code_base64,
        });
        setShowPixModal(true);
        setIsLoading(false);
        return;
      }

      // Se for Cartão ou Local, finaliza direto
      await finishAppointment();
    } catch (error: any) {
      toast.error("Erro ao processar pagamento/agendamento.");
      setIsLoading(false);
    }
  };

  if (step === "checkout") {
    return (
      <div className="max-w-xl mx-auto p-4 md:p-6 mt-4 md:mt-8 bg-[#120f0c] rounded-3xl border border-[#2a2218] animate-in slide-in-from-right duration-300 w-full">
        <button
          onClick={() => setStep("booking")}
          className="text-gray-400 hover:text-white flex items-center gap-2 mb-6 transition-colors"
        >
          <ChevronLeft size={20} /> Voltar
        </button>
        <h1 className="text-xl md:text-2xl font-bold text-white mb-6 border-b border-[#2a2218] pb-4">
          Resumo da Confirmação
        </h1>

        <div className="bg-[#0a0a0a] p-4 md:p-5 rounded-2xl border border-[#2a2218] mb-8 space-y-3">
          <div className="flex justify-between text-sm text-gray-400">
            <span>Cliente</span>
            <span className="text-white font-medium">
              {user?.email.split("@")[0]}{" "}
              {isVip && (
                <Crown size={14} className="inline text-[#c5a059] ml-1 mb-1" />
              )}
            </span>
          </div>
          <div className="flex justify-between text-sm text-gray-400">
            <span>Profissional</span>
            <span className="text-white font-medium">{chosenBarberName}</span>
          </div>
          <div className="flex justify-between text-sm text-gray-400">
            <span>Data e Hora</span>
            <span className="text-[#c5a059] font-bold">
              {selectedDate.split("-").reverse().join("/")} às {selectedTime}
            </span>
          </div>
          <div className="flex justify-between text-sm text-gray-400 border-t border-[#2a2218] pt-3">
            <span>Serviços</span>
            <span className="text-white text-right max-w-[200px] line-clamp-2">
              {serviceNames}
            </span>
          </div>
          <div className="flex justify-between text-lg font-black text-white border-t border-[#2a2218] pt-3">
            <span>Total</span>
            <span className="text-[#10b981]">R$ {totalPrice.toFixed(2)}</span>
          </div>
        </div>

        <h2 className="text-lg font-semibold mb-4 text-white">
          Forma de Pagamento
        </h2>
        <div className="grid gap-3 mb-8">
          <button
            onClick={() => setPaymentMethod("pix")}
            className={`flex items-center gap-4 p-4 rounded-xl border transition-all text-left ${paymentMethod === "pix" ? "border-[#10b981] bg-[#052e16] text-[#10b981]" : "border-[#2a2218] bg-[#0a0a0a] text-gray-400"}`}
          >
            <QrCode size={24} className="shrink-0" />{" "}
            <span className="font-bold">Pix (Aprovação na hora)</span>
          </button>
          <button
            onClick={() => setPaymentMethod("cartao")}
            className={`flex items-center gap-4 p-4 rounded-xl border transition-all text-left ${paymentMethod === "cartao" ? "border-[#6366f1] bg-[#1e1b4b] text-[#6366f1]" : "border-[#2a2218] bg-[#0a0a0a] text-gray-400"}`}
          >
            <CreditCard size={24} className="shrink-0" />{" "}
            <span className="font-bold">Cartão de Crédito</span>
          </button>
          <button
            onClick={() => setPaymentMethod("local")}
            className={`flex items-center gap-4 p-4 rounded-xl border transition-all text-left ${paymentMethod === "local" ? "border-[#c5a059] bg-[#c5a059]/10 text-[#c5a059]" : "border-[#2a2218] bg-[#0a0a0a] text-gray-400"}`}
          >
            <Wallet size={24} className="shrink-0" />{" "}
            <span className="font-bold">Pagar na Barbearia</span>
          </button>
        </div>

        <button
          onClick={handleBooking}
          disabled={!paymentMethod || isLoading}
          className="w-full bg-[#c5a059] hover:bg-[#b08d4b] text-black font-black py-4 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50"
        >
          {isLoading ? (
            <Loader2 className="animate-spin" size={20} />
          ) : (
            <CheckCircle2 size={20} />
          )}{" "}
          FINALIZAR AGENDAMENTO
        </button>

        {showPixModal && pixData && (
          <PixModal
            qrCodeBase64={pixData.qr_code_base64}
            copyPaste={pixData.qr_code}
            onClose={() => setShowPixModal(false)}
            onSuccess={finishAppointment}
          />
        )}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6 md:mt-4 w-full overflow-x-hidden animate-in fade-in duration-500 pb-32 md:pb-6">
      <div className="text-center mb-8 md:mb-10">
        <h1 className="text-2xl md:text-3xl text-white font-black mb-2 tracking-tighter uppercase italic">
          Agendar Horário
        </h1>
        <p className="text-gray-400 text-xs md:text-sm">
          Rápido, fácil e sem filas.
        </p>
        {isVip && (
          <div className="mt-3 inline-flex items-center gap-2 bg-[#c5a059]/10 text-[#c5a059] px-3 py-1 rounded-full text-xs font-bold border border-[#c5a059]/30">
            <Crown size={14} /> MEMBRO VIP: Agenda de 14 dias liberada
          </div>
        )}
      </div>

      <div className="flex flex-col md:grid md:grid-cols-2 gap-8 md:gap-12 items-start">
        <div className="space-y-8 min-w-0 w-full">
          {barbers.length > 1 && (
            <div>
              <h2 className="text-[10px] md:text-xs font-black uppercase text-gray-500 tracking-widest mb-3 flex items-center gap-2">
                <UserIcon size={14} /> Profissional
              </h2>
              <div className="grid grid-cols-3 gap-2 md:gap-3">
                {barbers.map((b) => (
                  <button
                    key={b.id}
                    onClick={() => setSelectedBarber(b.id)}
                    className={`p-2 md:p-3 rounded-2xl border text-center transition-all flex flex-col items-center gap-2 ${selectedBarber === b.id ? "border-[#c5a059] bg-[#c5a059]/10 text-white shadow-[0_0_15px_rgba(197,160,89,0.1)]" : "border-[#2a2218] hover:border-gray-600 bg-[#0a0a0a] text-gray-400"}`}
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-sm shrink-0 ${selectedBarber === b.id ? "bg-[#c5a059] text-black" : "bg-[#2a2218] text-gray-500"}`}
                    >
                      {b.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="font-bold text-[10px] md:text-xs truncate w-full px-1">
                      {b.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <div className="flex justify-between items-end mb-3">
              <h2 className="text-[10px] md:text-xs font-black uppercase text-gray-500 tracking-widest flex items-center gap-2">
                <CheckCircle2 size={14} /> Serviços
              </h2>
            </div>
            <div className="flex flex-col gap-2 md:gap-3">
              {services.map((s) => (
                <button
                  key={s.id}
                  onClick={() => toggleService(s.id)}
                  className={`flex justify-between items-center p-3 md:p-4 rounded-2xl border transition-all w-full text-left ${selectedServices.includes(s.id) ? "border-[#c5a059] bg-[#c5a059]/10" : "border-[#2a2218] hover:border-gray-600 bg-[#0a0a0a]"}`}
                >
                  <div className="flex items-center gap-3 overflow-hidden pr-2">
                    <div
                      className={`w-4 h-4 rounded-sm border flex items-center justify-center shrink-0 ${selectedServices.includes(s.id) ? "bg-[#c5a059] border-[#c5a059]" : "border-gray-600"}`}
                    >
                      {selectedServices.includes(s.id) && (
                        <CheckCircle2 size={12} className="text-black" />
                      )}
                    </div>
                    <div className="overflow-hidden">
                      <p className="font-bold text-white text-xs md:text-sm line-clamp-2 leading-tight">
                        {s.name}
                      </p>
                      <p className="text-[9px] md:text-[10px] text-gray-500 mt-0.5">
                        {s.duration}
                      </p>
                    </div>
                  </div>
                  <span className="text-[#c5a059] font-bold text-xs md:text-sm shrink-0">
                    R$ {Number(s.price).toFixed(2)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-8 min-w-0 w-full">
          <div>
            <h2 className="text-[10px] md:text-xs font-black uppercase text-[#c5a059] tracking-widest mb-3 flex items-center gap-2">
              <CalendarIcon size={14} /> Escolha o Dia
            </h2>
            <div className="w-full max-w-[calc(100vw-2rem)] md:max-w-none overflow-x-auto scrollbar-hide pb-2">
              <div className="flex gap-2 w-max">
                {nextDays.map((dateObj) => (
                  <button
                    key={dateObj.fullDate}
                    onClick={() => setSelectedDate(dateObj.fullDate)}
                    disabled={!selectedBarber}
                    className={`flex-shrink-0 w-[64px] md:w-[72px] py-2 md:py-3 rounded-2xl border flex flex-col items-center justify-center transition-all ${
                      selectedDate === dateObj.fullDate
                        ? "border-[#c5a059] bg-[#c5a059]/10 text-[#c5a059] shadow-[0_0_15px_rgba(197,160,89,0.1)]"
                        : "border-[#2a2218] bg-[#0a0a0a] text-gray-500 hover:border-gray-500"
                    } ${!selectedBarber ? "opacity-30 cursor-not-allowed" : ""}`}
                  >
                    <span className="text-[8px] md:text-[9px] uppercase font-bold">
                      {dateObj.weekDay}
                    </span>
                    <span className="text-xl md:text-2xl font-black my-0.5">
                      {dateObj.day}
                    </span>
                    <span className="text-[8px] md:text-[9px] uppercase">
                      {dateObj.month}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-[10px] md:text-xs font-black uppercase text-[#c5a059] tracking-widest mb-3 flex items-center gap-2">
              <Clock size={14} /> Escolha o Horário
            </h2>
            {selectedDate ? (
              <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
                {BASE_TIMES.map((time) => {
                  const isAvailable = availableTimes.includes(time);
                  return (
                    <button
                      key={time}
                      onClick={() => isAvailable && setSelectedTime(time)}
                      disabled={!isAvailable}
                      className={`py-2.5 md:py-3 rounded-xl border text-center transition-all text-xs md:text-sm ${
                        selectedTime === time
                          ? "border-[#c5a059] bg-[#c5a059]/10 text-[#c5a059] font-bold shadow-[0_0_15px_rgba(197,160,89,0.1)]"
                          : isAvailable
                            ? "border-[#2a2218] bg-[#0a0a0a] text-gray-300 hover:border-gray-500"
                            : "border-[#1a1510] bg-[#0a0a0a]/30 text-gray-700 cursor-not-allowed opacity-50"
                      }`}
                    >
                      {time}
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-gray-600 text-xs italic bg-[#0a0a0a] p-4 rounded-xl border border-[#2a2218]">
                Selecione uma data para carregar a grade.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="fixed bottom-16 left-0 w-full p-4 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a] to-transparent md:static md:bg-none md:p-0 md:mt-8 z-40">
        <button
          onClick={() => setStep("checkout")}
          disabled={
            selectedServices.length === 0 ||
            !selectedTime ||
            !selectedBarber ||
            !selectedDate
          }
          className="w-full max-w-4xl mx-auto bg-[#c5a059] hover:bg-[#b08d4b] text-black font-black py-4 rounded-xl flex items-center justify-center transition-all disabled:opacity-30 shadow-[0_0_20px_rgba(0,0,0,0.8)] md:shadow-none"
        >
          CONTINUAR (R$ {totalPrice.toFixed(2)})
        </button>
      </div>
    </div>
  );
}
