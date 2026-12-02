import type { Metadata } from "next";
import { getServerLocaleContext } from "@/lib/i18n/server-locale";
import "@/styles/globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const { dict } = await getServerLocaleContext();

  return {
    title: dict.meta.title,
    description: dict.meta.description,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { locale } = await getServerLocaleContext();

  return (
    <html lang={locale}>
      <body>{children}</body>
    </html>
  );
}
