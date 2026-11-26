import { useMemo, useState } from "react";
import {
  countTextStats,
  decodeByMode,
  encodeByMode,
  formatJson,
  generateAlphaNumericCnpj,
  generateCnpj,
  generateCpf,
  generateRandomName,
  minifyJson,
} from "../utils/tooling";

type ToolsTabMode = "atalhos" | "facilitadores";
type FacilitadorId = "contador" | "encode" | "json" | "dados";
type EncodeMode = "base64" | "url";

const SHORTCUTS = [
  {
    title: "De onde vêm os dados",
    description: "O dashboard não lê Jira nem pasta de testes. Ele só consome estas rotas.",
    command: "Web\nGET /api/metrics/overview\nGET /api/systems\n\nMobile\nGET /api/mobile/devices\nGET /api/mobile/systems",
  },
  {
    title: "Onde plugar o SigmaMD",
    description: "Troque CATALOG_SOURCE para \"sigmamd\" e preencha discoverSigmaMd() com a leitura dos specs.",
    command: "dashboard/backend/src/catalog.ts",
  },
  {
    title: "Formato de um sistema",
    description: "Cada sistema tem módulos. Cada módulo tem funcionalidades com automatizada true ou false.",
    command: "EXAMPLE_SYSTEMS em catalog.ts",
  },
  {
    title: "Subir este projeto",
    description: "Backend na porta 4100 e frontend na 5174, para não disputar com o dashboard antigo.",
    command: "npm run dev",
  },
];

function AtalhosPanel() {
  return (
    <div className="toolsGrid">
      {SHORTCUTS.map((shortcut) => (
        <article key={shortcut.title} className="toolCard">
          <h3>{shortcut.title}</h3>
          <p>{shortcut.description}</p>
          <pre>{shortcut.command}</pre>
        </article>
      ))}
    </div>
  );
}

function ContadorPanel() {
  const [text, setText] = useState("");
  const stats = useMemo(() => countTextStats(text), [text]);

  return (
    <div className="toolWorkbench">
      <textarea
        className="toolTextarea"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Cole ou digite um texto"
      />
      <div className="statsGrid">
        <div className="statCard"><span>Caracteres</span><strong>{stats.charsWithSpaces}</strong></div>
        <div className="statCard"><span>Sem espaços</span><strong>{stats.charsWithoutSpaces}</strong></div>
        <div className="statCard"><span>Palavras</span><strong>{stats.words}</strong></div>
        <div className="statCard"><span>Linhas</span><strong>{stats.lines}</strong></div>
        <div className="statCard"><span>Bytes UTF-8</span><strong>{stats.bytes}</strong></div>
      </div>
    </div>
  );
}

function EncodePanel() {
  const [mode, setMode] = useState<EncodeMode>("base64");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const runAction = (action: "encode" | "decode") => {
    setError("");
    try {
      setOutput(action === "encode" ? encodeByMode(input, mode) : decodeByMode(input, mode));
    } catch {
      setOutput("");
      setError("Entrada inválida para o modo selecionado.");
    }
  };

  return (
    <div className="toolWorkbench">
      <div className="toolSubTabs">
        <button className={`toolSubBtn ${mode === "base64" ? "toolSubBtnActive" : ""}`} type="button" onClick={() => setMode("base64")}>Base64</button>
        <button className={`toolSubBtn ${mode === "url" ? "toolSubBtnActive" : ""}`} type="button" onClick={() => setMode("url")}>URL</button>
      </div>
      <textarea className="toolTextarea" value={input} onChange={(event) => setInput(event.target.value)} placeholder="Texto de entrada" />
      <div className="toolRow">
        <button className="toolActionBtn" type="button" onClick={() => runAction("encode")}>Encode</button>
        <button className="toolActionBtn" type="button" onClick={() => runAction("decode")}>Decode</button>
        <button className="toolActionBtn" type="button" onClick={() => { setInput(""); setOutput(""); setError(""); }}>Limpar</button>
      </div>
      {error && <div className="toolError">{error}</div>}
      <textarea className="toolTextarea" value={output} readOnly placeholder="Resultado" />
    </div>
  );
}

