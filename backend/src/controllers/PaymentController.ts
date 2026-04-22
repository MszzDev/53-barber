import { Request, Response } from "express";
import { MercadoPagoConfig, Payment } from "mercadopago";
import { pool } from "../database/connection";
import axios from "axios";
import "dotenv/config";

// 1. CONFIGURAÇÃO ÚNICA DO CLIENTE (Evitando o erro de redeclaração)
const client = new MercadoPagoConfig({
  accessToken:
    process.env.MP_ACCESS_TOKEN ||
    "TEST-4334111048059079-042201-b687a3649a2dfbe0540eda436585e168-2388107740",
});

// 2. FUNÇÃO PARA ENVIO DE WHATSAPP (Z-API)
const sendWhatsAppMessage = async (phone: string, text: string) => {
  if (!phone) return;
  const cleanPhone = phone.replace(/\D/g, "");

  try {
    const instance =
      process.env.ZAPI_INSTANCE || "3F2031534E7B72BB89D7B20DE66F3711";
    const token = process.env.ZAPI_TOKEN || "E83AE5979F19FD4B84FB1B33";
    const clientToken =
      process.env.ZAPI_CLIENT_TOKEN || "Fd7ae5c099f604d8c8ddd56bb9f4dab3bS";

    const url = `https://api.z-api.io/instances/${instance}/token/${token}/send-text`;

    await axios.post(
      url,
      {
        phone: `55${cleanPhone}`,
        message: text,
      },
      {
        headers: { "client-token": clientToken },
      },
    );

    console.log(`[Z-API] Sucesso: Mensagem enviada para ${cleanPhone}`);
  } catch (error) {
    console.error(`[Z-API ERRO] Falha ao enviar:`, error);
  }
};

export class PaymentController {
  // GERA O PIX PARA O FRONTEND
  async createPixPayment(req: Request, res: Response) {
    const { transaction_amount, description, email } = req.body;
    const payment = new Payment(client);

    const body = {
      transaction_amount: Number(transaction_amount),
      description: description,
      payment_method_id: "pix",
      payer: { email: email },
    };

    try {
      const result = await payment.create({ body });
      console.log(`[PIX] Criado para ${email} - R$ ${transaction_amount}`);

      return res.json({
        id: result.id,
        qr_code: result.point_of_interaction?.transaction_data?.qr_code,
        qr_code_base64:
          result.point_of_interaction?.transaction_data?.qr_code_base64,
        status: result.status,
      });
    } catch (error: any) {
      console.error("[PIX ERRO]", error?.response?.data || error.message);
      return res.status(500).json({ error: "Erro ao gerar o PIX" });
    }
  }

  // RECEBE A NOTIFICAÇÃO DO MERCADO PAGO (WEBHOOK)
  async handleWebhook(req: Request, res: Response) {
    const { action, data, type } = req.body;

    console.log(`[WEBHOOK] Evento: ${action} | Tipo: ${type}`);

    if (type === "payment" || action === "payment.updated") {
      const paymentId = data?.id || req.body.data?.id;

      // Validação de teste do painel
      if (!paymentId || paymentId === "123456") {
        console.log("[WEBHOOK] Teste de rota OK!");
        return res.status(200).send();
      }

      try {
        const payment = new Payment(client);
        const p = await payment.get({ id: paymentId });

        if (p.status === "approved") {
          console.log(`[PAGO] Pagamento ${paymentId} aprovado!`);

          // Busca agendamento pendente
          const [appts]: any = await pool.query(
            'SELECT a.*, u.phone FROM appointments a JOIN users u ON a.clientName = u.email WHERE a.clientName = ? AND a.status = "pendente" ORDER BY a.id DESC LIMIT 1',
            [p.payer?.email],
          );

          if (appts.length > 0) {
            const appt = appts[0];

            // Atualiza banco
            await pool.query(
              'UPDATE appointments SET status = "confirmado" WHERE id = ?',
              [appt.id],
            );

            // Envia WhatsApp
            const dataFmt = appt.date.split("-").reverse().join("/");
            const msg = `*CONFIRMADO!* ✅\n\nRecebemos seu Pix de R$ ${p.transaction_amount?.toFixed(2)}.\n\n*Agendamento:* ${dataFmt} às ${appt.time}\n*Serviço:* ${appt.service}\n\nTe esperamos na 53 Barbearia!`;

            if (appt.phone) await sendWhatsAppMessage(appt.phone, msg);
          }
        }
      } catch (error: any) {
        console.error("[WEBHOOK ERRO]", error?.response?.data || error.message);
      }
    }

    return res.status(200).send();
  }
}
