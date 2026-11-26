export type DocumentationItem = {
  id: string;
  title: string;
  description: string;
  category: string;
  driveUrl: string;
  icon?: string;
  subItems?: Array<{
    id: string;
    label: string;
    driveUrl: string;
  }>;
};

/**
 * Cadastre aqui os links do SigmaMD.
 * driveUrl vazio mostra o aviso "Link ainda não configurado".
 * subItems vira uma lista de botões dentro do card.
 */
export const DOCUMENTATION_ITEMS: DocumentationItem[] = [
  {
    id: "exemplo-guia",
    title: "Exemplo — Guia de automação",
    description: "Card de referência. Troque o título, a descrição e o link pelo documento real.",
    category: "Automação",
    driveUrl: "",
    icon: "📘",
    subItems: [
      { id: "exemplo-consulta", label: "Exemplo — Consultas", driveUrl: "" },
    ],
  },
];

export const DOCUMENTATION_CATEGORIES = ["Todos", "Automação", "Especificação"];
