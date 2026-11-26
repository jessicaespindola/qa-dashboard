import axios from "axios";

/** Mesma porta do backend (`PORT` em dashboard/backend/src/index.ts). */
export const API_BASE_URL = "http://localhost:4100";

export const api = axios.create({ baseURL: API_BASE_URL });

export type CatalogSource = "exemplo" | "vazio" | "sigmamd";

export type Overview = {
  source: CatalogSource;
  coberturaAtual: number;
  metaCobertura: number;
  taxaSucesso: number;
  horasInvestidas: number;
  defeitosEncontrados: number;
  totalFuncionalidades: number;
  totalAutomatizadas: number;
};

export type Funcionalidade = {
  id: string;
  nome: string;
  tipo: string;
  prioridade: "Alta" | "Média" | "Baixa";
  automatizada: boolean;
};

export type Modulo = {
  modulo: string;
  grupo: string;
  automatizadas: number;
  total: number;
  funcionalidades: Funcionalidade[];
};

export type SystemMap = {
  id: string;
  label: string;
  entidade: string;
  contexto: string;
  cobertura: number;
  totalFuncionalidades: number;
  totalAutomatizadas: number;
  modulos: Modulo[];
};

export type SystemsResponse = {
  source: CatalogSource;
  hint: string;
  systems: SystemMap[];
};

export type TestExecution = {
  testId: string;
  success: boolean;
  duration: number;
  error?: string;
};

export type MobileDevice = {
  id: string;
  nome: string;
  plataforma: "Android" | "iOS";
  versao: string;
  status: "desconectado" | "pronto";
};
