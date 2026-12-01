import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ToastProvider } from "./contexts/ToastContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";

// Pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Categories from "./pages/Categories";
import Movements from "./pages/Movements";
import Alerts from "./pages/Alerts";
import Users from "./pages/Users";

export const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <Routes>
            {/* Public Auth Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected App Routes */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="products" element={<Products />} />
              <Route path="categories" element={<Categories />} />
              <Route path="movements" element={<Movements />} />
              <Route path="alerts" element={<Alerts />} />

              {/* Admin Only Route */}
              <Route
                path="users"
                element={
                  <ProtectedRoute roles={["ADMIN"]}>
                    <Users />
                  </ProtectedRoute>
                }
              />
            </Route>

            {/* Fallback 404 Route */}
            <Route
              path="*"
              element={
                <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
                  <h1 className="text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400 mb-2">
                    404
                  </h1>
                  <h2 className="text-xl font-bold text-white mb-2">
                    Página Não Encontrada
                  </h2>
                  <p className="text-slate-400 text-sm mb-6 max-w-sm">
                    A página que você tentou acessar não existe ou foi movida.
                  </p>
                  <a
                    href="/dashboard"
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20"
                  >
                    Ir para o Dashboard
                  </a>
                </div>
              }
            />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
