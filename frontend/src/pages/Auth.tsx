import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Scissors, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import InputMask from "react-input-mask";
import { api } from "../services/api";
import { useAuthStore } from "../store/useAuthStore";

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (isLogin) {
        const response = await api.post("/login", {
          email: formData.email,
          password: formData.password,
        });
        useAuthStore.setState({ user: response.data.user || response.data });

        toast.success("Bem-vindo de volta!");
        navigate(
          response.data.role === "admin" || response.data.role === "barber"
            ? "/admin"
            : "/agendar",
        );
      } else {
        await api.post("/register", formData);
        toast.success("Conta criada! Faça login para continuar.");
        setIsLogin(true);
      }
    } catch (error: any) {
      console.error("ERRO FRONTEND:", error);
      toast.error(error.response?.data?.error || "Erro na autenticação");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[80vh] p-4 animate-in fade-in duration-500">
      <div className="w-full max-w-md bg-[#120f0c] p-8 rounded-3xl border border-[#2a2218] shadow-2xl">
        <div className="text-center mb-8">
          <div className="bg-[#c5a059]/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border border-[#c5a059]/30">
            <Scissors size={32} className="text-[#c5a059]" />
          </div>
          <h1 className="text-2xl font-black text-white italic uppercase tracking-tighter">
            53 Barbearia
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            {isLogin
              ? "Acesse sua conta para agendar."
              : "Crie sua conta em segundos."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <>
              <input
                type="text"
                placeholder="Seu Nome"
                required
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="w-full bg-[#0a0a0a] border border-[#2a2218] p-4 rounded-xl text-white outline-none focus:border-[#c5a059] transition-colors"
              />

              <InputMask
                mask="(99) 99999-9999"
                value={formData.phone}
                onChange={(e: any) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
              >
                {(inputProps: any) => (
                  <input
                    {...inputProps}
                    type="tel"
                    placeholder="WhatsApp (Ex: 11 99999-9999)"
                    required
                    className="w-full bg-[#0a0a0a] border border-[#2a2218] p-4 rounded-xl text-white outline-none focus:border-[#c5a059] transition-colors"
                  />
                )}
              </InputMask>
            </>
          )}
          <input
            type="email"
            placeholder="Seu E-mail"
            required
            value={formData.email}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
            className="w-full bg-[#0a0a0a] border border-[#2a2218] p-4 rounded-xl text-white outline-none focus:border-[#c5a059] transition-colors"
          />
          <input
            type="password"
            placeholder="Sua Senha"
            required
            value={formData.password}
            onChange={(e) =>
              setFormData({ ...formData, password: e.target.value })
            }
            className="w-full bg-[#0a0a0a] border border-[#2a2218] p-4 rounded-xl text-white outline-none focus:border-[#c5a059] transition-colors"
          />

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#c5a059] hover:bg-[#b08d4b] text-black font-black py-4 rounded-xl flex items-center justify-center transition-all disabled:opacity-50 mt-6"
          >
            {isLoading ? (
              <Loader2 className="animate-spin" size={24} />
            ) : isLogin ? (
              "ENTRAR"
            ) : (
              "CRIAR CONTA"
            )}
          </button>
        </form>

        <div className="text-center mt-6">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-[#c5a059] hover:text-white text-sm font-bold transition-colors"
          >
            {isLogin
              ? "Não tem conta? Cadastre-se"
              : "Já tem conta? Faça Login"}
          </button>
        </div>
      </div>
    </div>
  );
}
