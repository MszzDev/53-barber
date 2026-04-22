import { Request, Response } from "express";
import { pool } from "../database/connection";

export class SystemController {
  async getVipDiscount(req: Request, res: Response) {
    try {
      const [rows]: any = await pool.query(
        'SELECT setting_value FROM settings WHERE setting_key = "vip_discount"',
      );
      return res.json({
        discount: rows.length ? parseInt(rows[0].setting_value) : 20,
      });
    } catch (e) {
      return res.status(500).json({ error: "Erro ao buscar desconto" });
    }
  }

  async updateVipDiscount(req: Request, res: Response) {
    const { discount } = req.body;
    try {
      await pool.query(
        'UPDATE settings SET setting_value = ? WHERE setting_key = "vip_discount"',
        [discount.toString()],
      );
      return res.json({ message: "Desconto atualizado com sucesso!" });
    } catch (e) {
      return res.status(500).json({ error: "Erro ao atualizar desconto" });
    }
  }

  async getPromotions(req: Request, res: Response) {
    try {
      const [promos]: any = await pool.query(
        "SELECT * FROM promotions ORDER BY id DESC",
      );
      return res.json(promos);
    } catch (e) {
      return res.status(500).json({ error: "Erro ao buscar promoções" });
    }
  }

  async createPromotion(req: Request, res: Response) {
    const { name, discount_percentage } = req.body;
    try {
      await pool.query(
        "INSERT INTO promotions (name, discount_percentage) VALUES (?, ?)",
        [name, discount_percentage],
      );
      return res.status(201).json({ message: "Promoção criada!" });
    } catch (e) {
      return res.status(500).json({ error: "Erro ao criar promoção" });
    }
  }

  async deletePromotion(req: Request, res: Response) {
    try {
      await pool.query("DELETE FROM promotions WHERE id = ?", [req.params.id]);
      return res.json({ message: "Promoção excluída!" });
    } catch (e) {
      return res.status(500).json({ error: "Erro ao excluir promoção" });
    }
  }

  // Buscar as configuracoes visuais do site no banco de dados
  async getSiteSettings(req: Request, res: Response) {
    try {
      const [settings]: any = await pool.query(
        "SELECT * FROM site_settings WHERE id = 1",
      );
      return res.json(settings[0] || {});
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ error: "Erro ao buscar configurações do site" });
    }
  }

  // Salvar as novas cores e textos definidos pelo administrador no painel
  async updateSiteSettings(req: Request, res: Response) {
    const {
      barbershop_name,
      slogan,
      primary_color,
      background_url,
      location_text,
      footer_text,
    } = req.body;
    try {
      await pool.query(
        `UPDATE site_settings SET 
         barbershop_name = ?, slogan = ?, primary_color = ?, background_url = ?, location_text = ?, footer_text = ? 
         WHERE id = 1`,
        [
          barbershop_name,
          slogan,
          primary_color,
          background_url,
          location_text,
          footer_text,
        ],
      );
      return res.json({ message: "Site atualizado com sucesso!" });
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ error: "Erro ao salvar configurações do site" });
    }
  }
}
