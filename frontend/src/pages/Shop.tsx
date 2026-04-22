import { useState, useEffect } from "react";
import {
  ShoppingBag,
  Loader2,
  CheckCircle2,
  CreditCard,
  QrCode,
  Wallet,
  ChevronLeft,
} from "lucide-react";
import toast from "react-hot-toast";
import { api } from "../services/api";
import { useAuthStore } from "../store/useAuthStore";

export default function Shop() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState<"shop" | "checkout">("shop");
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<
    "pix" | "cartao" | "local" | null
  >(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const user = useAuthStore((state: any) => state.user);

  useEffect(() => {
    api
      .get("/products")
      .then((res) => setProducts(res.data))
      .catch(() => toast.error("Erro ao carregar os produtos"))
      .finally(() => setLoading(false));
  }, []);

  const startCheckout = (product: any) => {
    setSelectedProduct(product);
    setStep("checkout");
  };

  const handlePurchase = async () => {
    if (!selectedProduct || !paymentMethod || !user) return;
    setIsSubmitting(true);

    try {
      // Como criamos a tabela shop_orders agora a pouco, precisamos dessa rota no backend depois
      // Por enquanto, ele apenas simula e diminui o estoque
      await api.post(`/products/${selectedProduct.id}/sell`, { quantity: 1 });
      toast.success("Compra realizada com sucesso!");

      // Atualiza o estoque na tela
      setProducts(
        products.map((p) =>
          p.id === selectedProduct.id ? { ...p, stock: p.stock - 1 } : p,
        ),
      );
      setStep("shop");
      setSelectedProduct(null);
      setPaymentMethod(null);
    } catch (error) {
      toast.error("Erro ao finalizar a compra.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading)
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="animate-spin text-[#c5a059]" size={40} />
      </div>
    );

  if (step === "checkout" && selectedProduct) {
    return (
      <div className="max-w-xl mx-auto p-4 md:p-6 mt-4 md:mt-8 bg-[#120f0c] rounded-3xl border border-[#2a2218] animate-in slide-in-from-right duration-300 w-full pb-24">
        <button
          onClick={() => setStep("shop")}
          className="text-gray-400 hover:text-white flex items-center gap-2 mb-6 transition-colors"
        >
          <ChevronLeft size={20} /> Voltar para Loja
        </button>
        <h1 className="text-xl md:text-2xl font-bold text-white mb-6 border-b border-[#2a2218] pb-4">
          Resumo da Compra
        </h1>

        <div className="bg-[#0a0a0a] p-4 md:p-5 rounded-2xl border border-[#2a2218] mb-8 space-y-3">
          <div className="flex justify-between text-sm text-gray-400">
            <span>Cliente</span>
            <span className="text-white font-medium">
              {user?.name || user?.email.split("@")[0]}
            </span>
          </div>
          <div className="flex justify-between text-sm text-gray-400 border-t border-[#2a2218] pt-3">
            <span>Produto</span>
            <span className="text-white text-right max-w-[200px] truncate">
              {selectedProduct.name}
            </span>
          </div>
          <div className="flex justify-between text-lg font-black text-white border-t border-[#2a2218] pt-3">
            <span>Total a Pagar</span>
            <span className="text-[#10b981]">
              R$ {Number(selectedProduct.price).toFixed(2)}
            </span>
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
            <span className="font-bold text-sm md:text-base">
              Pix (Aprovação na hora)
            </span>
          </button>
          <button
            onClick={() => setPaymentMethod("cartao")}
            className={`flex items-center gap-4 p-4 rounded-xl border transition-all text-left ${paymentMethod === "cartao" ? "border-[#6366f1] bg-[#1e1b4b] text-[#6366f1]" : "border-[#2a2218] bg-[#0a0a0a] text-gray-400"}`}
          >
            <CreditCard size={24} className="shrink-0" />{" "}
            <span className="font-bold text-sm md:text-base">
              Cartão de Crédito
            </span>
          </button>
          <button
            onClick={() => setPaymentMethod("local")}
            className={`flex items-center gap-4 p-4 rounded-xl border transition-all text-left ${paymentMethod === "local" ? "border-[#c5a059] bg-[#c5a059]/10 text-[#c5a059]" : "border-[#2a2218] bg-[#0a0a0a] text-gray-400"}`}
          >
            <Wallet size={24} className="shrink-0" />{" "}
            <span className="font-bold text-sm md:text-base">
              Pagar na Barbearia
            </span>
          </button>
        </div>

        <button
          onClick={handlePurchase}
          disabled={!paymentMethod || isSubmitting}
          className="w-full bg-[#c5a059] hover:bg-[#b08d4b] text-black font-black py-4 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50"
        >
          {isSubmitting ? (
            <Loader2 className="animate-spin" size={20} />
          ) : (
            <CheckCircle2 size={20} />
          )}{" "}
          FINALIZAR COMPRA
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6 mt-4 md:mt-8 w-full animate-in fade-in duration-500 pb-24">
      <header className="mb-10 text-center">
        <div className="bg-[#c5a059]/10 w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center mx-auto mb-4 border border-[#c5a059]/30">
          <ShoppingBag size={32} className="text-[#c5a059]" />
        </div>
        <h1 className="text-3xl md:text-4xl font-black text-white italic uppercase tracking-tighter">
          Loja <span className="text-[#c5a059]">53</span>
        </h1>
        <p className="text-gray-400 text-xs md:text-sm mt-2">
          Produtos de alta qualidade para manter o visual.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
        {products.length === 0 ? (
          <p className="text-gray-500 text-center col-span-3 bg-[#120f0c] p-8 rounded-3xl border border-[#2a2218]">
            Nenhum produto disponível no momento.
          </p>
        ) : (
          products.map((p) => (
            <div
              key={p.id}
              className="bg-[#120f0c] p-5 md:p-6 rounded-3xl border border-[#2a2218] flex flex-col justify-between group hover:border-[#c5a059]/50 transition-colors"
            >
              <div>
                <h3 className="font-bold text-white text-lg mb-2">{p.name}</h3>
                <p className="text-xs text-gray-500 mb-6 line-clamp-3">
                  {p.description}
                </p>
              </div>

              <div>
                <div className="flex justify-between items-end mb-4 border-t border-[#2a2218] pt-4">
                  <span className="text-[#c5a059] font-black text-2xl">
                    R$ {Number(p.price).toFixed(2)}
                  </span>
                  <span
                    className={`text-[9px] uppercase tracking-widest font-bold px-2.5 py-1 rounded-md border ${p.stock > 0 ? "bg-[#052e16] text-[#10b981] border-[#10b981]/20" : "bg-[#450a0a] text-[#ef4444] border-[#ef4444]/20"}`}
                  >
                    {p.stock > 0 ? `${p.stock} em estoque` : "Esgotado"}
                  </span>
                </div>

                <button
                  onClick={() => startCheckout(p)}
                  disabled={p.stock <= 0}
                  className="w-full bg-[#c5a059] text-black font-black py-3 rounded-xl hover:bg-[#b08d4b] transition-all disabled:opacity-30 disabled:hover:bg-[#c5a059]"
                >
                  {p.stock > 0 ? "COMPRAR" : "INDISPONÍVEL"}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
