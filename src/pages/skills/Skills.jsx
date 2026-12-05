import React, { useState, useEffect } from 'react';
import { StatCard, Card, StatusPill, ProgressBar } from '../../components/ui/Cards';
import { Plus, Search, Filter, Trash2, Edit2, Target } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { skillService } from '../../services/api';
import { SKILL_CATEGORIES, PROFICIENCY_LEVELS } from '../../utils/constants';
import { Modal, ConfirmDialog } from '../../components/ui/Modal';
import { Input, Select, Textarea, Button } from '../../components/ui/FormInputs';
import toast from 'react-hot-toast';

const Skills = () => {
  const { user } = useAuth();
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [isSaving, setIsSaving] = useState(false);

  const [formState, setFormState] = useState({
    name: '',
    category: SKILL_CATEGORIES[0],
    proficiency: 'Beginner',
    yearsOfExperience: 1,
    notes: ''
  });

  useEffect(() => {
    loadSkills();
  }, [user.id]);

  useEffect(() => {
    if (selectedSkill) {
      setFormState({
        name: selectedSkill.name || '',
        category: selectedSkill.category || SKILL_CATEGORIES[0],
        proficiency: selectedSkill.proficiency || 'Beginner',
        yearsOfExperience: selectedSkill.yearsOfExperience || 1,
        notes: selectedSkill.notes || ''
      });
    } else {
      setFormState({
        name: '',
        category: SKILL_CATEGORIES[0],
        proficiency: 'Beginner',
        yearsOfExperience: 1,
        notes: ''
      });
    }
  }, [selectedSkill, isModalOpen]);

  const loadSkills = async () => {
    setLoading(true);
    try {
      const data = await skillService.getSkills(user.id);
      setSkills(data);
    } catch (err) {
      toast.error('Failed to load skills');
    } finally {
      setLoading(false);
    }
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
        await skillService.updateSkill(selectedSkill.id, { ...formState, employeeId: user.id });
        toast.success('Skill updated successfully!');
      } else {
        await skillService.addSkill({ ...formState, employeeId: user.id });
        toast.success('Skill added successfully!');
      }
      setIsModalOpen(false);
      setSelectedSkill(null);
      loadSkills();
    } catch (err) {
      toast.error('Failed to save skill');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await skillService.deleteSkill(selectedSkill.id);
      toast.success('Skill deleted');
      setIsDeleteModalOpen(false);
      loadSkills();
    } catch (err) {
      toast.error('Delete failed');
    }
  };

  const filteredSkills = skills.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || s.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">My Skills</h1>
          <p className="text-muted mt-1">Manage and self-assess your technical and soft skills.</p>
        </div>
        <Button onClick={() => { setSelectedSkill(null); setIsModalOpen(true); }} className="gap-2">
          <Plus className="w-4 h-4" /> Add New Skill
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard title="Total Skills" value={skills.length} icon={Target} />
        <StatCard title="Expert Level" value={skills.filter(s => s.proficiency === 'Expert').length} icon={Target} statusColor="success" />
        <StatCard title="Advanced Level" value={skills.filter(s => s.proficiency === 'Advanced').length} icon={Target} />
        <StatCard title="Intermediate Level" value={skills.filter(s => s.proficiency === 'Intermediate').length} icon={Target} />
      </div>

      <Card>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex flex-1 items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
              <input
                type="text"
                placeholder="Search skills..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-border rounded-lg text-sm focus:ring-1 focus:ring-primary-500 outline-none"
              />
            </div>
            <Select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-48 py-2"
              options={['All', ...SKILL_CATEGORIES]}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSkills.map(skill => {
            const profObj = PROFICIENCY_LEVELS.find(p => p.level === skill.proficiency) || { val: 1, color: 'bg-primary-500' };
            return (
              <div key={skill.id} className="p-5 border border-border rounded-xl hover:border-primary-500 transition-all bg-white relative group">
                <div className="flex justify-between items-start mb-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-page px-2.5 py-1 rounded border border-border text-muted">
                    {skill.category}
                  </span>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => { setSelectedSkill(skill); setIsModalOpen(true); }} className="p-1 hover:bg-page rounded text-muted hover:text-primary-600"><Edit2 className="w-3.5 h-3.5" /></button>
                    <button onClick={() => { setSelectedSkill(skill); setIsDeleteModalOpen(true); }} className="p-1 hover:bg-rose-50 rounded text-muted hover:text-status-danger"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>

                <h4 className="text-base font-bold text-ink">{skill.name}</h4>
                <div className="mt-4 flex justify-between text-xs font-semibold mb-1">
                  <span className="text-muted">Proficiency</span>
                  <span className="text-primary-600 font-bold">{skill.proficiency}</span>
                </div>

                <ProgressBar progress={profObj.val * 25} color={profObj.color} />

                <div className="mt-4 pt-4 border-t border-border flex justify-between text-xs text-muted">
                  <span>Experience: {skill.yearsOfExperience} yrs</span>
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
            placeholder="e.g. React.js, Python, AWS"
            value={formState.name}
            onChange={(e) => setFormState({...formState, name: e.target.value})}
            required
          />
          <Select
            label="Category"
            options={SKILL_CATEGORIES}
            value={formState.category}
            onChange={(e) => setFormState({...formState, category: e.target.value})}
          />
          <div>
            <label className="block text-sm font-medium text-ink mb-2">Proficiency Level</label>
            <div className="grid grid-cols-4 gap-2">
              {PROFICIENCY_LEVELS.map(p => (
                <button
                  key={p.level}
                  type="button"
                  onClick={() => setFormState({...formState, proficiency: p.level})}
                  className={`py-2 text-xs font-bold rounded-lg border transition-all ${
                    formState.proficiency === p.level
                      ? 'bg-primary-600 text-white border-primary-600 shadow-sm'
                      : 'bg-white border-border text-muted hover:bg-page'
                  }`}
                >
                  {p.level}
                </button>
              ))}
            </div>
          </div>
          <Input
            label="Years of Experience"
            type="number"
            min="0"
            max="40"
            placeholder="e.g. 3"
            value={formState.yearsOfExperience}
            onChange={(e) => setFormState({...formState, yearsOfExperience: Number(e.target.value)})}
          />
          <Textarea
            label="Notes / Experience Details"
            placeholder="Describe projects or context where you used this skill..."
            value={formState.notes}
            onChange={(e) => setFormState({...formState, notes: e.target.value})}
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 border border-border rounded-lg text-sm font-medium hover:bg-page transition-colors"
            >
              Cancel
            </button>
            <Button type="submit" variant="primary" loading={isSaving}>
              {isSaving ? 'Saving...' : (selectedSkill ? 'Update Skill' : 'Save Skill')}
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
