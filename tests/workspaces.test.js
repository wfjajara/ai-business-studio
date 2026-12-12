import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createDb } from "../src/server/database.js";
import { createApp } from "../src/server/index.js";

let app;
let db;
let tempDirectory;
let createdId;

beforeAll(() => {
  tempDirectory = mkdtempSync(path.join(tmpdir(), "abs-test-"));
  db = createDb(path.join(tempDirectory, "test.db"));
  app = createApp(db, { logger: false });
});

afterAll(async () => {
  await app.close();
  db.close();
  rmSync(tempDirectory, { recursive: true, force: true });
});

describe("GET /api/health", () => {
  it("responde online em modo local", async () => {
    const response = await app.inject({ method: "GET", url: "/api/health" });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      status: "online",
      application: "AI Business Studio",
      mode: "local"
    });
  });
});

describe("CRUD de Workspaces", () => {
  it("POST cria workspace com trim e status active (201)", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/workspaces",
      payload: {
        name: "  Workspace de Teste  ",
        description: "  descricao de teste  ",
        type: " project "
      }
    });

    expect(response.statusCode).toBe(201);

    const body = response.json();
    createdId = body.workspace.id;

    expect(body.workspace.name).toBe("Workspace de Teste");
    expect(body.workspace.description).toBe("descricao de teste");
    expect(body.workspace.type).toBe("project");
    expect(body.workspace.status).toBe("active");
    expect(body.workspace.created_at).toBe(body.workspace.updated_at);
  });

  it("POST sem nome retorna 400", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/workspaces",
      payload: { name: "   ", description: "invalido", type: "project" }
    });

    expect(response.statusCode).toBe(400);
    expect(response.json().error).toBe(
      "O nome do Workspace é obrigatório."
    );
  });

  it("GET lista o workspace criado", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/workspaces"
    });

    expect(response.statusCode).toBe(200);
    const ids = response.json().workspaces.map((w) => w.id);
    expect(ids).toContain(createdId);
  });

  it("GET por id retorna o workspace", async () => {
    const response = await app.inject({
      method: "GET",
      url: `/api/workspaces/${createdId}`
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().workspace.id).toBe(createdId);
  });

  it("GET id inexistente retorna 404", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/api/workspaces/00000000-0000-0000-0000-000000000000"
    });

    expect(response.statusCode).toBe(404);
    expect(response.json().error).toBe("Workspace não encontrado.");
  });

  it("PUT atualiza nome/descricao/tipo preservando id e status", async () => {
    const response = await app.inject({
      method: "PUT",
      url: `/api/workspaces/${createdId}`,
      payload: {
        name: "Workspace Atualizado",
        description: "descricao atualizada",
        type: "study"
      }
    });

    expect(response.statusCode).toBe(200);

    const workspace = response.json().workspace;
    expect(workspace.id).toBe(createdId);
    expect(workspace.name).toBe("Workspace Atualizado");
    expect(workspace.description).toBe("descricao atualizada");
    expect(workspace.type).toBe("study");
    expect(workspace.status).toBe("active");
  });

  it("PUT sem nome retorna 400", async () => {
    const response = await app.inject({
      method: "PUT",
      url: `/api/workspaces/${createdId}`,
      payload: { name: "" }
    });

    expect(response.statusCode).toBe(400);
  });

  it("PUT id inexistente retorna 404", async () => {
    const response = await app.inject({
      method: "PUT",
      url: "/api/workspaces/00000000-0000-0000-0000-000000000000",
      payload: { name: "Valido", description: "x", type: "project" }
    });

    expect(response.statusCode).toBe(404);
  });
});
