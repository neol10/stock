import React, { useState, useEffect } from "react";
import categoryService from "../services/categoryService";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { Layers, Plus, Edit2, Trash2, Package, AlertTriangle } from "lucide-react";
import LoadingState from "../components/ui/LoadingState";
import ErrorState from "../components/ui/ErrorState";
import EmptyState from "../components/ui/EmptyState";
import Modal from "../components/ui/Modal";
import StockTabs from "../components/StockTabs";

export const Categories = () => {
  const { isAdmin } = useAuth();
  const toast = useToast();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modals
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [modalError, setModalError] = useState(null);

  const [currentCategory, setCurrentCategory] = useState(null);
  const [formData, setFormData] = useState({ name: "", description: "" });
  const [submitting, setSubmitting] = useState(false);

  const fetchCategories = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await categoryService.list();
      setCategories(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setModalError(null);

    if (!formData.name || formData.name.trim().length < 2) {
      setModalError("O nome da categoria deve ter ao menos 2 caracteres.");
      return;
    }

    setSubmitting(true);
    try {
      await categoryService.create({
        name: formData.name.trim(),
        description: formData.description.trim(),
      });
      toast.success("Categoria criada com sucesso!");
      setIsCreateOpen(false);
      setFormData({ name: "", description: "" });
      fetchCategories();
    } catch (err) {
      setModalError(err.message);
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    setModalError(null);

    if (!formData.name || formData.name.trim().length < 2) {
      setModalError("O nome da categoria deve ter ao menos 2 caracteres.");
      return;
    }

    setSubmitting(true);
    try {
      await categoryService.update(currentCategory.id, {
        name: formData.name.trim(),
        description: formData.description.trim(),
      });
      toast.success("Categoria atualizada com sucesso!");
      setIsEditOpen(false);
      setCurrentCategory(null);
      fetchCategories();
    } catch (err) {
      setModalError(err.message);
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setModalError(null);
    setSubmitting(true);
    try {
      await categoryService.delete(currentCategory.id);
      toast.success("Categoria removida com sucesso!");
      setIsDeleteOpen(false);
      setCurrentCategory(null);
      fetchCategories();
    } catch (err) {
      setModalError(err.message);
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const openEdit = (cat) => {
    setModalError(null);
    setCurrentCategory(cat);
    setFormData({ name: cat.name, description: cat.description || "" });
    setIsEditOpen(true);
  };

  const openDelete = (cat) => {
    setModalError(null);
    setCurrentCategory(cat);
    setIsDeleteOpen(true);
  };

  return (
    <div className="space-y-6">
      <StockTabs />

      {/* Header bar */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-white">Categorias de Produtos</h2>
          <p className="text-xs text-slate-400">Classificação para organização do estoque</p>
        </div>

        {isAdmin && (
          <button
            onClick={() => {
              setModalError(null);
              setFormData({ name: "", description: "" });
              setIsCreateOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-400 hover:to-purple-500 text-white font-bold text-xs shadow-lg shadow-purple-500/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Nova Categoria</span>
          </button>
        )}
      </div>

      {loading ? (
        <LoadingState message="Carregando categorias..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchCategories} />
      ) : categories.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="Nenhuma categoria cadastrada"
          description="Crie categorias para agrupar e organizar seus produtos no estoque."
          actionLabel={isAdmin ? "Criar Primeira Categoria" : null}
          onAction={() => setIsCreateOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="glass-card p-5 rounded-2xl flex flex-col justify-between group hover:border-purple-500/30 transition-all"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center shrink-0">
                    <Layers className="w-5 h-5" />
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-900 border border-slate-800 text-slate-300">
                    <Package className="w-3.5 h-3.5 text-cyan-400" />
                    {cat._count?.products || 0} produto(s)
                  </span>
                </div>

                <h3 className="font-bold text-white text-base mt-2">{cat.name}</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  {cat.description || "Nenhuma descrição informada."}
                </p>
              </div>

              {isAdmin && (
                <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-end gap-2">
                  <button
                    onClick={() => openEdit(cat)}
                    className="p-1.5 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/20 text-xs font-semibold transition-all"
                    title="Editar Categoria"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => openDelete(cat)}
                    className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 text-xs font-semibold transition-all"
                    title="Excluir Categoria"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* CREATE MODAL */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Cadastrar Categoria"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          {modalError && (
            <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-200 text-xs font-medium">
              {modalError}
            </div>
          )}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Nome da Categoria *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Ex: Hardware, Periféricos, Insumos"
              className="w-full px-3 py-2 rounded-xl glass-input text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Descrição (opcional)
            </label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Descrição geral dos itens pertencentes..."
              className="w-full px-3 py-2 rounded-xl glass-input text-sm text-white"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsCreateOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-400 hover:to-purple-500 text-white font-bold text-xs shadow-lg shadow-purple-500/20 disabled:opacity-50"
            >
              {submitting ? "Cadastrando..." : "Cadastrar Categoria"}
            </button>
          </div>
        </form>
      </Modal>

      {/* EDIT MODAL */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title="Editar Categoria"
      >
        <form onSubmit={handleEdit} className="space-y-4">
          {modalError && (
            <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-200 text-xs font-medium">
              {modalError}
            </div>
          )}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Nome da Categoria *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl glass-input text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Descrição
            </label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 rounded-xl glass-input text-sm text-white"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsEditOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-400 hover:to-purple-500 text-white font-bold text-xs shadow-lg shadow-purple-500/20 disabled:opacity-50"
            >
              {submitting ? "Salvando..." : "Salvar Alterações"}
            </button>
          </div>
        </form>
      </Modal>

      {/* DELETE MODAL */}
      <Modal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        title="Confirmar Exclusão de Categoria"
      >
        <div className="space-y-4">
          {modalError && (
            <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-200 text-xs font-medium">
              {modalError}
            </div>
          )}
          <p className="text-sm text-slate-300">
            Deseja remover a categoria <span className="font-bold text-white">{currentCategory?.name}</span>?
          </p>

          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs leading-relaxed flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              <strong>Integridade Referencial:</strong> Se houver produtos vinculados a esta categoria ({currentCategory?._count?.products || 0} produto(s)), a exclusão será bloqueada para evitar órfãos.
            </span>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsDeleteOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={handleDelete}
              className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-lg shadow-rose-600/20 disabled:opacity-50"
            >
              {submitting ? "Excluindo..." : "Excluir Categoria"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Categories;
