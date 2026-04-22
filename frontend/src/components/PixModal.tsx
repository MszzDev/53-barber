import { Copy, Check, X, Loader2 } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";

interface PixModalProps {
  qrCodeBase64: string;
  copyPaste: string;
  onClose: () => void;
  onSuccess: () => void;
}

export function PixModal({
  qrCodeBase64,
  copyPaste,
  onClose,
  onSuccess,
}: PixModalProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(copyPaste);
    setCopied(true);
    toast.success("Código copiado!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
      <div className="bg-[#120f0c] border border-[#2a2218] p-6 md:p-8 rounded-[32px] max-w-sm w-full text-center shadow-2xl animate-in zoom-in-95">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-black text-white italic">
            PAGAMENTO PIX
          </h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/5 rounded-full text-gray-500"
          >
            <X size={20} />
          </button>
        </div>

        <div className="bg-white p-4 rounded-2xl mb-6 inline-block shadow-[0_0_20px_rgba(255,255,255,0.1)]">
          <img
            src={`data:image/jpeg;base64,${qrCodeBase64}`}
            alt="QR Code Pix"
            className="w-48 h-48 md:w-56 md:h-56"
          />
        </div>

        <p className="text-gray-400 text-sm mb-4">
          Aponte a câmera do seu banco ou copie o código abaixo:
        </p>

        <button
          onClick={handleCopy}
          className="w-full bg-[#0a0a0a] border border-[#2a2218] p-4 rounded-xl flex items-center justify-between group hover:border-[#c5a059] transition-all"
        >
          <span className="text-gray-500 text-xs truncate mr-4 font-mono">
            {copyPaste}
          </span>
          {copied ? (
            <Check size={18} className="text-green-500" />
          ) : (
            <Copy size={18} className="text-[#c5a059]" />
          )}
        </button>

        <div className="mt-8 space-y-3">
          <div className="flex items-center justify-center gap-2 text-[#c5a059] text-xs font-bold animate-pulse">
            <Loader2 size={14} className="animate-spin" /> AGUARDANDO
            PAGAMENTO...
          </div>
          <button
            onClick={onSuccess} // Por enquanto manual, até configurarmos o Webhook
            className="w-full bg-[#c5a059] text-black font-black py-4 rounded-xl hover:scale-[1.02] transition-transform"
          >
            JÁ PAGUEI
          </button>
        </div>
      </div>
    </div>
  );
}
