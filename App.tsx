import { useEffect, useState } from "react";

export default function App() {
  const [status, setStatus] = useState("Verificando servidor local...");

  useEffect(() => {
    fetch("/api/health")
      .then(r => {
        if (!r.ok) throw new Error("API indisponÃ­vel");
        return r.json();
      })
      .then(data => setStatus(`Servidor ${data.status}`))
      .catch(() => setStatus("Servidor aguardando inicializaÃ§Ã£o"));
  }, []);

  return (
    <main style={{
      fontFamily: "Segoe UI, sans-serif",
      maxWidth: 900,
      margin: "80px auto",
      padding: 24,
      color: "#e8edf5",
      background: "#111c30",
      borderRadius: 18
    }}>
      <p>AI BUSINESS STUDIO</p>
      <h1>Seu ambiente de construÃ§Ã£o de negÃ³cios</h1>
      <h2>MVP local â€” primeiro marco</h2>
      <p>Estrutura inicial do produto em preparaÃ§Ã£o.</p>
      <p>{status}</p>
      <small>ExecuÃ§Ã£o local no Windows.</small>
    </main>
  );
}
