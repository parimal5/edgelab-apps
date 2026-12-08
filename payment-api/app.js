"use strict";

const os = require("node:os");
const { performance } = require("node:perf_hooks");
const express = require("express");

const application = "payment-api";
const instanceId = process.env.INSTANCE_ID || os.hostname();
const responseDelayMs = Number(process.env.RESPONSE_DELAY_MS ?? 0);
const port = Number(process.env.PORT ?? 3000);

if (!Number.isSafeInteger(responseDelayMs) || responseDelayMs < 0) {
  throw new Error("RESPONSE_DELAY_MS must be a non-negative integer");
}

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535");
}

const app = express();

app.use((req, res, next) => {
  const startedAt = performance.now();
  let delayTimer;

  res.on("finish", () => {
    console.log(JSON.stringify({
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      durationMs: Number((performance.now() - startedAt).toFixed(2)),
    }));
  });

  res.on("close", () => clearTimeout(delayTimer));
  delayTimer = setTimeout(next, responseDelayMs);
});

app.get("/", (_req, res) => {
  res.json({
    application,
    instanceId,
    message: "Payment API is running",
    endpoints: ["/health", "/ready", "/payments"],
  });
});

app.get("/health", (_req, res) => {
  res.json({ application, instanceId, message: "Liveness check passed" });
});

app.get("/ready", (_req, res) => {
  res.json({ application, instanceId, message: "Application is ready" });
});

app.get("/payments", (_req, res) => {
  res.json({ application, instanceId, message: "Payment list", payments: [] });
});

app.use((_req, res) => {
  res.status(404).json({ application, instanceId, message: "Not found" });
});

app.use((err, _req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  res.status(500).json({ application, instanceId, message: "Internal server error" });
});

const server = app.listen(port, "0.0.0.0", () => {
  console.log(`${application} listening on 0.0.0.0:${port} (instance ${instanceId})`);
});

let shuttingDown = false;
process.on("SIGTERM", () => {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`${application} received SIGTERM; shutting down`);
  server.close((err) => {
    if (err) {
      console.error("Graceful shutdown failed", err);
      process.exitCode = 1;
    }
  });
});
