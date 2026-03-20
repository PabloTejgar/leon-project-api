require("dotenv").config();

function required(name) {
  if (!process.env[name]) {
    throw new Error(`Falta variable de entorno: ${name}`);
  }
  return process.env[name];
}

module.exports = {
  port: process.env.PORT || 3000,
  frontendUrl: process.env.FRONTEND_URL || "*",
  jwtSecret: required("JWT_SECRET"),
  databaseUrl: required("DATABASE_URL"),
};