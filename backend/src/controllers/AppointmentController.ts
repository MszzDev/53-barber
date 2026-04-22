import { Request, Response } from "express";
import { pool } from "../database/connection";
import axios from "axios";

// Funcao auxiliar que dispara a mensagem real para a Z-API
const sendWhatsAppMessage = async (phone: string, text: string) => {
  if (!phone) return;

  // Limpa tudo que nao for numero do telefone
  const cleanPhone = phone.replace(/\D/g, "");

  try {
    const url =
      "https://api.z-api.io/instances/3F2031534E7B72BB89D7B20DE66F3711/token/E83AE5979F19FD4B84FB1B33/send-text";

    await axios.post(
      url,
      {
        phone: `55${cleanPhone}`,
        message: text,
      },
      {
        headers: {
          "client-token": "Fd7ae5c099f604d8c8ddd56bb9f4dab3bS",
        },
      },
    );

    console.log(`[SUCESSO] WhatsApp enviado para: ${cleanPhone}`);
  } catch (error: any) {
    console.error(
      `[ERRO] Falha ao enviar WhatsApp para ${cleanPhone}:`,
      error?.response?.data || error.message,
    );
  }
};

export class AppointmentController {
  // 1. CRIAR AGENDAMENTO
  async create(req: Request, res: Response) {
    const { clientName, service, price, time, date, barber_id } = req.body;

    try {
      // Busca o telefone do cliente no banco
      const [users]: any = await pool.query(
        "SELECT phone FROM users WHERE email = ?",
        [clientName],
      );
      const clientPhone = users.length > 0 ? users[0].phone : null;

      // Salva o agendamento no banco
      const [result]: any = await pool.query(
        'INSERT INTO appointments (clientName, service, price, time, date, barber_id, status) VALUES (?, ?, ?, ?, ?, ?, "pendente")',
        [clientName, service, price, time, date, barber_id],
      );

      // Dispara o WhatsApp
      if (clientPhone) {
        const dataFormatada = date.split("-").reverse().join("/");
        const msg = `*53 Barbearia*\n\nOlá! Seu agendamento foi confirmado com sucesso.\n\n*Serviço:* ${service}\n*Data:* ${dataFormatada}\n*Horário:* ${time}\n*Valor:* R$ ${Number(price).toFixed(2)}\n\nTe esperamos!`;

        sendWhatsAppMessage(clientPhone, msg);
      }

      return res.status(201).json({
        id: result.insertId,
        message: "Agendamento criado com sucesso",
      });
    } catch (error) {
      console.error("[ERRO] Erro ao criar agendamento:", error);
      return res
        .status(500)
        .json({ error: "Erro interno ao criar agendamento" });
    }
  }

  // 2. LISTAR PARA O PAINEL
  async index(req: Request, res: Response) {
    const { role, barber_id } = req.query;
    try {
      let query = `
        SELECT a.*, u.name as barber_name 
        FROM appointments a 
        LEFT JOIN users u ON a.barber_id = u.id 
        ORDER BY a.date DESC, a.time DESC
      `;
      let params: any[] = [];

      if (role === "barber" && barber_id) {
        query = `
          SELECT a.*, u.name as barber_name 
          FROM appointments a 
          LEFT JOIN users u ON a.barber_id = u.id 
          WHERE a.barber_id = ? 
          ORDER BY a.date DESC, a.time DESC
        `;
        params = [barber_id];
      }

      const [appointments]: any = await pool.query(query, params);
      return res.json(appointments);
    } catch (error) {
      console.error("[ERRO] Erro ao listar agendamentos do painel:", error);
      return res.status(500).json({ error: "Erro ao listar agendamentos" });
    }
  }

  // 3. LISTAR PARA O CLIENTE
  async listByUser(req: Request, res: Response) {
    const { email } = req.query;
    try {
      const [appointments]: any = await pool.query(
        `
        SELECT a.*, u.name as barber_name 
        FROM appointments a 
        LEFT JOIN users u ON a.barber_id = u.id 
        WHERE a.clientName = ? 
        ORDER BY a.date DESC, a.time DESC
      `,
        [email],
      );

      return res.json(appointments);
    } catch (error) {
      console.error("[ERRO] Erro ao listar agendamentos do cliente:", error);
      return res.status(500).json({ error: "Erro ao listar histórico" });
    }
  }

  // 4. ATUALIZAR STATUS
  async updateStatus(req: Request, res: Response) {
    const { id } = req.params;
    const { status } = req.body;

    try {
      await pool.query("UPDATE appointments SET status = ? WHERE id = ?", [
        status,
        id,
      ]);

      // Busca os dados do agendamento e o telefone
      const [appts]: any = await pool.query(
        `
        SELECT a.*, u.phone 
        FROM appointments a 
        LEFT JOIN users u ON a.clientName = u.email 
        WHERE a.id = ?
      `,
        [id],
      );

      if (appts.length > 0) {
        const appt = appts[0];
        if (appt.phone) {
          let msg = "";
          const dataFormatada = appt.date.split("-").reverse().join("/");

          if (status === "concluido") {
            msg = `*53 Barbearia*\n\nMuito obrigado pela preferência! Seu atendimento de hoje foi concluído no sistema. Volte sempre e mantenha a régua em dia!`;
          } else if (status === "cancelado") {
            msg = `*53 Barbearia*\n\nPoxa! Seu agendamento do dia ${dataFormatada} às ${appt.time} precisou ser *cancelado*.\n\nSe precisar, agende um novo horário no nosso app!`;
          }

          if (msg !== "") sendWhatsAppMessage(appt.phone, msg);
        }
      }

      return res.json({ message: "Status atualizado com sucesso" });
    } catch (error) {
      console.error("[ERRO] Erro ao atualizar status:", error);
      return res.status(500).json({ error: "Erro ao atualizar status" });
    }
  }
}
