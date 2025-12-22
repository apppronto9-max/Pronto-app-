import "dotenv/config";
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "./db";
import { users, serviceCategories, providerProfiles, serviceRequests } from "./schema";
import { eq, and, like } from "drizzle-orm";

const app = express();
const PORT = parseInt(process.env.PORT || "5000", 10);
const JWT_SECRET = process.env.JWT_SECRET || "pronto_secret_key";

// Middleware
app.use(cors());
app.use(express.json());

// Logging
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (req.path.startsWith("/api")) {
      console.log(`${req.method} ${req.path} ${res.statusCode} ${duration}ms`);
    }
  });
  next();
});

// Auth Middleware
interface AuthRequest extends Request {
  user?: { id: number; role: string };
}

const authenticate = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: "Token nao fornecido" });
  }
  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: number; role: string };
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: "Token invalido" });
  }
};

// API Info
app.get("/", (req, res) => {
  res.json({
    name: "PRONTO API",
    version: "1.0.0",
    description: "Marketplace de Servicos",
    status: "online",
    endpoints: {
      health: "GET /api/health",
      register: "POST /api/auth/register",
      login: "POST /api/auth/login",
      categories: "GET /api/categories",
      providers: "GET /api/providers",
      orders: "GET /api/orders"
    }
  });
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Auth Routes
app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, phone, password, role } = req.body;
    if (!email || !password || !role || !name) {
      return res.status(400).json({ error: "Campos obrigatorios: name, email, password, role" });
    }
    if (role !== "cliente" && role !== "prestador") {
      return res.status(400).json({ error: "Role deve ser 'cliente' ou 'prestador'" });
    }
    const [existing] = await db.select().from(users).where(eq(users.email, email));
    if (existing) {
      return res.status(400).json({ error: "Email ja cadastrado" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const [user] = await db.insert(users).values({
      name, email, phone: phone || null, password: hashedPassword, role,
    }).returning();
    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: "30d" });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone } });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({ error: "Erro no servidor" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email e senha obrigatorios" });
    }
    const [user] = await db.select().from(users).where(eq(users.email, email));
    if (!user) {
      return res.status(401).json({ error: "Credenciais invalidas" });
    }
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: "Credenciais invalidas" });
    }
    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: "30d" });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone } });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Erro no servidor" });
  }
});

// Categories
app.get("/api/categories", async (req, res) => {
  try {
    const categories = await db.select().from(serviceCategories);
    if (categories.length === 0) {
      const defaultCategories = ["Obra/Reforma", "Faxina", "Eletrica", "Hidraulica", "Pintura", "Outros"];
      return res.json(defaultCategories.map((name, id) => ({ id: id + 1, name })));
    }
    res.json(categories);
  } catch (error) {
    console.error("List categories error:", error);
    res.status(500).json({ error: "Erro ao buscar categorias" });
  }
});

// Providers
app.get("/api/providers", authenticate, async (req: AuthRequest, res) => {
  try {
    const { category, city } = req.query;
    let query = db.select({
      user_id: users.id,
      name: users.name,
      email: users.email,
      phone: users.phone,
      bio: providerProfiles.bio,
      city: providerProfiles.city,
      neighborhood: providerProfiles.neighborhood,
      price_range: providerProfiles.priceRange,
      category: providerProfiles.category,
      available: providerProfiles.available,
    })
    .from(providerProfiles)
    .innerJoin(users, eq(providerProfiles.userId, users.id));

    const filters = [];
    if (category) filters.push(eq(providerProfiles.category, category as string));
    if (city) filters.push(like(providerProfiles.city, `%${city}%`));
    
    if (filters.length > 0) {
      // @ts-ignore
      query = query.where(and(...filters));
    }

    const providers = await query;
    res.json(providers);
  } catch (error) {
    console.error("List providers error:", error);
    res.status(500).json({ error: "Erro ao buscar prestadores" });
  }
});

