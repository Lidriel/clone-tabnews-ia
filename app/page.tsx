import { Suspense } from "react";
import ConfettiOnLoad from "./confetti";
import { HOME_DESCRIPTION, HOME_TITLE } from "./content";

const TABNEWS_URL = "https://www.tabnews.com.br";

async function getTotalContents(): Promise<number | null> {
  try {
    const response = await fetch(
      `${TABNEWS_URL}/api/v1/contents?strategy=new&page=1&per_page=1`,
      {
        next: { revalidate: 60 },
        signal: AbortSignal.timeout(5000),
      },
    );

    if (!response.ok) {
      return null;
    }

    const total = Number(response.headers.get("x-pagination-total-rows"));

    return Number.isFinite(total) ? total : null;
  } catch {
    return null;
  }
}

async function TotalContents() {
  const total = await getTotalContents();

  return (
    <p>
      {total !== null
        ? `Total de conteúdos publicados no TabNews: ${total.toLocaleString("pt-BR")}`
        : "Não foi possível carregar o total de conteúdos publicados no TabNews agora."}
    </p>
  );
}

export default function Home() {
  return (
    <main className="construcao">
      <ConfettiOnLoad />
      <h1>{HOME_TITLE}</h1>
      <p>{HOME_DESCRIPTION}</p>
      <Suspense
        fallback={
          <p>Total de conteúdos publicados no TabNews: carregando...</p>
        }
      >
        <TotalContents />
      </Suspense>
      <a href={TABNEWS_URL} target="_blank" rel="noopener noreferrer">
        Visite o TabNews oficial
      </a>
    </main>
  );
}
