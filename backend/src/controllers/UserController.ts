import { Request, Response } from "express";
import { pool } from "../database/connection";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const SECRET_KEY = "chave_mestra_53_barbearia";

export class UserController {
  async register(req: Request, res: Response) {
    const { name, email, password, phone } = req.body;
    try {
      const [existing]: any = await pool.query(
        "SELECT id FROM users WHERE email = ?",
        [email],
      );
      if (existing.length > 0)
        return res.status(400).json({ error: "E-mail já cadastrado." });

      const hashedPassword = await bcrypt.hash(password, 10);
      const role =
        email.toLowerCase() === "adm@barber.com" ? "admin" : "customer";

      await pool.query(
        "INSERT INTO users (name, email, password, role, phone) VALUES (?, ?, ?, ?, ?)",
        [name, email, hashedPassword, role, phone || null],
      );
      return res.status(201).json({ message: "Usuário criado!" });
    } catch (error) {
      console.error("❌ ERRO NO CADASTRO:", error);
      return res.status(500).json({ error: "Erro ao cadastrar." });
    }
  }

  async login(req: Request, res: Response) {
    const { email, password } = req.body;
    try {
      const [users]: any = await pool.query(
        "SELECT * FROM users WHERE email = ?",
        [email],
      );
      if (users.length === 0)
        return res.status(401).json({ error: "E-mail ou senha incorretos." });

      const user = users[0];

      // Como você já tem usuários antigos com senha em texto puro (como "1234"),
      // isso permite logar tanto com senha criptografada quanto antiga para não quebrar seu sistema agora:
      const isPasswordValid =
        user.password === password ||
        (await bcrypt.compare(password, user.password));

      if (!isPasswordValid)
        return res.status(401).json({ error: "E-mail ou senha incorretos." });

      const token = jwt.sign({ id: user.id, role: user.role }, SECRET_KEY, {
        expiresIn: "7d",
      });

      return res.json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
        },
      });
    } catch (error) {
      console.error("❌ ERRO NO LOGIN:", error);
      return res.status(500).json({ error: "Erro no login." });
    }
  }

  async listBarbers(req: Request, res: Response) {
    try {
      const [barbers]: any = await pool.query(
        'SELECT id, name, email, role FROM users WHERE role IN ("barber", "admin")',
      );
      return res.json(barbers);
    } catch (error) {
      return res.status(500).json({ error: "Erro ao buscar equipe." });
    }
  }

  async createBarber(req: Request, res: Response) {
    const { name, email, password } = req.body;
    try {
      const [existing]: any = await pool.query(
        "SELECT id FROM users WHERE email = ?",
        [email],
      );
      if (existing.length > 0)
        return res.status(400).json({ error: "E-mail já está em uso." });

      const hashedPassword = await bcrypt.hash(password, 10);
      await pool.query(
        'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, "barber")',
        [name, email, hashedPassword],
      );
      return res.status(201).json({ message: "Barbeiro adicionado à equipe!" });
    } catch (error) {
      console.error("❌ ERRO AO CRIAR BARBEIRO:", error);
      return res.status(500).json({ error: "Erro ao adicionar barbeiro." });
    }
  }

  async deleteBarber(req: Request, res: Response) {
    try {
      await pool.query('DELETE FROM users WHERE id = ? AND role = "barber"', [
        req.params.id,
      ]);
      return res.json({ message: "Profissional removido da equipe!" });
    } catch (error) {
      return res.status(500).json({ error: "Erro ao remover" });
    }
  }
}
