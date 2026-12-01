const express = require("express");
const cors = require("cors");
const routes = require("./routes");
const errorHandler = require("./middlewares/errorHandler");
const AppError = require("./utils/appError");

const app = express();

// Global Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Root informational endpoint
app.get("/", (req, res) => {
  res.status(200).json({
    name: "NEO STOCK API",
    version: "1.0.0",
    description: "Backend de Controle e Gestão de Estoque",
    documentation: "/api/health",
  });
});

// API Routes
app.use("/api", routes);

// Handle unknown routes (404)
app.use((req, res, next) => {
  next(new AppError(`A rota ${req.method} ${req.originalUrl} não foi encontrada neste servidor.`, 404));
});

// Centralized Error Handling Middleware
app.use(errorHandler);

module.exports = app;
