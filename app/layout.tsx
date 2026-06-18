import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Gestão ARP - Prefeitura Municipal",
  description: "Sistema de Monitoramento de Atas de Registro de Preços",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Public+Sans:wght@600;700&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </head>
      <body className="bg-background text-on-background font-body-md selection:bg-primary-fixed selection:text-on-primary-fixed">
        <div className="flex min-h-screen">
          <Suspense fallback={<div className="hidden md:block w-64 bg-[#080c14] h-screen"></div>}>
            <Sidebar />
          </Suspense>
          <main className="flex-grow flex flex-col min-w-0">
            <Header />
            <div className="p-margin-desktop max-w-container-max-width mx-auto w-full space-y-8">
              {children}
            </div>
          </main>
        </div>
      </body>
    </html>
  );
}
