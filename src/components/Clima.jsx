// src/components/Clima.jsx
import { useEffect, useState } from "react";
import getClima from "../data/clima";

export default function Clima() {
  const [times10, setTimes10] = useState([]);
  const [roundedTemps, setRoundedTemps] = useState([]);
  const [hourlyTimes, setHourlyTimes] = useState([]);
  const [hourlyTemps, setHourlyTemps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const lat = 3.4516, lon = -76.5320;
        const start = "2025-08-01";
        const end   = "2025-08-10";

        const { time, temperature } = await getClima(lat, lon, start, end);

        // --- Guarda también los horarios completos para el gráfico ---
        setHourlyTimes(time);
        setHourlyTemps(temperature);

        // --- Promedio diario de 24h y TOP 10 días ---
        const days = Math.floor(temperature.length / 24);
        const dailyAvg = Array.from({ length: days }, (_, d) => {
          const i = d * 24;
          const chunk = temperature.slice(i, i + 24);
          return chunk.reduce((a, b) => a + b, 0) / chunk.length;
        }).slice(0, 10);

        const dayTimes = Array.from({ length: dailyAvg.length }, (_, d) => time[d * 24]);
        const rounded = dailyAvg.map(t => Number(t.toFixed(1)));

        setTimes10(dayTimes);
        setRoundedTemps(rounded);
      } catch (e) {
        setErr(e.message || "Error desconocido");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <p className="muted">Cargando clima…</p>;
  if (err) return <p className="error">Error: {err}</p>;

  // Riesgo dinámico para la badge (referencia: 1er día)
  const refTemp = roundedTemps[0] ?? 0;
  const riskLevel = refTemp < 24 ? 0 : refTemp < 28 ? 1 : 2;
  const riskClass = ["riesgo-bajo","riesgo-medio","riesgo-alto"][riskLevel];
  const riskText  = ["Riesgo bajo","Riesgo medio","Riesgo alto"][riskLevel];
  const tipText   = riskLevel === 0 ? "💧 Hidrátate con 1 L de agua"
                   : riskLevel === 1 ? "🌤️ Limita exposición a 30–45 min"
                   : "⚠️ Evita mediodía y busca sombra/refugio";

return (
  <section className="card">
    {/* Header simple */}
    <div className="screen-header">
      <div>
        <h1 className="screen-title">Cali</h1>
        <p className="screen-sub">01/08/2025 – 10/08/2025</p>
      </div>
    </div>

    {/* Accesos rápidos */}
    <div className="quick-actions">
      <button className="qa-btn">Ruta fresca</button>
      <button className="qa-btn">Refugio cercano</button>
      <button className="qa-btn">Bajo techo</button>
    </div>

    {/* Card superior */}
    <div className="highlight">
      <h3>Mejor franja para salir</h3>
      <span className={`badge ${riskClass}`}>{riskText}</span>
      <p className="tip">{tipText}</p>
    </div>

    {/* Título + gráfico horario */}
    <h2 className="title">Plan del día (Cali)</h2>
    <HourlyChart times={hourlyTimes} temps={hourlyTemps} />

    {/* Lista de 10 días */}
    <ul className="list">
      {roundedTemps.map((t, i) => {
        const niceDate = new Date(times10[i]).toLocaleDateString("es-CO", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        });
        const risk =
          t < 24 ? "risk-0" :
          t < 28 ? "risk-1" : "risk-2";

        return (
          <li key={i} className="row">
            <span className="date">{niceDate}</span>
            <span className="sep">&mdash;</span>
            <span className={`temp ${risk}`}>{t}°C</span>
          </li>
        );
      })}
    </ul>
  </section>
);
}

/* === Gráfico horario simple (10:00–18:00) === */
function HourlyChart({ times, temps }) {
  if (!times.length || !temps.length) return null;

  // 1er día del rango
  const day0Times = times.slice(0, 24);
  const day0Temps = temps.slice(0, 24);

  // Tomamos horas 10..18 (inclusive)
  const startH = 10, endH = 18;
  const labels = [];
  const values = [];
  for (let h = startH; h <= endH; h++) {
    labels.push(`${h}:00`);
    values.push(day0Temps[h]);
  }

  // Para escalar barras: mínimo/máximo del tramo
  const min = Math.min(...values);
  const max = Math.max(...values);
  const scale = (v) => {
    if (max === min) return 40; // evita división por cero
    // altura en px (40–120)
    return 40 + ((v - min) / (max - min)) * 80;
  };

  const getBarClass = (t) => (t < 24 ? "risk-0" : t < 28 ? "risk-1" : "risk-2");

  return (
    <div className="chart">
      {values.map((v, i) => (
        <div key={i} className="bar-wrap">
          <div className={`bar ${getBarClass(v)}`} style={{ height: `${scale(v)}px` }} />
          <span className="bar-label">{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}
