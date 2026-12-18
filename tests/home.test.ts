import { describe, expect, it } from "vitest";
import { BASE_URL } from "./config";

describe("rotas da aplicação", () => {
  it("home responde 200 e mostra o título Em Construção", async () => {
    const response = await fetch(`${BASE_URL}/`);

    expect(response.status).toBe(200);

    const html = await response.text();

    expect(html).toMatch(/<h1[^>]*>Em Construção\.\.\.<\/h1>/);
  });

  it("endereço inexistente responde 404 em português", async () => {
    const response = await fetch(`${BASE_URL}/endereco-que-nao-existe`);

    expect(response.status).toBe(404);

    const html = await response.text();

    expect(html).toMatch(/<h1[^>]*>Página não encontrada<\/h1>/);
  });
});
