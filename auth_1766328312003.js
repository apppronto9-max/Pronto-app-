import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import db from "../db.js";
import { SECRET, generateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// cadastro
router.post("/register", async (req, res) => {
  const { name, email, phone, password, role } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ error: "Dados incompletos" });
  }

  try {
    const hash = await bcrypt.hash(password, 10);

    db.run(
      `INSERT INTO users (name, email, phone, password_hash, role)
       VALUES (?, ?, ?, ?, ?)`,
      [name, email, phone || "", hash, role],
      function (err) {
        if (err) {
          console.error(err);
          return res.status(400).json({ error: "Erro ao cadastrar (email já existe?)" });
        }

        const user = {
          id: this.lastID,
          name,
          email,
          phone: phone || "",
          role,
        };

        const token = generateToken(user);
        res.json({ user, token });
      }
    );
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Erro interno" });
  }
});

// login
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  db.get(`SELECT * FROM users WHERE email = ?`, [email], async (err, row) => {
    if (err || !row) {
      return res.status(401).json({ error: "E-mail ou senha inválidos" });
    }

    const ok = await bcrypt.compare(password, row.password_hash);
    if (!ok) {
      return res.status(401).json({ error: "E-mail ou senha inválidos" });
    }

    const user = {
      id: row.id,
      name: row.name,
      email: row.email,
      phone: row.phone,
      role: row.role,
    };

    const token = generateToken(user);
    res.json({ user, token });
  });
});

export default router;
