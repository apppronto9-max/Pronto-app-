const express = require("express");
const path = require("path");
const app = express();

app.use(express.json());

// servir frontend estático
app.use(express.static(path.join(__dirname, "public")));

// rotas da API
app.use("/api/auth", require("./routes/auth"));
app.use("/api/providers", require("./routes/providers"));
app.use("/api/orders", require("./routes/orders"));
app.use("/api/users", require("./routes/users"));

// rota padrão - serve index.html
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ PRONTÔ rodando na porta ${PORT}`);
});
