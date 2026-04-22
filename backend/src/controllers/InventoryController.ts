import { Request, Response } from "express";
import { pool } from "../database/connection";

export class InventoryController {
  async index(req: Request, res: Response) {
    try {
      const [products]: any = await pool.query(
        "SELECT * FROM products ORDER BY name ASC",
      );
      return res.json(products);
    } catch (error) {
      return res.status(500).json({ error: "Erro ao buscar estoque" });
    }
  }

  async create(req: Request, res: Response) {
    const { name, description, price, stock, image_url } = req.body;
    try {
      await pool.query(
        "INSERT INTO products (name, description, price, stock, image_url) VALUES (?, ?, ?, ?, ?)",
        [name, description, price, stock, image_url || ""],
      );
      return res
        .status(201)
        .json({ message: "Produto cadastrado no estoque!" });
    } catch (error) {
      return res.status(400).json({ error: "Erro ao cadastrar produto" });
    }
  }

  // Baixa no estoque após venda
  async sell(req: Request, res: Response) {
    const { id } = req.params;
    const { quantity } = req.body;
    try {
      await pool.query(
        "UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?",
        [quantity, id, quantity],
      );
      return res.json({ message: "Venda registrada com sucesso!" });
    } catch (error) {
      return res
        .status(400)
        .json({ error: "Erro ao vender. Verifique o estoque." });
    }
  }
  async delete(req: Request, res: Response) {
    try {
      await pool.query("DELETE FROM products WHERE id = ?", [req.params.id]);
      return res.json({ message: "Produto excluído do estoque!" });
    } catch (e) {
      return res.status(500).json({ error: "Erro ao excluir" });
    }
  }
}
