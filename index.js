import Fastify from "fastify";

const app = Fastify({ logger: true });

app.get("/api/health", async () => ({
  status: "online",
  application: "AI Business Studio",
  mode: "local"
}));

try {
  await app.listen({ host: "127.0.0.1", port: 3001 });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
