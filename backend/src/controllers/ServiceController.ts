import { Request, Response } from "express";
import { pool } from "../database/connection";

export class ServiceController {
  async index(req: Request, res: Response) {
    try {
      const [rows]: any = await pool.query("SELECT * FROM services");
      return res.json(rows);
    } catch (error) {
      return res.status(500).json({ error: "Erro ao carregar serviços" });
    }
  }

  async update(req: Request, res: Response) {
    const { id } = req.params;
    const { price } = req.body;
    try {
      await pool.query("UPDATE services SET price = ? WHERE id = ?", [
        price,
        id,
      ]);
      return res.json({ message: "Preço atualizado!" });
    } catch (error) {
      return res.status(400).json({ error: "Erro ao atualizar preço" });
    }
  }

  // NOVO: Criar serviço
  async create(req: Request, res: Response) {
    const { name, price, duration } = req.body;
    try {
      await pool.query(
        "INSERT INTO services (name, price, duration) VALUES (?, ?, ?)",
        [name, price, duration],
      );
      return res.status(201).json({ message: "Serviço criado com sucesso!" });
    } catch (error) {
      return res.status(400).json({ error: "Erro ao criar serviço" });
    }
  }
  async delete(req: Request, res: Response) {
    try {
      await pool.query("DELETE FROM services WHERE id = ?", [req.params.id]);
      return res.json({ message: "Serviço excluído!" });
    } catch (e) {
      return res.status(500).json({ error: "Erro ao excluir" });
    }
  }
}
