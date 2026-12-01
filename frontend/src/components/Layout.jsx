import React, { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";

export const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const getPageInfo = (pathname) => {
    switch (true) {
      case pathname.startsWith("/dashboard"):
        return {
          title: "Painel de Controle",
          subtitle: "Visão geral e indicadores estratégicos de estoque",
        };
      case pathname.startsWith("/products"):
        return {
          title: "Catálogo de Produtos",
          subtitle: "Gerenciamento completo de itens, preços e saldo",
        };
      case pathname.startsWith("/categories"):
        return {
          title: "Categorias",
          subtitle: "Organização e segmentação do inventário",
        };
      case pathname.startsWith("/movements"):
        return {
          title: "Movimentações de Estoque",
          subtitle: "Histórico e registro de entradas e saídas",
        };
      case pathname.startsWith("/alerts"):
        return {
          title: "Alertas de Reposição",
          subtitle: "Produtos que atingiram o limite mínimo ou estão zerados",
        };
      case pathname.startsWith("/users"):
        return {
          title: "Controle de Usuários",
          subtitle: "Gerenciamento de acessos e perfis ADMIN / EMPLOYEE",
        };
      default:
        return {
          title: "NEO STOCK",
          subtitle: "Sistema de Gestão de Estoque",
        };
    }
  };

  const { title, subtitle } = getPageInfo(location.pathname);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="lg:pl-64 flex-1 flex flex-col min-w-0">
        <Header
          onMenuClick={() => setSidebarOpen(true)}
          title={title}
          subtitle={subtitle}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
