import React, { useMemo, useState } from 'react';
import { Plus, Search, Edit2, Trash2, Award, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import { useData } from '../../context/DataContext';
import { Card, StatusPill } from '../../components/ui/Cards';
import { Button, Input, Select } from '../../components/ui/FormInputs';
import { Modal, ConfirmDialog } from '../../components/ui/Modal';

const CertCatalogue = () => {
  const { state, addCertCatalogueItem, updateCertCatalogueItem, deleteCertCatalogueItem } = useData();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const certCategories = state.certCategories || [];
  const categoryMap = useMemo(
    () => new Map(certCategories.map((c) => [c.id, c.name])),
    [certCategories]
  );

  const [form, setForm] = useState({
    name: '',
    provider: '',
    validityMonths: 24,
    categoryId: certCategories[0]?.id || 'cc_1',
  });

  const openAdd = () => {
    setEditingItem(null);
    setForm({
      name: '',
      provider: '',
      validityMonths: 24,
      categoryId: certCategories[0]?.id || 'cc_1',
    });
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setForm({
      name: item.name,
      provider: item.provider,
      validityMonths: item.validityMonths,
      categoryId: item.categoryId,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.provider.trim()) {
      toast.error('Certification name and provider are required');
      return;
    }
    setSaving(true);
    try {
      if (editingItem) {
        await updateCertCatalogueItem(editingItem.id, form);
        toast.success('Catalogue entry updated');
      } else {
        await addCertCatalogueItem(form);
        toast.success('Added to certification catalogue');
      }
      setModalOpen(false);
    } catch {
      toast.error('Failed to save catalogue item');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteCertCatalogueItem(deleteTarget.id);
      toast.success(`Removed "${deleteTarget.name}"`);
      setDeleteTarget(null);
    } catch {
      toast.error('Failed to delete catalogue item');
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (state.certCatalogue || []).filter((item) => {
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.provider.toLowerCase().includes(q);
      const matchesCat = categoryFilter === 'All' || item.categoryId === categoryFilter;
      return matchesSearch && matchesCat;
    });
  }, [state.certCatalogue, search, categoryFilter]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Certification Catalogue</h1>
          <p className="text-muted mt-1">
            Approved credentials and validity periods synced to employee Add Certification suggestions.
          </p>
        </div>
        <Button onClick={openAdd} className="gap-2">
          <Plus className="w-4 h-4" /> Add Catalogue Entry
        </Button>
      </div>

      <Card>
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search certification or provider..."
              className="w-full pl-10 pr-4 py-2 border border-border rounded-lg text-sm focus:ring-1 focus:ring-primary-500 outline-none"
            />
          </div>
          <div className="w-56">
            <Select
              aria-label="Filter catalogue by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              options={[
                { value: 'All', label: 'All Categories' },
                ...certCategories.map((c) => ({ value: c.id, label: c.name })),
              ]}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="p-5 rounded-xl border border-border bg-page/40 hover:border-primary-400 transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="p-2.5 rounded-xl bg-primary-50 text-primary-700">
                    <Award className="w-5 h-5" />
                  </div>
                  <StatusPill
                    status={categoryMap.get(item.categoryId) || 'General'}
                    variant="info"
                  />
                </div>
                <h3 className="text-sm font-bold text-ink">{item.name}</h3>
                <p className="text-xs text-muted mt-1">{item.provider}</p>
              </div>

              <div className="mt-5 pt-3 border-t border-border flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
                  <Clock className="w-3.5 h-3.5 text-primary-600" />
                  Valid {item.validityMonths} months
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label={`Edit ${item.name}`}
                    onClick={() => openEdit(item)}
                    className="p-1.5 rounded-lg text-muted hover:text-primary-700 hover:bg-primary-50"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${item.name}`}
                    onClick={() => setDeleteTarget(item)}
                    className="p-1.5 rounded-lg text-muted hover:text-status-danger hover:bg-rose-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit Catalogue Entry' : 'Add Certification to Catalogue'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Certification Name"
            placeholder="e.g. Terraform Associate (003)"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <Input
            label="Provider / Issuer"
            placeholder="e.g. HashiCorp"
            value={form.provider}
            onChange={(e) => setForm({ ...form, provider: e.target.value })}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Validity Period (Months)"
              type="number"
              min="6"
              max="120"
              value={form.validityMonths}
              onChange={(e) => setForm({ ...form, validityMonths: Number(e.target.value) })}
              required
            />
            <Select
              label="Category"
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              options={certCategories.map((c) => ({ value: c.id, label: c.name }))}
            />
          </div>
          <div className="flex justify-end gap-3 pt-3 border-t border-border">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editingItem ? 'Save Changes' : 'Add to Catalogue'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Catalogue Entry"
        message={`Remove "${deleteTarget?.name}" from the recommended certification catalogue?`}
      />
    </div>
  );
};

export default CertCatalogue;