app.get("/api/providers/me", authenticate, async (req: AuthRequest, res) => {
  try {
    if (req.user?.role !== "prestador") {
      return res.status(403).json({ error: "Apenas prestadores" });
    }
    const [profile] = await db.select().from(providerProfiles).where(eq(providerProfiles.userId, req.user.id));
    res.json(profile || null);
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({ error: "Erro ao buscar perfil" });
  }
});

app.post("/api/providers/me", authenticate, async (req: AuthRequest, res) => {
  try {
    if (req.user?.role !== "prestador") {
      return res.status(403).json({ error: "Apenas prestadores" });
    }
    const { category, bio, city, neighborhood, price_range, latitude, longitude } = req.body;
    const [existing] = await db.select().from(providerProfiles).where(eq(providerProfiles.userId, req.user.id));

    if (existing) {
      const [updated] = await db.update(providerProfiles)
        .set({ category, bio, city, neighborhood, priceRange: price_range, latitude, longitude })
        .where(eq(providerProfiles.id, existing.id))
        .returning();
      return res.json(updated);
    }

    const [created] = await db.insert(providerProfiles).values({
      userId: req.user.id, category, bio, city, neighborhood, priceRange: price_range, latitude, longitude,
    }).returning();
    res.json(created);
  } catch (error) {
    console.error("Save profile error:", error);
    res.status(500).json({ error: "Erro ao salvar perfil" });
  }
});

// Orders
app.get("/api/orders", authenticate, async (req: AuthRequest, res) => {
  try {
    const isClient = req.user?.role === "cliente";

    if (isClient) {
      const orders = await db.select({
        id: serviceRequests.id,
        client_id: serviceRequests.clientId,
        provider_id: serviceRequests.providerId,
        category: serviceRequests.category,
        description: serviceRequests.description,
        value: serviceRequests.value,
        status: serviceRequests.status,
        payment_method: serviceRequests.paymentMethod,
        payment_status: serviceRequests.paymentStatus,
        city: serviceRequests.city,
        neighborhood: serviceRequests.neighborhood,
        completion_code: serviceRequests.completionCode,
        created_at: serviceRequests.createdAt,
        finished_at: serviceRequests.finishedAt,
        provider_name: users.name,
        provider_phone: users.phone,
      })
      .from(serviceRequests)
      .innerJoin(users, eq(serviceRequests.providerId, users.id))
      .where(eq(serviceRequests.clientId, req.user!.id));
      return res.json(orders);
    }

    const orders = await db.select({
      id: serviceRequests.id,
      client_id: serviceRequests.clientId,
      provider_id: serviceRequests.providerId,
      category: serviceRequests.category,
      description: serviceRequests.description,
      value: serviceRequests.value,
      status: serviceRequests.status,
      payment_method: serviceRequests.paymentMethod,
      payment_status: serviceRequests.paymentStatus,
      city: serviceRequests.city,
      neighborhood: serviceRequests.neighborhood,
      completion_code: serviceRequests.completionCode,
      created_at: serviceRequests.createdAt,
      finished_at: serviceRequests.finishedAt,
      client_name: users.name,
      client_phone: users.phone,
    })
    .from(serviceRequests)
    .innerJoin(users, eq(serviceRequests.clientId, users.id))
    .where(eq(serviceRequests.providerId, req.user!.id));
    res.json(orders);
  } catch (error) {
    console.error("List orders error:", error);
    res.status(500).json({ error: "Erro ao buscar pedidos" });
  }
});

app.post("/api/orders", authenticate, async (req: AuthRequest, res) => {
  try {
    if (req.user?.role !== "cliente") {
      return res.status(403).json({ error: "Apenas clientes podem criar pedidos" });
    }
    const { provider_id, category, description, value, city, neighborhood, payment_method } = req.body;
    if (!provider_id || !category) {
      return res.status(400).json({ error: "provider_id e category obrigatorios" });
    }
    const [order] = await db.insert(serviceRequests).values({
      clientId: req.user.id,
      providerId: provider_id,
      category,
      description,
      value,
      city,
      neighborhood,
      paymentMethod: payment_method,
      status: "solicitado",
    }).returning();
    res.json(order);
  } catch (error) {
    console.error("Create order error:", error);
    res.status(500).json({ error: "Erro ao criar pedido" });
  }
});

