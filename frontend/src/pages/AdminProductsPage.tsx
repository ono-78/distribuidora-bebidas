import React, { useEffect, useState } from 'react';
import {
  Edit3,
  PackagePlus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { ProductImage } from '../components/ProductImage';
import { api } from '../services/api';
import { Product, ProductCategory } from '../types';

const DEFAULT_IMAGE =
  'https://api.builder.io/api/v1/image/assets/TEMP/b5e70d0f18ce4d90488833332be609322b63fb28?width=664';

export function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [statusFilter, setStatusFilter] = useState<'active' | 'deleted' | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({
    name: '',
    price: '',
    stock: '50',
    category: 'energizantes' as ProductCategory,
    image: DEFAULT_IMAGE,
    description: '',
  });
  const [formError, setFormError] = useState('');
  const [feedback, setFeedback] = useState('');

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await api.get<Product[]>('/products', {
        params: {
          status: statusFilter,
          category: categoryFilter !== 'all' ? categoryFilter : undefined,
        },
      });
      setProducts(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, categoryFilter]);

  const resetForm = () => {
    setEditingId(null);
    setForm({
      name: '',
      price: '',
      stock: '50',
      category: 'energizantes',
      image: DEFAULT_IMAGE,
      description: '',
    });
    setFormError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFeedback('');

    const priceNum = Number(form.price);
    const stockNum = Number(form.stock);
    if (form.name.trim().length < 2) {
      setFormError('El nombre de la bebida debe tener al menos 2 caracteres.');
      return;
    }
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      setFormError('El precio en Bs. debe ser mayor a 0.');
      return;
    }
    if (!Number.isInteger(stockNum) || stockNum < 0) {
      setFormError('El stock debe ser un número entero mayor o igual a 0.');
      return;
    }
    if (!form.image.trim()) {
      setFormError('La URL de imagen es obligatoria.');
      return;
    }

    const payload = {
      name: form.name.trim(),
      price: priceNum,
      stock: stockNum,
      category: form.category,
      image: form.image.trim(),
      description: form.description.trim() || undefined,
    };

    try {
      if (editingId) {
        await api.patch(`/products/${editingId}`, payload);
        setFeedback('Bebida actualizada correctamente.');
      } else {
        await api.post('/products', payload);
        setFeedback('Bebida creada correctamente en MySQL.');
      }
      resetForm();
      fetchProducts();
    } catch (err: any) {
      setFormError(
        err?.response?.data?.message || 'Error al guardar producto.',
      );
    }
  };

  const handleSoftDelete = async (product: Product) => {
    setFeedback('');
    try {
      const res = await api.delete<{ message: string }>(
        `/products/${product.id}`,
      );
      setFeedback(res.data.message);
      fetchProducts();
    } catch (err: any) {
      setFormError(
        err?.response?.data?.message || 'Error al eliminar lógicamente.',
      );
    }
  };

  const handleRestore = async (product: Product) => {
    setFeedback('');
    try {
      const res = await api.patch<{ message: string }>(
        `/products/${product.id}/restore`,
      );
      setFeedback(res.data.message);
      fetchProducts();
    } catch (err: any) {
      setFormError(err?.response?.data?.message || 'Error al restaurar.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-white">
          Gestión de Productos (CRUD con Eliminación Lógica)
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Al eliminar una bebida se marca <code className="text-amber-300">deleted_at</code> y{' '}
          <code className="text-amber-300">activo = 0</code> en MySQL sin borrar el registro físico, permitiendo restaurarlo.
        </p>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-sm">
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-4 bg-slate-900 border border-white/10 rounded-2xl p-6 space-y-4 h-fit"
        >
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <PackagePlus className="w-5 h-5 text-orange-400" />
            {editingId ? `Editar Bebida #${editingId}` : 'Nueva Bebida'}
          </h2>

          {formError && (
            <div className="p-3 rounded-lg bg-red-500/20 border border-red-400/40 text-red-200 text-xs">
              {formError}
            </div>
          )}

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Nombre *
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Ej. Gatorade 1L"
              className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-white/15 text-white text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Precio (Bs.) *
              </label>
              <input
                type="number"
                step="0.01"
                value={form.price}
                onChange={(e) =>
                  setForm((f) => ({ ...f, price: e.target.value }))
                }
                placeholder="85"
                className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-white/15 text-white text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Stock *
              </label>
              <input
                type="number"
                value={form.stock}
                onChange={(e) =>
                  setForm((f) => ({ ...f, stock: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-white/15 text-white text-sm"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Categoría *
            </label>
            <select
              value={form.category}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  category: e.target.value as ProductCategory,
                }))
              }
              className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-white/15 text-white text-sm"
            >
              <option value="energizantes">Energizantes</option>
              <option value="refrescantes">Refrescantes</option>
              <option value="alcoholicas">Alcohólicas</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              URL de Imagen *
            </label>
            <input
              type="text"
              value={form.image}
              onChange={(e) =>
                setForm((f) => ({ ...f, image: e.target.value }))
              }
              className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-white/15 text-white text-xs"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Descripción
            </label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
              placeholder="Descripción comercial..."
              className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-white/15 text-white text-sm"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-slate-950 font-extrabold text-sm"
            >
              {editingId ? 'Actualizar' : 'Crear Bebida'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-sm font-semibold"
              >
                Cancelar
              </button>
            )}
          </div>
        </form>

        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 border border-white/10 rounded-2xl p-4">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'all', label: 'Todos' },
                  { id: 'active', label: 'Solo Activos' },
                  { id: 'deleted', label: 'Eliminados Lógicos' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                    statusFilter === tab.id
                      ? 'bg-orange-500 text-slate-950'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 border border-white/15 text-white text-xs"
            >
              <option value="all">Todas las categorías</option>
              <option value="energizantes">Energizantes</option>
              <option value="refrescantes">Refrescantes</option>
              <option value="alcoholicas">Alcohólicas</option>
            </select>
          </div>

          <div className="bg-slate-900 border border-white/10 rounded-2xl overflow-x-auto">
            {loading ? (
              <div className="p-8 text-center text-slate-400">
                Cargando inventario...
              </div>
            ) : products.length === 0 ? (
              <div className="p-8 text-center text-slate-400">
                No hay registros para el filtro seleccionado.
              </div>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-950/70 text-slate-400 text-xs uppercase">
                  <tr>
                    <th className="p-3">Bebida</th>
                    <th className="p-3">Categoría</th>
                    <th className="p-3">Precio</th>
                    <th className="p-3">Stock</th>
                    <th className="p-3">Estado</th>
                    <th className="p-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {products.map((p) => {
                    const isDeleted = !p.activo || Boolean(p.deletedAt);
                    return (
                      <tr
                        key={p.id}
                        className={isDeleted ? 'bg-red-950/20' : ''}
                      >
                        <td className="p-3 flex items-center gap-3">
                          <ProductImage
                            src={p.image}
                            alt={p.name}
                            className="w-10 h-10 object-contain rounded-lg bg-slate-800 p-1"
                          />
                          <div>
                            <p className="font-bold text-white">{p.name}</p>
                            <p className="text-[11px] text-slate-400">
                              #{p.id} • {p.slug}
                            </p>
                          </div>
                        </td>
                        <td className="p-3 text-slate-300 capitalize">
                          {p.category}
                        </td>
                        <td className="p-3 font-bold text-amber-300">
                          Bs. {p.price}
                        </td>
                        <td className="p-3 text-slate-200">{p.stock}</td>
                        <td className="p-3">
                          {isDeleted ? (
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-red-500/20 text-red-300">
                              Eliminado Lógico
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300">
                              Activo
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-right space-x-1.5 whitespace-nowrap">
                          <button
                            onClick={() => {
                              setEditingId(p.id);
                              setForm({
                                name: p.name,
                                price: String(p.price),
                                stock: String(p.stock),
                                category: p.category,
                                image: p.image,
                                description: p.description || '',
                              });
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 text-blue-200 text-xs font-semibold"
                          >
                            <Edit3 className="w-3.5 h-3.5" /> Editar
                          </button>
                          {isDeleted ? (
                            <button
                              onClick={() => handleRestore(p)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 text-xs font-semibold"
                            >
                              <RotateCcw className="w-3.5 h-3.5" /> Restaurar
                            </button>
                          ) : (
                            <button
                              onClick={() => handleSoftDelete(p)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-200 text-xs font-semibold"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Eliminar
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
