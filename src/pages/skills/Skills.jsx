import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Search, Trash2, Edit2, Target } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { toLevelLabel, toNumericLevel } from '../../utils/selectors';
import { StatCard, Card, ProgressBar } from '../../components/ui/Cards';
import { Modal, ConfirmDialog } from '../../components/ui/Modal';
import { Input, Select, Textarea, Button } from '../../components/ui/FormInputs';

const LEVELS = [
  { label: 'Beginner', value: 25, color: 'bg-primary-200' },
  { label: 'Intermediate', value: 50, color: 'bg-primary-500' },
  { label: 'Advanced', value: 75, color: 'bg-primary-600' },
  { label: 'Expert', value: 100, color: 'bg-primary-900' },
];

const Skills = () => {
  const { user } = useAuth();
  const { state, addSkill, updateSkill, deleteSkill } = useData();
  const [searchParams, setSearchParams] = useSearchParams();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [isSaving, setIsSaving] = useState(false);

  const skillCategories = state.skillCategories || [];
  const categoryMap = useMemo(
    () => new Map(skillCategories.map((c) => [c.id, c.name])),
    [skillCategories]
  );

  const [formState, setFormState] = useState({
    name: '',
    categoryId: skillCategories[0]?.id || 'sc_1',
    level: 25,
    yearsExp: 1,
    notes: '',
  });

  useEffect(() => {
    if (searchParams.get('add') === '1') {
      setSelectedSkill(null);
      setFormState({
        name: '',
        categoryId: skillCategories[0]?.id || 'sc_1',
        level: 25,
        yearsExp: 1,
        notes: '',
      });
      setIsModalOpen(true);
      const next = new URLSearchParams(searchParams);
      next.delete('add');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams, skillCategories]);

  const skills = useMemo(
    () => (state.skills || []).filter((s) => s.userId === user.id),
    [state.skills, user.id]
  );

  const openAdd = () => {
    setSelectedSkill(null);
    setFormState({
      name: '',
      categoryId: skillCategories[0]?.id || 'sc_1',
      level: 25,
      yearsExp: 1,
      notes: '',
    });
    setIsModalOpen(true);
  };

  const openEdit = (skill) => {
    setSelectedSkill(skill);
    setFormState({
      name: skill.name || '',
      categoryId: skill.categoryId || skillCategories[0]?.id || 'sc_1',
      level: toNumericLevel(skill.level),
      yearsExp: skill.yearsExp ?? 1,
      notes: skill.notes || '',
    });
    setIsModalOpen(true);
  };

  const handleSaveSkill = async (e) => {
    e.preventDefault();
    if (!formState.name.trim()) {
      toast.error('Skill name is required');
      return;
    }
    setIsSaving(true);
    try {
      if (selectedSkill) {
        await updateSkill(selectedSkill.id, { ...formState, userId: user.id });
        toast.success('Skill updated successfully!');
      } else {
        await addSkill({ ...formState, userId: user.id });
        toast.success('Skill added successfully!');
      }
      setIsModalOpen(false);
      setSelectedSkill(null);
    } catch {
      toast.error('Failed to save skill');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedSkill) return;
    try {
      await deleteSkill(selectedSkill.id);
      toast.success('Skill deleted');
      setIsDeleteModalOpen(false);
      setSelectedSkill(null);
    } catch {
      toast.error('Delete failed');
    }
  };

  const filteredSkills = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return skills.filter((s) => {
      const matchesSearch = !q || s.name.toLowerCase().includes(q);
      const matchesCategory = categoryFilter === 'All' || s.categoryId === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [skills, searchQuery, categoryFilter]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">My Skills</h1>
          <p className="text-muted mt-1">Manage and self-assess your technical and soft skills.</p>
        </div>
        <Button onClick={openAdd} className="gap-2">
          <Plus className="w-4 h-4" /> Add New Skill
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Skills" value={skills.length} icon={Target} />
        <StatCard
          title="Expert Level"
          value={skills.filter((s) => toNumericLevel(s.level) === 100).length}
          icon={Target}
        />
        <StatCard
          title="Advanced Level"
          value={skills.filter((s) => toNumericLevel(s.level) === 75).length}
          icon={Target}
        />
        <StatCard
          title="Intermediate Level"
          value={skills.filter((s) => toNumericLevel(s.level) === 50).length}
          icon={Target}
        />
      </div>

      <Card>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
              <input
                type="text"
                placeholder="Search skills..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-border rounded-lg text-sm focus:ring-1 focus:ring-primary-500 outline-none"
              />
            </div>
            <div className="w-56">
              <Select
                aria-label="Filter skills by category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                options={[
                  { value: 'All', label: 'All Categories' },
                  ...skillCategories.map((c) => ({ value: c.id, label: c.name })),
                ]}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSkills.map((skill) => {
            const lvl = toNumericLevel(skill.level);
            const lvlMeta = LEVELS.find((l) => l.value === lvl) || LEVELS[0];
            return (
              <div
                key={skill.id}
                className="p-5 border border-border rounded-xl hover:border-primary-500 transition-all bg-white relative group"
              >
                <div className="flex justify-between items-start mb-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-page px-2.5 py-1 rounded border border-border text-muted">
                    {categoryMap.get(skill.categoryId) || 'General'}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label={`Edit ${skill.name}`}
                      onClick={() => openEdit(skill)}
                      className="p-1.5 hover:bg-page rounded text-muted hover:text-primary-600"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${skill.name}`}
                      onClick={() => {
                        setSelectedSkill(skill);
                        setIsDeleteModalOpen(true);
                      }}
                      className="p-1.5 hover:bg-rose-50 rounded text-muted hover:text-status-danger"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h4 className="text-base font-bold text-ink">{skill.name}</h4>
                <div className="mt-4 flex justify-between text-xs font-semibold mb-1">
                  <span className="text-muted">Proficiency</span>
                  <span className="text-primary-600 font-bold">
                    {toLevelLabel(lvl)} ({lvl}%)
                  </span>
                </div>

                <ProgressBar progress={lvl} color={lvlMeta.color} />

                <div className="mt-4 pt-4 border-t border-border flex justify-between text-xs text-muted">
                  <span>Experience: {skill.yearsExp} yrs</span>
                  <span>Last used: {skill.lastUsed || 'Recent'}</span>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedSkill ? 'Edit Skill' : 'Add New Skill'}
      >
        <form onSubmit={handleSaveSkill} className="space-y-4">
          <Input
            label="Skill Name"
            placeholder="e.g. React, Python, Azure"
            value={formState.name}
            onChange={(e) => setFormState({ ...formState, name: e.target.value })}
            required
          />
          <Select
            label="Category"
            value={formState.categoryId}
            onChange={(e) => setFormState({ ...formState, categoryId: e.target.value })}
            options={skillCategories.map((c) => ({ value: c.id, label: c.name }))}
          />
          <div>
            <label className="block text-sm font-medium text-ink mb-2">Proficiency Level</label>
            <div className="grid grid-cols-4 gap-2">
              {LEVELS.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => setFormState({ ...formState, level: p.value })}
                  className={`py-2 text-xs font-bold rounded-lg border transition-all ${
                    formState.level === p.value
                      ? 'bg-primary-600 text-white border-primary-600 shadow-sm'
                      : 'bg-white border-border text-muted hover:bg-page'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
          <Input
            label="Years of Experience"
            type="number"
            min="0"
            max="40"
            value={formState.yearsExp}
            onChange={(e) => setFormState({ ...formState, yearsExp: Number(e.target.value) })}
          />
          <Textarea
            label="Notes / Experience Details"
            placeholder="Describe projects or context where you used this skill..."
            value={formState.notes}
            onChange={(e) => setFormState({ ...formState, notes: e.target.value })}
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={isSaving}>
              {selectedSkill ? 'Update Skill' : 'Save Skill'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Skill"
        message={`Are you sure you want to remove "${selectedSkill?.name}" from your profile?`}
      />
    </div>
  );
};

export default Skills;
