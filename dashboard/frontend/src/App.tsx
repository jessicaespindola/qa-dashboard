import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, RadialBar, RadialBarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api, type Overview, type SystemMap, type TestExecution } from "./api";
import { DocumentacaoTab } from "./components/DocumentacaoTab";
import { FerramentasTab } from "./components/FerramentasTab";
import { MobileSpace } from "./components/MobileSpace";

type TabId = "web" | "mobile" | "ferramentas" | "documentacao";

const CHART_TOOLTIP_STYLE = {
  background: "#0b1224",
  border: "1px solid #475569",
  borderRadius: 10,
  color: "#f8fafc",
};

function coverageColor(value: number): string {
  if (value >= 80) return "#10b981";
  if (value >= 50) return "#f59e0b";
  return "#ef4444";
}

function priorityClass(prioridade: string): string {
  if (prioridade === "Alta") return "prio-alta";
  if (prioridade === "Média") return "prio-media";
  return "prio-baixa";
}

const SOURCE_LABEL: Record<Overview["source"], string> = {
  exemplo: "Exemplo",
  vazio: "Vazio",
  sigmamd: "SigmaMD",
};

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>("web");
  const [overview, setOverview] = useState<Overview | null>(null);
  const [systems, setSystems] = useState<SystemMap[]>([]);
  const [hint, setHint] = useState("");
  const [loadError, setLoadError] = useState("");
  const [expandedSystems, setExpandedSystems] = useState<Set<string>>(new Set());
  const [expandedModule, setExpandedModule] = useState<string | null>(null);
  const [runningTest, setRunningTest] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, TestExecution>>({});

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [overviewResponse, systemsResponse] = await Promise.all([
          api.get<Overview>("/api/metrics/overview"),
          api.get<{ hint: string; systems: SystemMap[] }>("/api/systems"),
        ]);
        if (cancelled) return;
        setOverview(overviewResponse.data);
        setSystems(systemsResponse.data.systems);
        setHint(systemsResponse.data.hint);
        setExpandedSystems(new Set(systemsResponse.data.systems.map((system) => system.id)));
        const firstModule = systemsResponse.data.systems[0]?.modulos[0];
        setExpandedModule(firstModule ? `${systemsResponse.data.systems[0].id}:${firstModule.grupo}` : null);
      } catch {
        if (!cancelled) {
          setLoadError("Não foi possível falar com o backend em http://localhost:4100.");
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const runTest = async (systemId: string, testId: string) => {
    const key = `${systemId}:${testId}`;
    setRunningTest(key);
    try {
      const { data } = await api.post<TestExecution>(`/api/execute/${systemId}/test/${testId}`);
      setTestResults((current) => ({ ...current, [key]: data }));
    } catch {
      setTestResults((current) => ({
        ...current,
        [key]: { testId, success: false, duration: 0, error: "Falha ao chamar /api/execute." },
      }));
    } finally {
      setRunningTest(null);
    }
  };

  if (loadError) {
    return <div className="loading">{loadError}</div>;
  }

  if (!overview) {
    return <div className="loading">Carregando dashboard...</div>;
  }

  const gaugeData = [
    { name: "Atual", value: overview.coberturaAtual, fill: coverageColor(overview.coberturaAtual) },
    { name: "Restante", value: Math.max(overview.metaCobertura - overview.coberturaAtual, 0), fill: "#1e293b" },
  ];

  return (
    <main className="page">
      <header className="header">
        <div>
          <h1>QA Dashboard</h1>
          <p>Web e mobile em espaços separados, mais facilitadores e documentação.</p>
        </div>
        <span className="badge-live">fonte: {SOURCE_LABEL[overview.source]}</span>
      </header>

      <section className="tabs">
        <button className={`tabBtn ${activeTab === "web" ? "tabBtnActive" : ""}`} type="button" onClick={() => setActiveTab("web")}>Dashboard Web</button>
        <button className={`tabBtn ${activeTab === "mobile" ? "tabBtnActive" : ""}`} type="button" onClick={() => setActiveTab("mobile")}>Dashboard Mobile</button>
        <button className={`tabBtn ${activeTab === "ferramentas" ? "tabBtnActive" : ""}`} type="button" onClick={() => setActiveTab("ferramentas")}>Ferramentas / Facilitadores</button>
        <button className={`tabBtn ${activeTab === "documentacao" ? "tabBtnActive" : ""}`} type="button" onClick={() => setActiveTab("documentacao")}>Documentação</button>
      </section>

      {activeTab === "web" && (
        <>
          <section className="exampleCallout">
            <strong>Espaço web.</strong>
            <p>
              Esta aba chama <code>GET /api/metrics/overview</code> e <code>GET /api/systems</code>.
              O mobile fica na aba ao lado e usa outras rotas. Hoje a fonte é <code>{overview.source}</code>.
            </p>
            {hint && <p>{hint}</p>}
          </section>

          <section className="topRow">
            <article className="gaugeCard">
              <h2>Cobertura geral</h2>
              <div className="gaugeWrap">
                <RadialBarChart width={240} height={140} cx={120} cy={135} innerRadius={75} outerRadius={108} startAngle={180} endAngle={0} data={gaugeData}>
                  <RadialBar dataKey="value" cornerRadius={8} />
                </RadialBarChart>
                <div className="gaugeLabel" style={{ color: coverageColor(overview.coberturaAtual) }}>{overview.coberturaAtual}%</div>
              </div>
              <p className="gaugeSubtitle">{overview.totalAutomatizadas}/{overview.totalFuncionalidades} funcionalidades · meta {overview.metaCobertura}%</p>
            </article>
            <div className="kpis">
              <article className="kpi info"><span className="kpiIcon">✓</span><div><h3>Taxa de sucesso</h3><strong>{overview.taxaSucesso}%</strong></div></article>
              <article className="kpi warn"><span className="kpiIcon">⏱</span><div><h3>Horas investidas</h3><strong>{overview.horasInvestidas}h</strong></div></article>
              <article className="kpi bad"><span className="kpiIcon">•</span><div><h3>Defeitos</h3><strong>{overview.defeitosEncontrados}</strong></div></article>
              <article className="kpi good"><span className="kpiIcon">#</span><div><h3>Funcionalidades mapeadas</h3><strong>{overview.totalFuncionalidades}</strong></div></article>
            </div>
          </section>

          <section className="chartCard">
            <h2>Cobertura por sistema</h2>
            <p className="subtitle">Cada barra é um item de <code>loadSystems()</code>. Sem sistemas, o gráfico fica vazio.</p>
            {systems.length === 0 ? (
              <div className="systemEmpty">Nenhum sistema carregado. CATALOG_SOURCE está em &quot;vazio&quot;, ou discoverSigmaMd() ainda retorna [].</div>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={systems} barSize={36}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="label" tick={{ fill: "#94a3b8", fontSize: 13 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: "#94a3b8" }} unit="%" />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} formatter={(value: number) => [`${value}%`, "Cobertura"]} />
                  <Bar dataKey="cobertura" radius={[10, 10, 0, 0]}>
                    {systems.map((system) => <Cell key={system.id} fill="#6366f1" />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </section>

          {systems.map((system) => {
            const systemOpen = expandedSystems.has(system.id);
            return (
              <section key={system.id} className="chartCard systemCard">
                <div
                  className="systemHeader systemHeaderClickable"
                  role="button"
                  tabIndex={0}
                  onClick={() => setExpandedSystems((current) => {
                    const next = new Set(current);
                    if (next.has(system.id)) next.delete(system.id);
                    else next.add(system.id);
                    return next;
                  })}
                >
                  <div>
                    <h2>Mapa de funcionalidades — {system.label}</h2>
                    <p className="subtitle">{system.entidade} · {system.contexto} · {system.totalAutomatizadas}/{system.totalFuncionalidades} automatizadas</p>
                  </div>
                  <div className="moduloStats">
                    <span className="systemBadge" style={{ color: coverageColor(system.cobertura) }}>{system.cobertura}%</span>
                    <span className="chevron">{systemOpen ? "▲" : "▼"}</span>
                  </div>
                </div>

                {systemOpen && system.modulos.length === 0 && (
                  <div className="systemEmpty">Nenhum módulo neste sistema.</div>
                )}

                {systemOpen && system.modulos.map((modulo) => {
                  const moduleKey = `${system.id}:${modulo.grupo}`;
                  const moduleOpen = expandedModule === moduleKey;
                  const moduleCoverage = modulo.total === 0 ? 0 : Math.round((modulo.automatizadas / modulo.total) * 100);
                  return (
                    <div key={moduleKey} className="moduloBlock">
                      <div
                        className="moduloHeader"
                        role="button"
                        tabIndex={0}
                        onClick={() => setExpandedModule(moduleOpen ? null : moduleKey)}
                      >
                        <span className="moduloName">{modulo.modulo}</span>
                        <div className="moduloStats">
                          <span className="moduloBadge">{modulo.automatizadas}/{modulo.total}</span>
                          <div className="progressBar">
                            <div className="progressFill" style={{ width: `${moduleCoverage}%`, background: coverageColor(moduleCoverage) }} />
                          </div>
                          <span className="chevron">{moduleOpen ? "▲" : "▼"}</span>
                        </div>
                      </div>
                      {moduleOpen && (
                        <table className="funcTable">
                          <thead>
                            <tr>
                              <th>ID</th>
                              <th>Funcionalidade</th>
                              <th>Tipo</th>
                              <th>Prioridade</th>
                              <th>Automatizada</th>
                              <th>Executar</th>
                            </tr>
                          </thead>
                          <tbody>
                            {modulo.funcionalidades.map((funcionalidade) => {
                              const resultKey = `${system.id}:${funcionalidade.id}`;
                              const result = testResults[resultKey];
                              return (
                                <tr key={funcionalidade.id}>
                                  <td className="tdMono">{funcionalidade.id}</td>
                                  <td>{funcionalidade.nome}</td>
                                  <td><span className="tag">{funcionalidade.tipo}</span></td>
                                  <td><span className={`prioTag ${priorityClass(funcionalidade.prioridade)}`}>{funcionalidade.prioridade}</span></td>
                                  <td>
                                    {funcionalidade.automatizada
                                      ? <span className="statusChip statusChipOk">Sim</span>
                                      : <span className="statusChip statusChipWarn">Não</span>}
                                  </td>
                                  <td>
                                    <button
                                      className="btnPlay"
                                      type="button"
                                      disabled={!funcionalidade.automatizada || runningTest === resultKey}
                                      title={funcionalidade.automatizada ? "Chama POST /api/execute" : "Funcionalidade ainda sem teste"}
                                      onClick={() => void runTest(system.id, funcionalidade.id)}
                                    >
                                      {runningTest === resultKey ? "…" : "▶"}
                                    </button>
                                    {result?.error && <p className="rowHint">{result.error}</p>}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      )}
                    </div>
                  );
                })}
              </section>
            );
          })}
        </>
      )}

      {activeTab === "mobile" && <MobileSpace />}
      {activeTab === "ferramentas" && <FerramentasTab />}
      {activeTab === "documentacao" && <DocumentacaoTab />}
    </main>
  );
}
