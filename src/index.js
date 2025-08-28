require("dotenv").config();
const express = require("express");
const winston = require("winston");
const { Sequelize } = require("sequelize");

const { getAllCountries, getCountryByName } = require("./apiClient");
const { formatCountryData, capitalizeFirstLetter } = require("./utils");
const { Avaliacao, initDB } = require("./models");

// Configuração de logs
const logger = winston.createLogger({
  level: "info",
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: "logs/error.log", level: "error" }),
    new winston.transports.File({ filename: "logs/combined.log" }),
  ],
});

const app = express();
app.use(express.json());

// Testar se variáveis de ambiente estão carregadas
console.log("🔑 Variáveis de ambiente carregadas:");
console.log({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  pass: process.env.DB_PASS ? "****" : "NÃO DEFINIDA",
  db: process.env.DB_NAME,
  dialect: process.env.DB_DIALECT,
});

// Conexão com Sequelize (para validar antes de sync)
const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    dialect: process.env.DB_DIALECT,
  }
);

sequelize
  .authenticate()
  .then(() => console.log("✅ Conectado ao banco de dados"))
  .catch((err) => console.error("❌ Erro ao conectar no banco:", err.message));

/* ==========================
   ROTAS
========================== */

// 🔹 Rota 1: Top 10 países
app.get("/paises/top10", async (req, res) => {
  try {
    const countries = await getAllCountries();
    const sorted = countries.sort((a, b) => b.population - a.population);
    const top10 = sorted.slice(0, 10).map(formatCountryData);
    res.json(top10);
  } catch (err) {
    logger.error(err.message);
    res.status(500).json({ error: "Erro ao buscar países" });
  }
});

// 🔹 Rota 2: Buscar país pelo nome
app.get("/paises/buscar", async (req, res) => {
  const { nome } = req.query;

  if (!nome) {
    return res.status(400).json({ error: "Parâmetro nome é obrigatório" });
  }

  try {
    const country = await getCountryByName(nome);

    if (!country) {
      return res.status(404).json({ error: "País não encontrado" });
    }

    const formatted = formatCountryData(country);

    const curtidas = await Avaliacao.count({
      where: { pais: formatted.nome, avaliacao: "curti" },
    });
    const naoCurtidas = await Avaliacao.count({
      where: { pais: formatted.nome, avaliacao: "nao_curti" },
    });

    res.json({
      ...formatted,
      curtidas,
      naoCurtidas,
      totalVotos: curtidas + naoCurtidas,
    });
  } catch (err) {
    logger.error(err.message);
    res.status(500).json({ error: "Erro ao buscar país" });
  }
});

// 🔹 Rota 3: Avaliar país
app.post("/paises/avaliar", async (req, res) => {
  const { nome, avaliacao } = req.body;

  if (!nome || !avaliacao) {
    return res
      .status(400)
      .json({ error: 'Informe nome e avaliacao (curti/nao_curti)' });
  }

  if (!["curti", "nao_curti"].includes(avaliacao)) {
    return res
      .status(400)
      .json({ error: 'Avaliacao deve ser "curti" ou "nao_curti"' });
  }

  try {
    const formattedName = capitalizeFirstLetter(nome);

    await Avaliacao.create({ pais: formattedName, avaliacao });

    const curtidas = await Avaliacao.count({
      where: { pais: formattedName, avaliacao: "curti" },
    });
    const naoCurtidas = await Avaliacao.count({
      where: { pais: formattedName, avaliacao: "nao_curti" },
    });

    res.json({
      pais: formattedName,
      status: "sucesso",
      curtidas,
      naoCurtidas,
      totalVotos: curtidas + naoCurtidas,
    });
  } catch (err) {
    logger.error(err.message);
    res.status(500).json({ error: "Erro ao salvar avaliação" });
  }
});

/* ==========================
   INICIALIZAÇÃO
========================== */
initDB()
  .then(() => {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
      console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
      console.log(`🌍 Teste agora: http://localhost:${PORT}/paises/top10`);
    });
  })
  .catch((err) => {
    console.error("❌ Erro ao inicializar DB:", err.message);
  });

