import React, { useMemo, useState } from 'react';
import { Plus, Edit2, Trash2, FolderTree, Award, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useData } from '../../context/DataContext';
import { Card, StatusPill } from '../../components/ui/Cards';
import { Button, Input } from '../../components/ui/FormInputs';
import { Modal, ConfirmDialog } from '../../components/ui/Modal';

const Categories = () => {
  const { state, addCategory, updateCategory, deleteCategory } = useData();
  const [activeTab, setActiveTab] = useState('skill'); // 'skill' | 'cert'
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [catName, setCatName] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [blockError, setBlockError] = useState('');
  const [saving, setSaving] = useState(false);

  const skillUsageMap = useMemo(() => {
    const map = new Map();
    for (const s of state.skills || []) {
      map.set(s.categoryId, (map.get(s.categoryId) || 0) + 1);
    }
    return map;
  }, [state.skills]);

  const certUsageMap = useMemo(() => {
    const map = new Map();
    for (const c of state.certifications || []) {
      map.set(c.categoryId, (map.get(c.categoryId) || 0) + 1);
    }
    for (const item of state.certCatalogue || []) {
      map.set(item.categoryId, (map.get(item.categoryId) || 0) + 1);
    }
    return map;
  }, [state.certifications, state.certCatalogue]);

  const categories = activeTab === 'skill' ? state.skillCategories || [] : state.certCategories || [];
  const usageMap = activeTab === 'skill' ? skillUsageMap : certUsageMap;

  const openAdd = () => {
    setEditingCat(null);
    setCatName('');
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditingCat(cat);
    setCatName(cat.name);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!catName.trim()) {
      toast.error('Category name is required');
      return;
    }
    setSaving(true);
    try {
      if (editingCat) {
        await updateCategory(activeTab, editingCat.id, catName);
        toast.success('Category updated');
      } else {
        await addCategory(activeTab, catName);
        toast.success('Category added');
      }
      setModalOpen(false);
      setBlockError('');
    } catch (err) {
      toast.error(err.message || 'Failed to save category');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteCategory(activeTab, deleteTarget.id);
      toast.success(`Deleted "${deleteTarget.name}"`);
      setDeleteTarget(null);
      setBlockError('');
    } catch (err) {
      setBlockError(err.message || 'Cannot delete category currently in use');
      toast.error(err.message || 'Cannot delete category currently in use');
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Skills & Certification Categories</h1>
          <p className="text-muted mt-1">
            Organize taxonomy for employee skills and certifications across the organization.
          </p>
        </div>
        <Button onClick={openAdd} className="gap-2">
          <Plus className="w-4 h-4" />
          Add {activeTab === 'skill' ? 'Skill' : 'Certification'} Category
        </Button>
      </div>

      {blockError && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-sm font-medium">
            <AlertCircle className="w-5 h-5 text-status-danger shrink-0" />
            <span>{blockError}</span>
          </div>
          <button
            type="button"
            onClick={() => setBlockError('')}
            className="text-xs font-bold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      <Card>
        <div className="flex items-center gap-6 border-b border-border mb-6">
          {[
            { id: 'skill', label: `Skill Categories (${(state.skillCategories || []).length})`, icon: FolderTree },
            { id: 'cert', label: `Certification Categories (${(state.certCategories || []).length})`, icon: Award },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setBlockError('');
                }}
                className={`pb-3 text-sm font-semibold flex items-center gap-2 border-b-2 transition-colors ${
                  active
                    ? 'border-primary-600 text-primary-700'
                    : 'border-transparent text-muted hover:text-ink'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="overflow-x-auto -mx-6">
          <table className="w-full text-left">
            <thead className="bg-page text-muted uppercase text-[10px] font-bold tracking-widest border-y border-border">
              <tr>
                <th className="px-6 py-3.5">Category Name</th>
                <th className="px-6 py-3.5">Usage Count</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-sm">
              {categories.map((cat) => {
                const count = usageMap.get(cat.id) || 0;
                return (
                  <tr key={cat.id} className="hover:bg-page/60 transition-colors">
                    <td className="px-6 py-4 font-semibold text-ink">{cat.name}</td>
                    <td className="px-6 py-4 text-muted font-medium">
                      {count} {activeTab === 'skill' ? 'skill records' : 'certs & catalogue items'}
                    </td>
                    <td className="px-6 py-4">
                      <StatusPill
                        status={count > 0 ? 'In Use' : 'Unused'}
                        variant={count > 0 ? 'success' : 'info'}
                      />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={`Edit ${cat.name}`}
                          onClick={() => openEdit(cat)}
                          className="p-1.5 rounded-lg text-muted hover:text-primary-700 hover:bg-primary-50"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${cat.name}`}
                          onClick={() => setDeleteTarget(cat)}
                          className="p-1.5 rounded-lg text-muted hover:text-status-danger hover:bg-rose-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingCat ? 'Edit Category' : 'Add Category'}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Category Name"
            placeholder={activeTab === 'skill' ? 'e.g. Platform Engineering' : 'e.g. Cloud Security'}
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
            required
          />
          <div className="flex justify-end gap-3 pt-3 border-t border-border">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editingCat ? 'Save Changes' : 'Create Category'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Category"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? Categories referenced by existing records cannot be removed.`}
      />
    </div>
  );
};

export default Categories;
