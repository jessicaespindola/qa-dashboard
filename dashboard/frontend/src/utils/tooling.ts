const ALPHA_NUMERIC_CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function randomInt(maxExclusive: number): number {
  return Math.floor(Math.random() * maxExclusive);
}

function randomDigit(): number {
  return randomInt(10);
}

function randomAlphaNumericChar(): string {
  return ALPHA_NUMERIC_CHARS[randomInt(ALPHA_NUMERIC_CHARS.length)] ?? "0";
}

function formatCpf(value: string): string {
  return `${value.slice(0, 3)}.${value.slice(3, 6)}.${value.slice(6, 9)}-${value.slice(9)}`;
}

function formatCnpj(value: string): string {
  return `${value.slice(0, 2)}.${value.slice(2, 5)}.${value.slice(5, 8)}/${value.slice(8, 12)}-${value.slice(12)}`;
}

function cpfDigit(base: number[]): number {
  const startWeight = base.length + 1;
  const sum = base.reduce((acc, digit, index) => acc + digit * (startWeight - index), 0);
  const remainder = sum % 11;
  return remainder < 2 ? 0 : 11 - remainder;
}

function cnpjDigit(values: number[], weights: number[]): number {
  const sum = values.reduce((acc, value, index) => acc + value * (weights[index] ?? 0), 0);
  const remainder = sum % 11;
  return remainder < 2 ? 0 : 11 - remainder;
}

function cnpjAlphaNumericValue(char: string): number {
  const value = ALPHA_NUMERIC_CHARS.indexOf(char.toUpperCase());
  return value >= 0 ? value : 0;
}

function encodeBase64Bytes(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary);
}

function decodeBase64Bytes(text: string): string {
  const binary = atob(text);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function countTextStats(text: string) {
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
  const lines = text.length === 0 ? 0 : text.split(/\r\n|\r|\n/).length;
  const bytes = new TextEncoder().encode(text).length;

  return {
    charsWithSpaces: text.length,
    charsWithoutSpaces: text.replace(/\s/g, "").length,
    words,
    lines,
    bytes,
  };
}

export function generateRandomName(): string {
  const firstNames = ["Ana", "Bruno", "Carla", "Diego", "Elena", "Felipe", "Helena", "Igor"];
  const lastNames = ["Almeida", "Costa", "Lima", "Mendes", "Nogueira", "Oliveira", "Ramos", "Silva"];
  const first = firstNames[randomInt(firstNames.length)] ?? "Ana";
  const last = lastNames[randomInt(lastNames.length)] ?? "Silva";
  return `${first} ${last}`;
}

export function generateCpf(masked: boolean): string {
  const base = Array.from({ length: 9 }, () => randomDigit());
  const digit1 = cpfDigit(base);
  const digit2 = cpfDigit([...base, digit1]);
  const cpf = [...base, digit1, digit2].join("");
  return masked ? formatCpf(cpf) : cpf;
}

export function generateCnpj(masked: boolean): string {
  const base = Array.from({ length: 12 }, () => randomDigit());
  const digit1 = cnpjDigit(base, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  const digit2 = cnpjDigit([...base, digit1], [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  const cnpj = [...base, digit1, digit2].join("");
  return masked ? formatCnpj(cnpj) : cnpj;
}

export function generateAlphaNumericCnpj(masked: boolean): string {
  const base = Array.from({ length: 12 }, () => randomAlphaNumericChar());
  const baseValues = base.map(cnpjAlphaNumericValue);
  const digit1 = cnpjDigit(baseValues, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  const digit2 = cnpjDigit([...baseValues, digit1], [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  const cnpj = `${base.join("")}${digit1}${digit2}`;
  return masked ? formatCnpj(cnpj) : cnpj;
}

export function encodeByMode(text: string, mode: "base64" | "url"): string {
  return mode === "base64" ? encodeBase64Bytes(text) : encodeURIComponent(text);
}

export function decodeByMode(text: string, mode: "base64" | "url"): string {
  return mode === "base64" ? decodeBase64Bytes(text) : decodeURIComponent(text);
}

export function formatJson(input: string): string {
  return JSON.stringify(JSON.parse(input), null, 2);
}

export function minifyJson(input: string): string {
  return JSON.stringify(JSON.parse(input));
}
