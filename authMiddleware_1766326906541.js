import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET || "segredo-pronto-super-simples";

export function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ error: "Token ausente" });

  const parts = header.split(" ");
  if (parts.length !== 2) return res.status(401).json({ error: "Token inválido" });

  const token = parts[1];

  try {
    const decoded = jwt.verify(token, SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Token inválido" });
  }
}

export function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    SECRET,
    { expiresIn: "7d" }
  );
}

export { SECRET };
