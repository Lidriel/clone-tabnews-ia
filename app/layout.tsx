import type { Metadata, Viewport } from "next";
import { HOME_DESCRIPTION, HOME_TITLE } from "./content";
import "./globals.css";

export const metadata: Metadata = {
  title: `TabNews (${HOME_TITLE})`,
  description: HOME_DESCRIPTION,
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#101214" },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
