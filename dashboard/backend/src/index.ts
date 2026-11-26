import cors from "cors";
import express from "express";
import multer from "multer";
import {
  CATALOG_SOURCE,
  META_COBERTURA,
  executeMobileTest,
  executeTest,
  installApk,
  loadMobileDevices,
  loadMobileSystems,
  loadSystems,
  type Funcionalidade,
  type Modulo,
  type SystemDefinition,
} from "./catalog";

const app = express();
const port = Number(process.env.PORT ?? 4100);
const apkUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 200 * 1024 * 1024 },
});

app.use(cors());
app.use(express.json());

type ModuloView = Modulo & {
  automatizadas: number;
  total: number;
};

type SystemView = {
  id: string;
  label: string;
  entidade: string;
  contexto: string;
  cobertura: number;
  totalFuncionalidades: number;
  totalAutomatizadas: number;
  modulos: ModuloView[];
};

function countAutomated(items: Funcionalidade[]): number {
  return items.filter((item) => item.automatizada).length;
}

function toSystemView(system: SystemDefinition): SystemView {
  const modulos = system.modulos.map((modulo) => ({
    ...modulo,
    automatizadas: countAutomated(modulo.funcionalidades),
    total: modulo.funcionalidades.length,
  }));
  const totalFuncionalidades = modulos.reduce((sum, modulo) => sum + modulo.total, 0);
  const totalAutomatizadas = modulos.reduce((sum, modulo) => sum + modulo.automatizadas, 0);
  const cobertura = totalFuncionalidades === 0
    ? 0
    : Math.round((totalAutomatizadas / totalFuncionalidades) * 100);

  return {
    id: system.id,
    label: system.label,
    entidade: system.entidade,
    contexto: system.contexto,
    cobertura,
    totalFuncionalidades,
    totalAutomatizadas,
    modulos,
  };
}

function buildOverview(systems: SystemView[]) {
  const totalFuncionalidades = systems.reduce((sum, system) => sum + system.totalFuncionalidades, 0);
  const totalAutomatizadas = systems.reduce((sum, system) => sum + system.totalAutomatizadas, 0);
  const coberturaAtual = totalFuncionalidades === 0
    ? 0
    : Math.round((totalAutomatizadas / totalFuncionalidades) * 100);

  return {
    source: CATALOG_SOURCE,
    coberturaAtual,
    metaCobertura: META_COBERTURA,
    // Estes três só passam a ter valor quando houver histórico de execução.
    taxaSucesso: 0,
    horasInvestidas: 0,
    defeitosEncontrados: 0,
    totalFuncionalidades,
    totalAutomatizadas,
  };
}

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "qa-dashboard", source: CATALOG_SOURCE });
});

app.get("/api/metrics/overview", (_req, res) => {
  const systems = loadSystems().map(toSystemView);
  res.json(buildOverview(systems));
});

app.get("/api/systems", (_req, res) => {
  const systems = loadSystems().map(toSystemView);
  res.json({
    source: CATALOG_SOURCE,
    hint: "Os sistemas saem de dashboard/backend/src/catalog.ts. Troque CATALOG_SOURCE e implemente discoverSigmaMd().",
    systems,
  });
});

app.post("/api/execute/:systemId/test/:testId", (req, res) => {
  const systemId = String(req.params.systemId);
  const testId = String(req.params.testId);
  res.json(executeTest(systemId, testId));
});

app.get("/api/mobile/devices", (_req, res) => {
  res.json({
    source: CATALOG_SOURCE,
    hint: "Os aparelhos saem de EXAMPLE_MOBILE_DEVICES em catalog.ts. A tela do device entra quando o Appium estiver ligado.",
    devices: loadMobileDevices(),
  });
});

app.get("/api/mobile/overview", (_req, res) => {
  const systems = loadMobileSystems().map(toSystemView);
  res.json(buildOverview(systems));
});

app.get("/api/mobile/systems", (_req, res) => {
  const systems = loadMobileSystems().map(toSystemView);
  res.json({
    source: CATALOG_SOURCE,
    hint: "A suíte mobile é outra lista. Preencha discoverMobile() sem reutilizar a do web.",
    systems,
  });
});

app.post("/api/mobile/devices/:deviceId/install", (req, res) => {
  apkUpload.single("apk")(req, res, (uploadError: unknown) => {
    if (uploadError) {
      const tooLarge = uploadError instanceof multer.MulterError && uploadError.code === "LIMIT_FILE_SIZE";
      res.status(400).json({
        installed: false,
        message: tooLarge ? "O APK passa de 200 MB." : "Não foi possível receber o APK.",
      });
      return;
    }

    const apk = req.file;
    if (!apk || !apk.originalname.toLowerCase().endsWith(".apk")) {
      res.status(400).json({ installed: false, message: "Escolha um arquivo .apk." });
      return;
    }

    res.json(installApk(String(req.params.deviceId), apk.originalname, apk.size));
  });
});

app.post("/api/mobile/execute/:systemId/test/:testId", (req, res) => {
  const systemId = String(req.params.systemId);
  const testId = String(req.params.testId);
  res.json(executeMobileTest(systemId, testId));
});

app.listen(port, () => {
  console.log(`QA Dashboard backend em http://localhost:${port} (fonte: ${CATALOG_SOURCE})`);
});
