import type { Express } from "express";
import { createServer, type Server } from "node:http";
import * as fs from "fs";
import * as path from "path";

export async function registerRoutes(app: Express): Promise<Server> {
  const simulationPath = path.resolve(
    process.cwd(),
    "server",
    "templates",
    "simulation.html"
  );

  app.get("/sim", (_req, res) => {
    if (!fs.existsSync(simulationPath)) {
      return res.status(404).send("Simulation not found");
    }
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.sendFile(simulationPath);
  });

  const httpServer = createServer(app);

  return httpServer;
}
