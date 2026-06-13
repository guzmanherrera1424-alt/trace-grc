import { useState } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import Dashboard from "./Dashboard";

function Auth() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [companyName, setCompanyName] = useState("");

  const navigate = useNavigate();

  const register = async () => {
    const res = await fetch("http://localhost:3001/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email,
        password,
        companyName
      })
    });

    const data = await res.json();

    if (data.success) {
      alert("✅ Empresa y usuario creados");
    } else {
      alert("❌ Error al registrar");
    }
  };

  const login = async () => {
    const res = await fetch("http://localhost:3001/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (data.success) {
      localStorage.setItem("user", JSON.stringify(data.user));
      navigate("/dashboard");
    } else {
      alert("❌ Credenciales incorrectas");
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>GRC Acceso 🔐</h1>

      <input
        placeholder="Empresa"
        onChange={(e) => setCompanyName(e.target.value)}
      />
      <br /><br />

      <input
        placeholder="Email"
        onChange={(e) => setEmail(e.target.value)}
      />
      <br /><br />

      <input
        type="password"
        placeholder="Password"
        onChange={(e) => setPassword(e.target.value)}
      />
      <br /><br />

      <button onClick={register}>Registrar empresa</button>
      <button onClick={login}>Entrar</button>
    </div>
  );
}

function App() {
  const user = localStorage.getItem("user");

  return (
    <Routes>
      <Route path="/" element={<Auth />} />
      <Route
        path="/dashboard"
        element={user ? <Dashboard /> : <Auth />}
      />
    </Routes>
  );
}

export default App;