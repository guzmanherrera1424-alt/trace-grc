import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

// ✅ GRÁFICAS
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  ArcElement
} from "chart.js";

import { Bar, Pie } from "react-chartjs-2";

ChartJS.register(
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  ArcElement
);

export default function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [audits, setAudits] = useState<any[]>([]);
  const [selectedAudit, setSelectedAudit] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("");

  const [risks, setRisks] = useState<any[]>([]);

  const [auditTitle, setAuditTitle] = useState("");
  const [riskTitle, setRiskTitle] = useState("");
  const [level, setLevel] = useState("MEDIO");

  const logout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const downloadPDF = () => {
    window.open("http://localhost:3001/report/pdf", "_blank");
  };

  const loadAudits = async () => {
    const res = await fetch("http://localhost:3001/audit");
    const data = await res.json();
    setAudits(data);
  };

  const loadRisks = async (auditId: string) => {
    if (!auditId) {
      setRisks([]);
      return;
    }

    const res = await fetch(`http://localhost:3001/risk/${auditId}`);
    const data = await res.json();
    setRisks(data);
  };

  const createAudit = async () => {
    await fetch("http://localhost:3001/audit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: auditTitle })
    });

    setAuditTitle("");
    loadAudits();
  };

  const createRisk = async () => {
    if (!selectedAudit) return;

    await fetch("http://localhost:3001/risk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: riskTitle,
        level,
        auditId: selectedAudit
      })
    });

    setRiskTitle("");
    loadRisks(selectedAudit);
  };

  useEffect(() => {
    loadAudits();
  }, []);

  // ✅ FILTRO AVANZADO
  const filteredRisks = risks.filter(r => {
    if (!selectedLevel) return true;
    return r.level === selectedLevel;
  });

  // ✅ KPIs DINÁMICOS
  const altos = filteredRisks.filter(r => r.level === "ALTO").length;
  const medios = filteredRisks.filter(r => r.level === "MEDIO").length;
  const bajos = filteredRisks.filter(r => r.level === "BAJO").length;

  // ✅ GRÁFICAS
  const barData = {
    labels: ["Altos", "Medios", "Bajos"],
    datasets: [{
      data: [altos, medios, bajos],
      backgroundColor: ["#EF4444", "#F59E0B", "#10B981"]
    }]
  };

  const pieData = {
    labels: ["Altos", "Medios", "Bajos"],
    datasets: [{
      data: [altos, medios, bajos],
      backgroundColor: ["#EF4444", "#F59E0B", "#10B981"]
    }]
  };

  return (
    <div style={{ display: "flex", height: "100vh", background: "#F9FAFB" }}>

      {/* Sidebar */}
      <div style={{
        width: "250px",
        background: "#1E3A8A",
        color: "white",
        padding: "20px"
      }}>
        <h2>TRACE GRC</h2>
        <p>Rol: {user.role}</p>

        <button onClick={logout} style={{
          marginTop: "20px",
          padding: "10px",
          width: "100%",
          background: "#EF4444",
          border: "none",
          color: "white"
        }}>
          Cerrar sesión
        </button>
      </div>

      {/* MAIN */}
      <div style={{ flex: 1, padding: "30px" }}>
        <h1 style={{ color: "#1E3A8A" }}>Dashboard Compliance ✅</h1>

        {/* ✅ FILTROS */}
        <div style={{ display: "flex", gap: "20px", marginBottom: "20px" }}>
          
          <select onChange={(e) => {
            setSelectedAudit(e.target.value);
            loadRisks(e.target.value);
          }}>
            <option value="">Auditoría</option>
            {audits.map(a => (
              <option key={a.id} value={a.id}>{a.title}</option>
            ))}
          </select>

          <select onChange={(e) => setSelectedLevel(e.target.value)}>
            <option value="">Nivel</option>
            <option value="ALTO">ALTO</option>
            <option value="MEDIO">MEDIO</option>
            <option value="BAJO">BAJO</option>
          </select>

        </div>

        {/* KPIs */}
        <div style={{ display: "flex", gap: "20px", marginBottom: "30px" }}>
          <div style={{ background: "#EF4444", color: "white", padding: "20px" }}>
            <h3>Altos</h3>
            <p>{altos}</p>
          </div>

          <div style={{ background: "#F59E0B", color: "white", padding: "20px" }}>
            <h3>Medios</h3>
            <p>{medios}</p>
          </div>

          <div style={{ background: "#10B981", color: "white", padding: "20px" }}>
            <h3>Bajos</h3>
            <p>{bajos}</p>
          </div>
        </div>

        {/* PDF */}
        {user.role === "ADMIN" && (
          <button onClick={downloadPDF}>Descargar PDF 📄</button>
        )}

        {/* GRÁFICAS */}
        <div style={{ display: "flex", gap: "40px", marginTop: "30px" }}>
          <div style={{ width: "500px" }}>
            <Bar data={barData} />
          </div>

          <div style={{ width: "300px" }}>
            <Pie data={pieData} />
          </div>
        </div>

        {/* LISTA DE RIESGOS */}
        <h2 style={{ marginTop: "40px" }}>Riesgos filtrados</h2>
        <ul>
          {filteredRisks.map(r => (
            <li key={r.id}>
              {r.title} - <b>{r.level}</b>
            </li>
          ))}
        </ul>

      </div>
    </div>
  );
}
