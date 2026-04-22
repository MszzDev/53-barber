import { Request, Response } from "express";
import { pool } from "../database/connection";

export class ScheduleController {
  async getBlocks(req: Request, res: Response) {
    const { barber_id, date } = req.query;
    try {
      const [blocks]: any = await pool.query(
        "SELECT * FROM blocked_times WHERE barber_id = ? AND blocked_date = ?",
        [barber_id, date],
      );
      return res.json(blocks);
    } catch (error) {
      return res.status(500).json({ error: "Erro ao buscar bloqueios" });
    }
  }

  async createBlock(req: Request, res: Response) {
    const { barber_id, blocked_date, blocked_time, reason } = req.body;
    try {
      await pool.query(
        "INSERT INTO blocked_times (barber_id, blocked_date, blocked_time, reason) VALUES (?, ?, ?, ?)",
        [barber_id, blocked_date, blocked_time || null, reason],
      );
      return res
        .status(201)
        .json({ message: "Horário bloqueado com sucesso!" });
    } catch (error) {
      return res.status(400).json({ error: "Erro ao bloquear horário" });
    }
  }

  async deleteBlock(req: Request, res: Response) {
    const { id } = req.params;
    try {
      await pool.query("DELETE FROM blocked_times WHERE id = ?", [id]);
      return res.json({ message: "Horário desbloqueado!" });
    } catch (error) {
      return res.status(400).json({ error: "Erro ao remover bloqueio" });
    }
  }
}
