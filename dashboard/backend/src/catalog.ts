export type Prioridade = "Alta" | "Média" | "Baixa";
export type CatalogSource = "exemplo" | "vazio" | "sigmamd";

export type Funcionalidade = {
  id: string;
  nome: string;
  tipo: string;
  prioridade: Prioridade;
  automatizada: boolean;
};

export type Modulo = {
  modulo: string;
  grupo: string;
  funcionalidades: Funcionalidade[];
};

export type SystemDefinition = {
  id: string;
  label: string;
  entidade: string;
  contexto: string;
  modulos: Modulo[];
};

/**
 * De onde o dashboard lê os sistemas.
 *
 * "exemplo"  — um sistema fictício, só para ver o formato na tela.
 * "vazio"    — nenhum sistema. Os cards ficam zerados.
 * "sigmamd"  — chama discoverSigmaMd(). Implemente essa função com a busca real.
 */
export const CATALOG_SOURCE: CatalogSource = "exemplo";

export const META_COBERTURA = 80;

/**
 * Formato que o frontend espera.
 * Cada sistema tem módulos, e cada módulo tem funcionalidades.
 * `automatizada: true` entra na cobertura. `false` aparece como pendente.
 */
export const EXAMPLE_SYSTEMS: SystemDefinition[] = [
  {
    id: "exemplo",
    label: "Exemplo",
    entidade: "Sistema de referência",
    contexto: "Troque este bloco pelos módulos do SigmaMD",
    modulos: [
      {
        modulo: "Consultas",
        grupo: "consultas",
        funcionalidades: [
          {
            id: "CONS-001",
            nome: "Agendar consulta",
            tipo: "Regressivo",
            prioridade: "Alta",
            automatizada: true,
          },
          {
            id: "CONS-002",
            nome: "Cancelar consulta",
            tipo: "Regressivo",
            prioridade: "Média",
            automatizada: false,
          },
        ],
      },
    ],
  },
];

export type DeviceStatus = "desconectado" | "pronto";

export type MobileDevice = {
  id: string;
  nome: string;
  plataforma: "Android" | "iOS";
  versao: string;
  status: DeviceStatus;
};

/**
 * Aparelhos do espaço Mobile. Separado do catálogo web.
 * "desconectado" significa que o dashboard ainda não fala com o Appium.
 */
export const EXAMPLE_MOBILE_DEVICES: MobileDevice[] = [
  {
    id: "pixel-exemplo",
    nome: "Pixel de exemplo",
    plataforma: "Android",
    versao: "14",
    status: "desconectado",
  },
];

export const EXAMPLE_MOBILE_SYSTEMS: SystemDefinition[] = [
  {
    id: "exemplo-mobile",
    label: "Exemplo mobile",
    entidade: "App de referência",
    contexto: "Troque este bloco pela suíte Appium",
    modulos: [
      {
        modulo: "Acesso",
        grupo: "acesso",
        funcionalidades: [
          {
            id: "MOB-001",
            nome: "Login",
            tipo: "Regressivo",
            prioridade: "Alta",
            automatizada: true,
          },
          {
            id: "MOB-002",
            nome: "Recuperar senha",
            tipo: "Regressivo",
            prioridade: "Média",
            automatizada: false,
          },
        ],
      },
    ],
  },
];

export function loadMobileDevices(): MobileDevice[] {
  if (CATALOG_SOURCE === "exemplo") {
    return EXAMPLE_MOBILE_DEVICES;
  }
  return [];
}

export function loadMobileSystems(): SystemDefinition[] {
  if (CATALOG_SOURCE === "exemplo") {
    return EXAMPLE_MOBILE_SYSTEMS;
  }

  if (CATALOG_SOURCE === "sigmamd") {
    return discoverMobile();
  }

  return [];
}

/**
 * Busca real da suíte mobile. Não mistura com discoverSigmaMd() do web.
 *
 *   const root = process.env.MOBILE_TESTS_ROOT ?? "C:/PROJETOS/appium-mobile";
 *   // leia os specs Appium e devolva SystemDefinition[]
 */
export function discoverMobile(): SystemDefinition[] {
  return [];
}

export function loadSystems(): SystemDefinition[] {
  if (CATALOG_SOURCE === "exemplo") {
    return EXAMPLE_SYSTEMS;
  }

  if (CATALOG_SOURCE === "sigmamd") {
    return discoverSigmaMd();
  }

  return [];
}

/**
 * Busca real do SigmaMD.
 *
 * Exemplo de encaixe, ainda sem ler disco:
 *
 *   const root = process.env.SIGMAMD_TESTS_ROOT ?? "C:/PROJETOS/sigmamd-e2e";
 *   // 1. Liste as pastas de sistema dentro de root.
 *   // 2. Para cada pasta, liste os specs (*.spec.ts).
 *   // 3. Devolva SystemDefinition[] no mesmo formato de EXAMPLE_SYSTEMS.
 *
 * Enquanto isso retorna lista vazia, para não inventar cobertura.
 */
export function discoverSigmaMd(): SystemDefinition[] {
  return [];
}

export type TestExecution = {
  testId: string;
  success: boolean;
  duration: number;
  error?: string;
};

/**
 * Execução de um teste. O botão ▶ do dashboard chama esta função.
 * Substitua o retorno pelo runner do SigmaMD (Playwright, por exemplo).
 */
export function executeTest(systemId: string, testId: string): TestExecution {
  return {
    testId,
    success: false,
    duration: 0,
    error: `Exemplo web. Implemente executeTest() para ${systemId}/${testId}.`,
  };
}

export type ApkInstallResult = {
  installed: boolean;
  deviceId: string;
  fileName: string;
  bytes: number;
  message: string;
};

/**
 * Ponto da instalação. O arquivo chega pela tela do celular.
 * Ainda não chama adb: o aparelho de exemplo está desconectado.
 */
export function installApk(deviceId: string, fileName: string, bytes: number): ApkInstallResult {
  return {
    installed: false,
    deviceId,
    fileName,
    bytes,
    message: "APK recebido. A instalação começa aqui quando o aparelho estiver conectado via adb ou Appium.",
  };
}

export function executeMobileTest(systemId: string, testId: string): TestExecution {
  return {
    testId,
    success: false,
    duration: 0,
    error: `Exemplo mobile. Implemente executeMobileTest() para ${systemId}/${testId}.`,
  };
}
