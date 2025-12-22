import express from "express";
import db from "../db.js";
import { authMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// cliente cria pedido
router.post("/", authMiddleware, (req, res) => {
  if (req.user.role !== "cliente") {
    return res.status(403).json({ error: "Apenas clientes podem criar pedidos" });
  }

  const clientId = req.user.id;
  const { provider_id, category, description, city, neighborhood } = req.body;

  if (!provider_id || !category) {
    return res.status(400).json({ error: "Dados incompletos" });
  }

  db.run(
    `INSERT INTO orders (client_id, provider_id, category, description, city, neighborhood)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [clientId, provider_id, category, description || "", city || "", neighborhood || ""],
    function (err) {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: "Erro ao criar pedido" });
      }
      res.json({ id: this.lastID });
    }
  );
});

// listar pedidos do usuário logado
router.get("/", authMiddleware, (req, res) => {
  const userId = req.user.id;
  const role = req.user.role;

  let query = `
    SELECT o.*,
           c.name AS client_name,
           pUser.name AS provider_name
    FROM orders o
    JOIN users c ON c.id = o.client_id
    JOIN users pUser ON pUser.id = o.provider_id
  `;
  const params = [];

  if (role === "cliente") {
    query += " WHERE o.client_id = ?";
    params.push(userId);
  } else if (role === "prestador") {
    query += " WHERE o.provider_id = ?";
    params.push(userId);
  } else {
    return res.status(400).json({ error: "Role inválido" });
  }

  db.all(query, params, (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: "Erro ao listar pedidos" });
    }
    res.json(rows);
  });
});

// prestador atualiza status
router.patch("/:id/status", authMiddleware, (req, res) => {
  if (req.user.role !== "prestador") {
    return res.status(403).json({ error: "Apenas prestadores podem atualizar status" });
  }

  const userId = req.user.id;
  const { status } = req.body;
  const { id } = req.params;

  const allowed = ["aceito", "em_andamento", "concluido", "cancelado"];
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: "Status inválido" });
  }

  db.run(
    `UPDATE orders
     SET status = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = ? AND provider_id = ?`,
    [status, id, userId],
    function (err) {
      if (err || this.changes === 0) {
        console.error(err);
        return res.status(400).json({ error: "Erro ou não autorizado" });
      }
      res.json({ success: true });
    }
  );
});

export default router;
