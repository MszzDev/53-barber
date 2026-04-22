import { Request, Response } from "express";
import { pool } from "../database/connection";

export class SubscriptionController {
  async index(req: Request, res: Response) {
    try {
      const [subs]: any = await pool.query(
        "SELECT * FROM subscriptions ORDER BY created_at DESC",
      );
      return res.json(subs);
    } catch (error) {
      return res.status(500).json({ error: "Erro ao buscar assinaturas." });
    }
  }

  async subscribe(req: Request, res: Response) {
    const { clientEmail, clientName, servicesIncluded, totalPrice } = req.body;
    try {
      const [existing]: any = await pool.query(
        "SELECT id FROM subscriptions WHERE client_email = ?",
        [clientEmail],
      );
      if (existing.length > 0) {
        await pool.query(
          'UPDATE subscriptions SET services_included = ?, total_price = ?, status = "active" WHERE client_email = ?',
          [servicesIncluded, totalPrice, clientEmail],
        );
        return res.json({ message: "Plano VIP atualizado!" });
      }
      await pool.query(
        "INSERT INTO subscriptions (client_email, client_name, services_included, total_price) VALUES (?, ?, ?, ?)",
        [clientEmail, clientName, servicesIncluded, totalPrice],
      );
      return res.status(201).json({ message: "Bem-vindo ao Clube VIP!" });
    } catch (error) {
      return res.status(500).json({ error: "Erro ao processar assinatura." });
    }
  }
}
