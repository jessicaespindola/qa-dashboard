import { useEffect, useRef, useState } from "react";
import { api, type MobileDevice, type Overview, type SystemMap, type TestExecution } from "../api";

type InstallFeedback = {
  ok: boolean;
  message: string;
};

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function isApk(file: File): boolean {
  return file.name.toLowerCase().endsWith(".apk");
}

export function MobileSpace() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [devices, setDevices] = useState<MobileDevice[]>([]);
  const [systems, setSystems] = useState<SystemMap[]>([]);
  const [hint, setHint] = useState("");
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);
  const [runningTest, setRunningTest] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, TestExecution>>({});
  const [loadError, setLoadError] = useState("");
  const [apkFile, setApkFile] = useState<File | null>(null);
  const [apkError, setApkError] = useState("");
  const [draggingApk, setDraggingApk] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [installFeedback, setInstallFeedback] = useState<InstallFeedback | null>(null);
  const apkInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [overviewResponse, devicesResponse, systemsResponse] = await Promise.all([
          api.get<Overview>("/api/mobile/overview"),
          api.get<{ hint: string; devices: MobileDevice[] }>("/api/mobile/devices"),
          api.get<{ systems: SystemMap[] }>("/api/mobile/systems"),
        ]);
        if (cancelled) return;
        setOverview(overviewResponse.data);
        setDevices(devicesResponse.data.devices);
        setHint(devicesResponse.data.hint);
        setSystems(systemsResponse.data.systems);
        setSelectedDeviceId(devicesResponse.data.devices[0]?.id ?? null);
        setApkFile(null);
        setInstallFeedback(null);
      } catch {
        if (!cancelled) {
          setLoadError("Não foi possível carregar o espaço mobile.");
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
      const { data } = await api.post<TestExecution>(`/api/mobile/execute/${systemId}/test/${testId}`);
      setTestResults((current) => ({ ...current, [key]: data }));
    } catch {
      setTestResults((current) => ({
        ...current,
        [key]: { testId, success: false, duration: 0, error: "Falha ao chamar /api/mobile/execute." },
      }));
    } finally {
      setRunningTest(null);
    }
  };

  if (loadError) {
    return <div className="systemEmpty">{loadError}</div>;
  }

  if (!overview) {
    return <div className="systemEmpty">Carregando espaço mobile...</div>;
  }

  const takeApk = (file: File | undefined) => {
    setInstallFeedback(null);
    if (!file) return;
    if (!isApk(file)) {
      setApkFile(null);
      setApkError("Solte um arquivo .apk.");
      return;
    }
    setApkError("");
    setApkFile(file);
  };

  const installApk = async () => {
    if (!apkFile || !selectedDeviceId) return;
    setInstalling(true);
    setInstallFeedback(null);
    try {
      const body = new FormData();
      body.append("apk", apkFile);
      const { data } = await api.post<{ installed: boolean; message: string }>(
        `/api/mobile/devices/${selectedDeviceId}/install`,
        body,
      );
      setInstallFeedback({ ok: data.installed, message: data.message });
    } catch {
      setInstallFeedback({ ok: false, message: "Não foi possível enviar o APK." });
    } finally {
      setInstalling(false);
    }
  };

  const selectedDevice = devices.find((device) => device.id === selectedDeviceId) ?? null;

  return (
    <>
      <section className="exampleCallout">
        <strong>Espaço mobile, separado do web.</strong>
        <p>
          Esta aba chama <code>GET /api/mobile/devices</code>, <code>GET /api/mobile/overview</code> e <code>GET /api/mobile/systems</code>.
          A suíte web continua em <code>/api/systems</code>. O aparelho de exemplo está desconectado: a tela entra quando o Appium for ligado.
        </p>
        {hint && <p>{hint}</p>}
      </section>

      <section className="mobileLayout">
        <article className="deviceStage">
          <h2>Aparelho</h2>
          {devices.length === 0 ? (
            <div className="systemEmpty">Nenhum aparelho. Preencha EXAMPLE_MOBILE_DEVICES.</div>
          ) : (
            <div className="deviceList">
              {devices.map((device) => (
                <button
                  key={device.id}
                  type="button"
                  className={`deviceChip ${device.id === selectedDeviceId ? "deviceChipActive" : ""}`}
                  onClick={() => {
                    setSelectedDeviceId(device.id);
                    setApkFile(null);
                    setApkError("");
                    setInstallFeedback(null);
                  }}
                >
                  {device.nome}
                </button>
              ))}
            </div>
          )}
          <div className="phoneFrame" aria-label="Tela do aparelho">
            <div
              className={`phoneScreen ${draggingApk ? "phoneScreenDragging" : ""}`}
              onDragEnter={(event) => {
                event.preventDefault();
                setDraggingApk(true);
              }}
              onDragOver={(event) => {
                event.preventDefault();
                setDraggingApk(true);
              }}
              onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                  setDraggingApk(false);
                }
              }}
              onDrop={(event) => {
                event.preventDefault();
                setDraggingApk(false);
                takeApk(event.dataTransfer.files[0]);
              }}
            >
              <strong>{selectedDevice ? selectedDevice.nome : "Sem aparelho"}</strong>
              <span>{selectedDevice ? `${selectedDevice.plataforma} ${selectedDevice.versao}` : ""}</span>
              <span className="statusChip statusChipWarn">{selectedDevice?.status ?? "desconectado"}</span>
              <input
                ref={apkInputRef}
                className="apkInput"
                type="file"
                accept=".apk,application/vnd.android.package-archive"
                onChange={(event) => {
                  takeApk(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />
              {apkFile ? (
                <>
                  <p className="apkName">{apkFile.name}</p>
                  <span>{formatBytes(apkFile.size)}</span>
                  <button className="apkInstall" type="button" disabled={installing || !selectedDevice} onClick={() => void installApk()}>
                    {installing ? "Enviando..." : "Instalar"}
                  </button>
                  <button className="apkChoose" type="button" onClick={() => apkInputRef.current?.click()}>Trocar APK</button>
                </>
              ) : (
                <>
                  <p>{draggingApk ? "Solte para escolher este APK" : "Arraste o APK para esta tela"}</p>
                  <button className="apkChoose" type="button" onClick={() => apkInputRef.current?.click()}>Escolher APK</button>
                </>
              )}
              {apkError && <p className="apkFeedback apkFeedbackBad">{apkError}</p>}
              {installFeedback && (
                <p className={`apkFeedback ${installFeedback.ok ? "apkFeedbackOk" : "apkFeedbackBad"}`}>{installFeedback.message}</p>
              )}
            </div>
          </div>
        </article>

        <article className="chartCard mobileSuite">
          <h2>Suíte mobile</h2>
          <p className="subtitle">{overview.totalAutomatizadas}/{overview.totalFuncionalidades} funcionalidades de exemplo · meta {overview.metaCobertura}%</p>
          {systems.length === 0 && <div className="systemEmpty">Nenhuma suíte mobile.</div>}
          {systems.map((system) => (
            <div key={system.id}>
              <p className="subtitle">{system.entidade} · {system.contexto}</p>
              {system.modulos.map((modulo) => (
                <table key={modulo.grupo} className="funcTable">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Funcionalidade</th>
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
              ))}
            </div>
          ))}
        </article>
      </section>
    </>
  );
}