app.patch("/api/orders/:id/aceitar", authenticate, async (req: AuthRequest, res) => {
  try {
    if (req.user?.role !== "prestador") {
      return res.status(403).json({ error: "Apenas prestadores podem aceitar pedidos" });
    }
    const orderId = parseInt(req.params.id);
    const [order] = await db.select().from(serviceRequests).where(eq(serviceRequests.id, orderId));
    if (!order) {
      return res.status(404).json({ error: "Pedido nao encontrado" });
    }
    if (order.providerId !== req.user.id) {
      return res.status(403).json({ error: "Este pedido nao e para voce" });
    }
    const completionCode = Math.floor(1000 + Math.random() * 9000).toString();
    const [updated] = await db.update(serviceRequests)
      .set({ status: "aceito", completionCode })
      .where(eq(serviceRequests.id, orderId))
      .returning();
    res.json(updated);
  } catch (error) {
    console.error("Accept order error:", error);
    res.status(500).json({ error: "Erro ao aceitar pedido" });
  }
});

app.patch("/api/orders/:id/status", authenticate, async (req: AuthRequest, res) => {
  try {
    if (req.user?.role !== "prestador") {
      return res.status(403).json({ error: "Apenas prestadores" });
    }
    const orderId = parseInt(req.params.id);
    const { status } = req.body;
    const [order] = await db.select().from(serviceRequests).where(eq(serviceRequests.id, orderId));
    if (!order || order.providerId !== req.user.id) {
      return res.status(403).json({ error: "Pedido nao encontrado ou nao autorizado" });
    }
    const [updated] = await db.update(serviceRequests)
      .set({ status })
      .where(eq(serviceRequests.id, orderId))
      .returning();
    res.json(updated);
  } catch (error) {
    console.error("Update status error:", error);
    res.status(500).json({ error: "Erro ao atualizar status" });
  }
});

app.patch("/api/orders/:id/confirmar", authenticate, async (req: AuthRequest, res) => {
  try {
    if (req.user?.role !== "cliente") {
      return res.status(403).json({ error: "Apenas clientes podem confirmar conclusao" });
    }
    const orderId = parseInt(req.params.id);
    const { code } = req.body;
    const [order] = await db.select().from(serviceRequests).where(eq(serviceRequests.id, orderId));
    if (!order) {
      return res.status(404).json({ error: "Pedido nao encontrado" });
    }
    if (order.clientId !== req.user.id) {
      return res.status(403).json({ error: "Este pedido nao e seu" });
    }
    if (order.completionCode !== code) {
      return res.status(400).json({ error: "Codigo de conclusao invalido" });
    }
    const [updated] = await db.update(serviceRequests)
      .set({ status: "concluido", finishedAt: new Date() })
      .where(eq(serviceRequests.id, orderId))
      .returning();
    res.json(updated);
  } catch (error) {
    console.error("Confirm order error:", error);
    res.status(500).json({ error: "Erro ao confirmar conclusao" });
  }
});

app.patch("/api/orders/:id/pagamento", authenticate, async (req: AuthRequest, res) => {
  try {
    if (req.user?.role !== "prestador") {
      return res.status(403).json({ error: "Apenas prestadores" });
    }
    const orderId = parseInt(req.params.id);
    const { payment_status } = req.body;
    const [order] = await db.select().from(serviceRequests).where(eq(serviceRequests.id, orderId));
    if (!order || order.providerId !== req.user.id) {
      return res.status(403).json({ error: "Pedido nao encontrado ou nao autorizado" });
    }
    const [updated] = await db.update(serviceRequests)
      .set({ paymentStatus: payment_status })
      .where(eq(serviceRequests.id, orderId))
      .returning();
    res.json(updated);
  } catch (error) {
    console.error("Update payment error:", error);
    res.status(500).json({ error: "Erro ao atualizar pagamento" });
  }
});

// Start server
app.listen(PORT, "0.0.0.0", () => {
  console.log(`PRONTO API running on port ${PORT}`);
});
