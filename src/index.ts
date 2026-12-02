// =====================================================
// IMPORTS
// =====================================================

import express, { Application, Request, Response } from "express";
import http from "http";
import cookieParser from "cookie-parser";
import cors from "cors";

import { env } from "./infrastructure/config/env";
import { getClient } from "./infrastructure/config/database";
import user_router from "./presentation/http/routes/user_router";
import auth_router from "./presentation/http/routes/auth_router";
import lic_policy_router from "./presentation/http/routes/lic_policy_router";
import rent_property_router from "./presentation/http/routes/rent_property_router";
import loan_router from "./presentation/http/routes/loan_router";
import misc_investment_router from "./presentation/http/routes/misc_investment_router";
import const_router from "./shared/constants/router/constant_router";

// =====================================================
// APP INITIALIZATION
// =====================================================

const app: Application = express();
const port = env.port || 5000;

// =====================================================
// GLOBAL MIDDLEWARE
// =====================================================

app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "http://localhost:3001",
      "http://localhost:3002",
      "https://dhanflow-frontend.vercel.app"
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
  }),
);

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// =====================================================
// ROUTES
// =====================================================

app.get("/health", async (_req: Request, res: Response) => {
  try {
    const client = await getClient();
    await client.db("admin").command({ ping: 1 });
    res.status(200).json({ status: "UP", database: "connected" });
  } catch {
    res.status(200).json({ status: "UP", database: "disconnected" });
  }
});

app.use(user_router);
app.use(auth_router);
app.use(lic_policy_router);
app.use(rent_property_router);
app.use(loan_router);
app.use(misc_investment_router);
app.use(const_router);

// =====================================================
// SERVER START
// =====================================================

if (!process.env.VERCEL) {
  const server = http.createServer(app);
  server.listen(port, () => {
    console.log(`🚀 Server running on http://localhost:${port}`);
  });
}

export default app;
module.exports = app;