function JsonFormatterPanel() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const runJsonAction = (action: "format" | "minify") => {
    setError("");
    try {
      setOutput(action === "format" ? formatJson(input) : minifyJson(input));
    } catch (caught) {
      setOutput("");
      setError(caught instanceof Error ? caught.message : "JSON inválido");
    }
  };

  return (
    <div className="toolWorkbench">
      <textarea className="toolTextarea" value={input} onChange={(event) => setInput(event.target.value)} placeholder='Cole um JSON, por exemplo {"ok":true}' />
      <div className="toolRow">
        <button className="toolActionBtn" type="button" onClick={() => runJsonAction("format")}>Formatar</button>
        <button className="toolActionBtn" type="button" onClick={() => runJsonAction("minify")}>Minificar</button>
      </div>
      {error && <div className="toolError">{error}</div>}
      <textarea className="toolTextarea" value={output} readOnly placeholder="Resultado" />
    </div>
  );
}

function DataGeneratorPanel() {
  const [masked, setMasked] = useState(true);
  const [nameOutput, setNameOutput] = useState("");
  const [cpfOutput, setCpfOutput] = useState("");
  const [cnpjOutput, setCnpjOutput] = useState("");
  const [cnpjAlphaOutput, setCnpjAlphaOutput] = useState("");

  return (
    <div className="toolWorkbench">
      <label className="toolCheckbox">
        <input type="checkbox" checked={masked} onChange={(event) => setMasked(event.target.checked)} />
        Aplicar máscara
      </label>
      <div className="generatorGrid">
        <article className="generatorCard">
          <h4>Nome</h4>
          <button className="toolActionBtn" type="button" onClick={() => setNameOutput(generateRandomName())}>Gerar</button>
          <textarea className="toolTextarea" value={nameOutput} readOnly />
        </article>
        <article className="generatorCard">
          <h4>CPF</h4>
          <button className="toolActionBtn" type="button" onClick={() => setCpfOutput(generateCpf(masked))}>Gerar</button>
          <textarea className="toolTextarea" value={cpfOutput} readOnly />
        </article>
        <article className="generatorCard">
          <h4>CNPJ numérico</h4>
          <button className="toolActionBtn" type="button" onClick={() => setCnpjOutput(generateCnpj(masked))}>Gerar</button>
          <textarea className="toolTextarea" value={cnpjOutput} readOnly />
        </article>
        <article className="generatorCard">
          <h4>CNPJ alfanumérico</h4>
          <button className="toolActionBtn" type="button" onClick={() => setCnpjAlphaOutput(generateAlphaNumericCnpj(masked))}>Gerar</button>
          <textarea className="toolTextarea" value={cnpjAlphaOutput} readOnly />
        </article>
      </div>
    </div>
  );
}

export function FerramentasTab() {
  const [mode, setMode] = useState<ToolsTabMode>("atalhos");
  const [facilitador, setFacilitador] = useState<FacilitadorId>("contador");

  return (
    <section className="chartCard">
      <h2>Ferramentas / Facilitadores</h2>
      <p className="subtitle">Atalhos de como ligar o SigmaMD e utilitários locais, sem massa de dados do sistema antigo.</p>

      <div className="toolTabs">
        <button className={`toolTabBtn ${mode === "atalhos" ? "toolTabBtnActive" : ""}`} type="button" onClick={() => setMode("atalhos")}>Atalhos</button>
        <button className={`toolTabBtn ${mode === "facilitadores" ? "toolTabBtnActive" : ""}`} type="button" onClick={() => setMode("facilitadores")}>Facilitadores</button>
      </div>

      {mode === "atalhos" ? (
        <AtalhosPanel />
      ) : (
        <div className="toolWorkbenchCard">
          <div className="toolSubTabs toolSubTabsWrap">
            <button className={`toolSubBtn ${facilitador === "contador" ? "toolSubBtnActive" : ""}`} type="button" onClick={() => setFacilitador("contador")}>Contador</button>
            <button className={`toolSubBtn ${facilitador === "encode" ? "toolSubBtnActive" : ""}`} type="button" onClick={() => setFacilitador("encode")}>Encode / Decode</button>
            <button className={`toolSubBtn ${facilitador === "json" ? "toolSubBtnActive" : ""}`} type="button" onClick={() => setFacilitador("json")}>Formatador JSON</button>
            <button className={`toolSubBtn ${facilitador === "dados" ? "toolSubBtnActive" : ""}`} type="button" onClick={() => setFacilitador("dados")}>Gerador de dados</button>
          </div>
          {facilitador === "contador" && <ContadorPanel />}
          {facilitador === "encode" && <EncodePanel />}
          {facilitador === "json" && <JsonFormatterPanel />}
          {facilitador === "dados" && <DataGeneratorPanel />}
        </div>
      )}
    </section>
  );
}
