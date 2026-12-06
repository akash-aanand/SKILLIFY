import React, { useEffect, useState } from 'react';
import { Bell, ShieldCheck, RotateCcw, Plus, Trash2, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { useData } from '../../context/DataContext';
import { Card } from '../../components/ui/Cards';
import { Button, Input, Select } from '../../components/ui/FormInputs';
import { ConfirmDialog } from '../../components/ui/Modal';
import { toLevelLabel, toNumericLevel } from '../../utils/selectors';

const Settings = () => {
  const {
    state,
    updateAlertRules,
    saveRoleRequirements,
    deleteRoleRequirements,
    resetDemoData,
  } = useData();

  const [activeTab, setActiveTab] = useState('alerts');
  const [alertEnabled, setAlertEnabled] = useState(state.alertRules?.enabled ?? true);
  const [reminderDays, setReminderDays] = useState(state.alertRules?.reminderDays ?? [90, 60, 30]);
  const [customDay, setCustomDay] = useState('');

  const roleKeys = Object.keys(state.roleRequirements || {});
  const [selectedRole, setSelectedRole] = useState(roleKeys[0] || '');
  const [newRoleName, setNewRoleName] = useState('');
  const [roleItems, setRoleItems] = useState(state.roleRequirements?.[roleKeys[0]] || []);
  const [newReqSkill, setNewReqSkill] = useState('');
  const [newReqLevel, setNewReqLevel] = useState(75);
  const [saving, setSaving] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);

  useEffect(() => {
    setAlertEnabled(state.alertRules?.enabled ?? true);
    setReminderDays(state.alertRules?.reminderDays ?? [90, 60, 30]);
  }, [state.alertRules]);

  useEffect(() => {
    if (selectedRole && state.roleRequirements?.[selectedRole]) {
      setRoleItems(state.roleRequirements[selectedRole]);
    }
  }, [selectedRole, state.roleRequirements]);

  const togglePresetDay = (day) => {
    setReminderDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort((a, b) => b - a)
    );
  };

  const addCustomDay = (e) => {
    e.preventDefault();
    const num = Number(customDay);
    if (!num || num < 1 || num > 365) {
      toast.error('Enter a valid number of days (1-365)');
      return;
    }
    if (!reminderDays.includes(num)) {
      setReminderDays((prev) => [...prev, num].sort((a, b) => b - a));
    }
    setCustomDay('');
  };

  const handleSaveAlerts = async () => {
    setSaving(true);
    try {
      await updateAlertRules({ enabled: alertEnabled, reminderDays });
      toast.success('Alert rules updated');
    } catch {
      toast.error('Failed to save alert rules');
    } finally {
      setSaving(false);
    }
  };

  const handleAddRoleSkill = (e) => {
    e.preventDefault();
    if (!newReqSkill.trim()) return;
    if (roleItems.some((i) => i.skillName.toLowerCase() === newReqSkill.trim().toLowerCase())) {
      toast.error('Skill already listed for this role');
      return;
    }
    setRoleItems((prev) => [
      ...prev,
      { skillName: newReqSkill.trim(), requiredLevel: Number(newReqLevel) },
    ]);
    setNewReqSkill('');
  };

  const handleCreateRole = (e) => {
    e.preventDefault();
    const clean = newRoleName.trim();
    if (!clean) return;
    if (state.roleRequirements?.[clean]) {
      setSelectedRole(clean);
      setNewRoleName('');
      return;
    }
    saveRoleRequirements(clean, [{ skillName: 'SQL', requiredLevel: 50 }]);
    setSelectedRole(clean);
    setNewRoleName('');
    toast.success(`Created role mapping "${clean}"`);
  };

  const handleSaveRole = async () => {
    if (!selectedRole) return;
    setSaving(true);
    try {
      await saveRoleRequirements(selectedRole, roleItems);
      toast.success(`Saved skill requirements for "${selectedRole}"`);
    } catch {
      toast.error('Failed to save role requirements');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRole = async () => {
    if (!selectedRole) return;
    await deleteRoleRequirements(selectedRole);
    const remaining = Object.keys(state.roleRequirements || {}).filter((k) => k !== selectedRole);
    setSelectedRole(remaining[0] || '');
    toast.success(`Deleted role mapping "${selectedRole}"`);
  };

  const handleResetDemo = async () => {
    setSaving(true);
    try {
      await resetDemoData();
      setResetOpen(false);
      toast.success('Demo dataset reset to clean initial state');
    } catch {
      toast.error('Failed to reset demo data');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-ink">System Settings</h1>
        <p className="text-muted mt-1">
          Configure certification expiry alert rules, role-skill benchmarks, and demo workspace data.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-border">
        {[
          { id: 'alerts', label: 'Alert Rules', icon: Bell },
          { id: 'roles', label: 'Role-Skill Mapping', icon: ShieldCheck },
          { id: 'demo', label: 'Demo Data', icon: RotateCcw },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 px-3 text-sm font-semibold flex items-center gap-2 border-b-2 transition-colors ${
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

      {activeTab === 'alerts' && (
        <Card title="Certification Expiry Alert Rules">
          <div className="space-y-6 max-w-xl">
            <label className="flex items-center justify-between p-4 rounded-xl border border-border bg-page/50 cursor-pointer">
              <div>
                <p className="text-sm font-bold text-ink">Automated Expiry Reminders</p>
                <p className="text-xs text-muted mt-0.5">
                  Trigger alerts before certifications expire at configured intervals.
                </p>
              </div>
              <input
                type="checkbox"
                checked={alertEnabled}
                onChange={(e) => setAlertEnabled(e.target.checked)}
                className="w-5 h-5 rounded border-border text-primary-600 focus:ring-primary-500"
              />
            </label>

            <div>
              <p className="text-sm font-semibold text-ink mb-2">Reminder Intervals (Days Before Expiry)</p>
              <div className="flex flex-wrap gap-2">
                {[90, 60, 30, 14, 7].map((day) => {
                  const active = reminderDays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => togglePresetDay(day)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                        active
                          ? 'bg-primary-600 text-white border-primary-600'
                          : 'bg-white text-muted border-border hover:bg-page'
                      }`}
                    >
                      {day} days
                    </button>
                  );
                })}
              </div>
            </div>

            <form onSubmit={addCustomDay} className="flex items-end gap-3">
              <Input
                label="Add Custom Interval (Days)"
                type="number"
                min="1"
                max="365"
                placeholder="e.g. 45"
                value={customDay}
                onChange={(e) => setCustomDay(e.target.value)}
              />
              <Button type="submit" variant="secondary" className="shrink-0">
                Add Day
              </Button>
            </form>

            <div className="flex flex-wrap gap-2">
              {reminderDays.map((day) => (
                <span
                  key={day}
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-50 text-primary-800 text-xs font-semibold border border-primary-100"
                >
                  {day}d before expiry
                  <button
                    type="button"
                    aria-label={`Remove ${day} days reminder`}
                    onClick={() => setReminderDays((prev) => prev.filter((d) => d !== day))}
                    className="hover:text-status-danger"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>

            <div className="pt-4 border-t border-border">
              <Button onClick={handleSaveAlerts} loading={saving} className="gap-2">
                <Save className="w-4 h-4" /> Save Alert Rules
              </Button>
            </div>
          </div>
        </Card>
      )}

      {activeTab === 'roles' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card title="Roles / Designations">
            <form onSubmit={handleCreateRole} className="flex gap-2 mb-4">
              <Input
                placeholder="New role name..."
                value={newRoleName}
                onChange={(e) => setNewRoleName(e.target.value)}
              />
              <Button type="submit" size="sm" className="shrink-0">
                <Plus className="w-4 h-4" />
              </Button>
            </form>
            <div className="space-y-1.5 max-h-96 overflow-y-auto">
              {roleKeys.map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setSelectedRole(role)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center justify-between transition-colors ${
                    selectedRole === role
                      ? 'bg-primary-600 text-white'
                      : 'bg-page/60 text-ink hover:bg-primary-50'
                  }`}
                >
                  <span className="truncate">{role}</span>
                  <span className={selectedRole === role ? 'text-primary-100' : 'text-muted'}>
                    {(state.roleRequirements[role] || []).length}
                  </span>
                </button>
              ))}
            </div>
          </Card>

          <Card
            title={selectedRole ? `Required Skills — ${selectedRole}` : 'Select a Role'}
            className="lg:col-span-2"
            action={
              selectedRole && (
                <button
                  type="button"
                  onClick={handleDeleteRole}
                  className="text-xs font-semibold text-status-danger hover:underline"
                >
                  Delete Role
                </button>
              )
            }
          >
            {selectedRole ? (
              <div className="space-y-6">
                <div className="space-y-3">
                  {roleItems.map((item, idx) => (
                    <div
                      key={item.skillName}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl border border-border bg-page/40"
                    >
                      <span className="text-sm font-bold text-ink">{item.skillName}</span>
                      <div className="flex items-center gap-3">
                        <div className="w-44">
                          <Select
                            aria-label={`Required level for ${item.skillName}`}
                            value={toNumericLevel(item.requiredLevel)}
                            onChange={(e) => {
                              const level = Number(e.target.value);
                              setRoleItems((prev) =>
                                prev.map((r, i) => (i === idx ? { ...r, requiredLevel: level } : r))
                              );
                            }}
                            options={[
                              { value: 25, label: 'Beginner (25%)' },
                              { value: 50, label: 'Intermediate (50%)' },
                              { value: 75, label: 'Advanced (75%)' },
                              { value: 100, label: 'Expert (100%)' },
                            ]}
                          />
                        </div>
                        <button
                          type="button"
                          aria-label={`Remove ${item.skillName}`}
                          onClick={() =>
                            setRoleItems((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="p-1.5 text-muted hover:text-status-danger hover:bg-rose-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleAddRoleSkill} className="flex flex-col sm:flex-row gap-3 items-end pt-3 border-t border-border">
                  <Input
                    label="Add Skill Requirement"
                    placeholder="e.g. Kubernetes"
                    value={newReqSkill}
                    onChange={(e) => setNewReqSkill(e.target.value)}
                  />
                  <Select
                    label="Target Level"
                    value={newReqLevel}
                    onChange={(e) => setNewReqLevel(Number(e.target.value))}
                    options={[
                      { value: 25, label: 'Beginner (25%)' },
                      { value: 50, label: 'Intermediate (50%)' },
                      { value: 75, label: 'Advanced (75%)' },
                      { value: 100, label: 'Expert (100%)' },
                    ]}
                  />
                  <Button type="submit" variant="secondary" className="shrink-0">
                    Add Skill
                  </Button>
                </form>

                <div className="flex items-center justify-between pt-4 border-t border-border">
                  <p className="text-xs text-muted">
                    Updates immediately affect Employee Skill Gap and Manager Project Readiness.
                  </p>
                  <Button onClick={handleSaveRole} loading={saving} className="gap-2">
                    <Save className="w-4 h-4" /> Save Mapping
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted">Create or select a role to edit required skills.</p>
            )}
          </Card>
        </div>
      )}

      {activeTab === 'demo' && (
        <Card title="Demo Workspace Data">
          <div className="max-w-lg space-y-4">
            <p className="text-sm text-muted">
              Resetting demo data regenerates the deterministic 60-user workforce dataset (preserving the 11 named demo accounts, 8 direct reports for Shreya Sinha, certifications, skills, and assignments) and replaces all local edits.
            </p>
            <Button variant="danger" onClick={() => setResetOpen(true)} className="gap-2">
              <RotateCcw className="w-4 h-4" /> Reset Demo Data
            </Button>
          </div>
        </Card>
      )}

      <ConfirmDialog
        isOpen={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={handleResetDemo}
        confirmText="Reset Data"
        loading={saving}
        title="Reset Demo Data?"
        message="This will wipe local changes in localStorage and restore the freshly seeded 60-user dataset."
      />
    </div>
  );
};

export default Settings;
