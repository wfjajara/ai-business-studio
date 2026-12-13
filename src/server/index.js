import Fastify from "fastify";
import { randomUUID } from "node:crypto";
import { pathToFileURL } from "node:url";
import { createDb, defaultDatabasePath } from "./database.js";

export function createApp(database, options = {}) {
  const app = Fastify({ logger: options.logger ?? true });

  const insertWorkspace = database.prepare(`
  INSERT INTO workspaces
    (id, name, description, type, status, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

  const listWorkspaces = database.prepare(`
  SELECT * FROM workspaces ORDER BY created_at DESC
`);

  const getWorkspace = database.prepare(`
  SELECT * FROM workspaces WHERE id = ?
`);

  const updateWorkspace = database.prepare(`
  UPDATE workspaces
  SET name = ?, description = ?, type = ?, updated_at = ?
  WHERE id = ?
`);

  app.get("/api/health", async () => ({
    status: "online",
    application: "AI Business Studio",
    mode: "local"
  }));

  app.get("/api/workspaces", async () => ({
    workspaces: listWorkspaces.all()
  }));

  app.get("/api/workspaces/:id", async (request, reply) => {
    const workspace = getWorkspace.get(request.params.id);

    if (!workspace) {
      return reply.code(404).send({
        error: "Workspace não encontrado."
      });
    }

    return { workspace };
  });

  app.post("/api/workspaces", async (request, reply) => {
    const body = request.body ?? {};
    const name = typeof body.name === "string" ? body.name.trim() : "";

    if (!name) {
      return reply.code(400).send({
        error: "O nome do Workspace é obrigatório."
      });
    }

    const description =
      typeof body.description === "string" ? body.description.trim() : "";

    const type =
      typeof body.type === "string" && body.type.trim()
        ? body.type.trim()
        : "general";

    const now = new Date().toISOString();

    const workspace = {
      id: randomUUID(),
      name,
      description,
      type,
      status: "active",
      created_at: now,
      updated_at: now
    };

    insertWorkspace.run(
      workspace.id,
      workspace.name,
      workspace.description,
      workspace.type,
      workspace.status,
      workspace.created_at,
      workspace.updated_at
    );

    return reply.code(201).send({ workspace });
  });

  app.put("/api/workspaces/:id", async (request, reply) => {
    const id = request.params.id;
    const existing = getWorkspace.get(id);

    if (!existing) {
      return reply.code(404).send({
        error: "Workspace não encontrado."
      });
    }

    const body = request.body ?? {};
    const name = typeof body.name === "string" ? body.name.trim() : "";

    if (!name) {
      return reply.code(400).send({
        error: "O nome do Workspace é obrigatório."
      });
    }

    const description =
      typeof body.description === "string"
        ? body.description.trim()
        : existing.description;

    const type =
      typeof body.type === "string" && body.type.trim()
        ? body.type.trim()
        : existing.type;

    const updatedAt = new Date().toISOString();

    updateWorkspace.run(name, description, type, updatedAt, id);

    return {
      workspace: getWorkspace.get(id)
    };
  });

  return app;
}

const isMainModule =
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMainModule) {
  const db = createDb();
  console.log("Banco de dados local inicializado:", defaultDatabasePath);
  const app = createApp(db);

  try {
    await app.listen({ host: "127.0.0.1", port: 3001 });
  } catch (error) {
    app.log.error(error);
    process.exit(1);
  }
}
