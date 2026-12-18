import Link from "next/link";

export default function NotFound() {
  return (
    <main className="construcao">
      <h1>Página não encontrada</h1>
      <p>O endereço que você acessou não existe.</p>
      <Link href="/">Voltar para a página inicial</Link>
    </main>
  );
}
