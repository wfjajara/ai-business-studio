
import { useEffect, useState } from "react";

type Workspace = {
  id: string;
  name: string;
  description: string;
  type: string;
  status: string;
  created_at: string;
  updated_at: string;
};

export default function App() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [selected, setSelected] = useState<Workspace | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState("general");
  const [status, setStatus] = useState("Carregando Workspaces...");
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);

  async function loadWorkspaces() {
    try {
      const response = await fetch("/api/workspaces");
      if (!response.ok) throw new Error("Falha ao consultar Workspaces");

      const data = await response.json();
      setWorkspaces(data.workspaces);
      setStatus("Ambiente local conectado");
    } catch {
      setStatus("Não foi possível carregar os Workspaces");
    }
  }

  useEffect(() => {
    loadWorkspaces();
  }, []);

  function clearForm() {
    setName("");
    setDescription("");
    setType("general");
    setEditing(false);
  }

  async function createWorkspace(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) return;

    setLoading(true);

    try {
      const response = await fetch("/api/workspaces", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description, type })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Falha ao criar Workspace");

      clearForm();
      setSelected(data.workspace);
      await loadWorkspaces();
      setStatus("Workspace criado com sucesso");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Erro inesperado");
    } finally {
      setLoading(false);
    }
  }

  async function openWorkspace(id: string) {
    try {
      const response = await fetch(`/api/workspaces/${id}`);
      if (!response.ok) throw new Error("Workspace não encontrado");

      const data = await response.json();
      setSelected(data.workspace);
      setEditing(false);
    } catch {
      setStatus("Não foi possível consultar o Workspace");
    }
  }

  function startEditing() {
    if (!selected) return;

    setName(selected.name);
    setDescription(selected.description);
    setType(selected.type);
    setEditing(true);
  }

  async function updateWorkspace(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || !name.trim()) return;

    setLoading(true);

    try {
      const response = await fetch(`/api/workspaces/${selected.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description, type })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Falha ao atualizar Workspace");

      setSelected(data.workspace);
      clearForm();
      await loadWorkspaces();
      setStatus("Workspace atualizado com sucesso");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Erro inesperado");
    } finally {
      setLoading(false);
    }
  }

  const pageStyle: React.CSSProperties = {
    minHeight: "100vh",
    background: "#0b1220",
    color: "#e5eaf3",
    fontFamily: "Segoe UI, sans-serif",
    padding: "36px 20px"
  };

  const panelStyle: React.CSSProperties = {
    background: "#142036",
    border: "1px solid #293951",
    borderRadius: 14,
    padding: 22
  };

  const fieldStyle: React.CSSProperties = {
    width: "100%",
    padding: 12,
    marginTop: 7,
    marginBottom: 15,
    borderRadius: 8,
    border: "1px solid #40516a",
    background: "#0b1629",
    color: "#ffffff",
    boxSizing: "border-box"
  };

  const secondaryButtonStyle: React.CSSProperties = {
    padding: "9px 14px",
    borderRadius: 7,
    border: "1px solid #40516a",
    background: "#1c2d48",
    color: "white",
    cursor: "pointer"
  };

  return (
    <main style={pageStyle}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <header style={{ marginBottom: 32 }}>
          <p style={{ color: "#7da9ff", letterSpacing: 2 }}>
            AIO DIGITAL OFFICE
          </p>
          <h1 style={{ fontSize: 32, marginBottom: 8 }}>
            AI Business Studio
          </h1>
          <p style={{ color: "#9eacc1" }}>
            Ambiente local de construção e gestão de negócios.
          </p>
          <p style={{ color: "#7ed6a5", fontSize: 13 }}>
            ● {status}
          </p>
        </header>

        <section
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: 22
          }}
        >
          <div style={panelStyle}>
            <h2>Novo Workspace</h2>
            <p style={{ color: "#9eacc1", fontSize: 14 }}>
              Crie um ambiente independente para organizar um negócio.
            </p>

            <form onSubmit={createWorkspace}>
              <label htmlFor="workspace-name">Nome *</label>
              <input
                id="workspace-name"
                style={fieldStyle}
                value={name}
                onChange={event => setName(event.target.value)}
                placeholder="Nome do negócio ou iniciativa"
                required
              />

              <label htmlFor="workspace-description">Descrição</label>
              <textarea
                id="workspace-description"
                style={{ ...fieldStyle, minHeight: 90 }}
                value={description}
                onChange={event => setDescription(event.target.value)}
                placeholder="Descreva o objetivo deste Workspace"
              />

              <label htmlFor="workspace-type">Tipo</label>
              <select
                id="workspace-type"
                style={fieldStyle}
                value={type}
                onChange={event => setType(event.target.value)}
              >
                <option value="general">Geral</option>
                <option value="startup">Startup</option>
                <option value="business">Empresa existente</option>
                <option value="project">Projeto</option>
              </select>

              <button
                type="submit"
                disabled={loading}
                style={{
                  width: "100%",
                  padding: 13,
                  border: 0,
                  borderRadius: 8,
                  background: "#3478f6",
                  color: "white",
                  fontWeight: 600,
                  cursor: "pointer"
                }}
              >
                {loading ? "Criando..." : "Criar Workspace"}
              </button>
            </form>
          </div>

          <div style={panelStyle}>
            <h2>Meus Workspaces</h2>
            <p style={{ color: "#9eacc1", fontSize: 14 }}>
              {workspaces.length} ambiente(s) cadastrado(s).
            </p>

            <button
              type="button"
              onClick={loadWorkspaces}
              style={{ ...secondaryButtonStyle, marginBottom: 15 }}
            >
              Atualizar lista
            </button>

            {workspaces.length === 0 ? (
              <p style={{ color: "#9eacc1" }}>
                Nenhum Workspace cadastrado.
              </p>
            ) : (
              <div>
                {workspaces.map(workspace => (
                  <button
                    key={workspace.id}
                    type="button"
                    onClick={() => openWorkspace(workspace.id)}
                    style={{
                      display: "block",
                      width: "100%",
                      textAlign: "left",
                      padding: 14,
                      marginBottom: 10,
                      borderRadius: 9,
                      border: "1px solid #354862",
                      background: "#0e1a2d",
                      color: "white",
                      cursor: "pointer"
                    }}
                  >
                    <strong>{workspace.name}</strong>
                    <span
                      style={{
                        display: "block",
                        color: "#8fa2bc",
                        fontSize: 12,
                        marginTop: 5
                      }}
                    >
                      {workspace.type} · {workspace.status}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {selected && (
          <section style={{ ...panelStyle, marginTop: 22 }}>
            {editing ? (
              <>
                <h2>Editar Workspace</h2>
                <form onSubmit={updateWorkspace}>
                  <label htmlFor="edit-name">Nome *</label>
                  <input
                    id="edit-name"
                    style={fieldStyle}
                    value={name}
                    onChange={event => setName(event.target.value)}
                    required
                  />

                  <label htmlFor="edit-description">Descrição</label>
                  <textarea
                    id="edit-description"
                    style={{ ...fieldStyle, minHeight: 90 }}
                    value={description}
                    onChange={event => setDescription(event.target.value)}
                  />

                  <label htmlFor="edit-type">Tipo</label>
                  <select
                    id="edit-type"
                    style={fieldStyle}
                    value={type}
                    onChange={event => setType(event.target.value)}
                  >
                    <option value="general">Geral</option>
                    <option value="startup">Startup</option>
                    <option value="business">Empresa existente</option>
                    <option value="project">Projeto</option>
                  </select>

                  <button
                    type="submit"
                    disabled={loading}
                    style={{
                      padding: 12,
                      marginRight: 10,
                      border: 0,
                      borderRadius: 7,
                      background: "#3478f6",
                      color: "white",
                      fontWeight: 600,
                      cursor: "pointer"
                    }}
                  >
                    {loading ? "Salvando..." : "Salvar alterações"}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      clearForm();
                      setStatus("Edição cancelada");
                    }}
                    style={secondaryButtonStyle}
                  >
                    Cancelar
                  </button>
                </form>
              </>
            ) : (
              <>
                <h2>Detalhes do Workspace</h2>
                <h3>{selected.name}</h3>
                <p>{selected.description || "Sem descrição."}</p>
                <p>Tipo: {selected.type}</p>
                <p>Status: {selected.status}</p>
                <p style={{ color: "#8fa2bc", fontSize: 12 }}>
                  ID: {selected.id}
                </p>

                <button
                  type="button"
                  onClick={startEditing}
                  style={{
                    padding: 10,
                    marginRight: 10,
                    border: 0,
                    borderRadius: 7,
                    background: "#3478f6",
                    color: "white",
                    cursor: "pointer"
                  }}
                >
                  Editar Workspace
                </button>

                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  style={secondaryButtonStyle}
                >
                  Fechar detalhes
                </button>
              </>
            )}
          </section>
        )}

        <footer style={{ marginTop: 35, color: "#71829b", fontSize: 12 }}>
          AI Business Studio · MVP local · Execução no Windows
        </footer>
      </div>
    </main>
  );
}
