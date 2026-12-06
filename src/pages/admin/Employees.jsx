import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Plus, Edit2, UserMinus, UserCheck, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import { useData } from '../../context/DataContext';
import { Card, StatusPill, Button } from '../../components/ui/Cards';
import { Modal, ConfirmDialog } from '../../components/ui/Modal';
import { Input, Select } from '../../components/ui/FormInputs';

function escapeCsv(val) {
  const s = String(val ?? '');
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

const Employees = () => {
  const { state, addEmployee, updateEmployee, updateEmployeeStatus } = useData();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState(searchParams.get('department') || 'All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [statusTarget, setStatusTarget] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const param = searchParams.get('department');
    if (param) setDeptFilter(param);
  }, [searchParams]);

  const employees = state.users || [];
  const managers = useMemo(
    () => employees.filter((u) => (u.role === 'MANAGER' || u.role === 'ADMIN') && u.status !== 'Inactive'),
    [employees]
  );

  const filteredEmployees = useMemo(() => {
    const q = search.trim().toLowerCase();
    return employees.filter((e) => {
      const matchesSearch =
        !q ||
        e.name.toLowerCase().includes(q) ||
        e.id.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        e.department.toLowerCase().includes(q);
      const matchesDept =
        deptFilter === 'All' ||
        (deptFilter === 'Others'
          ? !['Consulting', 'Technology', 'Operations'].includes(e.department)
          : e.department === deptFilter);
      const matchesStatus = statusFilter === 'All' || (e.status || 'Active') === statusFilter;
      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [employees, search, deptFilter, statusFilter]);

  const handleDeptChange = (val) => {
    setDeptFilter(val);
    const next = new URLSearchParams(searchParams);
    if (val === 'All') next.delete('department');
    else next.set('department', val);
    setSearchParams(next, { replace: true });
  };

  const handleAddEmployee = () => {
    setEditingEmployee(null);
    setShowAddModal(true);
  };

  const handleEditEmployee = (emp) => {
    setEditingEmployee(emp);
    setShowAddModal(true);
  };

  const handleToggleStatus = async () => {
    if (!statusTarget) return;
    const nextStatus = statusTarget.status === 'Inactive' ? 'Active' : 'Inactive';
    setIsSaving(true);
    try {
      await updateEmployeeStatus(statusTarget.id, nextStatus);
      toast.success(
        `${statusTarget.name} has been ${nextStatus === 'Inactive' ? 'deactivated' : 'reactivated'}`
      );
      setStatusTarget(null);
    } catch {
      toast.error('Failed to update employee status');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveEmployee = async (e) => {
    e.preventDefault();
    const form = e.target;
    const name = form.elements['name'].value.trim();
    const email = form.elements['email'].value.trim();
    const designation = form.elements['designation'].value.trim();
    const department = form.elements['department'].value;
    const role = form.elements['role'].value;
    const managerId = form.elements['managerId'].value;

    if (!name || !email || !designation || !department || !role) {
      toast.error('Please fill all required fields');
      return;
    }

    setIsSaving(true);
    try {
      const empData = { name, email, department, designation, role, managerId };
      if (editingEmployee) {
        await updateEmployee(editingEmployee.id, empData);
        toast.success(`${name} updated successfully!`);
      } else {
        await addEmployee(empData);
        toast.success(`${name} added successfully!`);
      }
      setShowAddModal(false);
      setEditingEmployee(null);
    } catch {
      toast.error('Failed to save employee');
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportCsv = () => {
    const header = ['ID', 'Name', 'Email', 'Department', 'Designation', 'Role', 'Status', 'Joined'].join(',');
    const body = filteredEmployees
      .map((u) =>
        [u.id, u.name, u.email, u.department, u.designation, u.role, u.status || 'Active', u.createdAt]
          .map(escapeCsv)
          .join(',')
      )
      .join('\n');
    const blob = new Blob([`${header}\n${body}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'skillify-employees.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filteredEmployees.length} employees`);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Employee Management</h1>
          <p className="text-muted mt-1">
            Onboard, manage roles, and monitor active/deactivated accounts ({filteredEmployees.length} shown).
          </p>
        </div>
        <div className="flex gap-3">
          <Button onClick={handleExportCsv} variant="secondary" className="gap-2">
            <Download className="w-4 h-4" /> Export CSV
          </Button>
          <Button onClick={handleAddEmployee} variant="primary" className="gap-2">
            <Plus className="w-4 h-4" /> Add Employee
          </Button>
        </div>
      </div>

      <Card>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              type="text"
              placeholder="Search by name, ID, email, or department..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-border rounded-lg text-sm outline-none focus:ring-1 focus:ring-primary-500"
            />
          </div>
          <div className="w-44">
            <Select
              aria-label="Filter by department"
              value={deptFilter}
              onChange={(e) => handleDeptChange(e.target.value)}
              options={['All', 'Consulting', 'Technology', 'Operations', 'Others']}
            />
          </div>
          <div className="w-40">
            <Select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={['All', 'Active', 'Inactive']}
            />
          </div>
        </div>

        <div className="overflow-x-auto -mx-6">
          <table className="w-full text-left">
            <thead className="bg-page text-muted uppercase text-[10px] font-bold tracking-widest border-y border-border">
              <tr>
                <th className="px-6 py-4">Employee</th>
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">Department</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredEmployees.map((emp) => {
                const isInactive = emp.status === 'Inactive';
                return (
                  <tr key={emp.id} className="hover:bg-page transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img src={emp.avatar} alt="" className="w-8 h-8 rounded-full border border-border object-cover" />
                        <div>
                          <p className="text-sm font-bold text-ink leading-none">{emp.name}</p>
                          <p className="text-[11px] text-muted mt-1">{emp.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-muted">{emp.id}</td>
                    <td className="px-6 py-4 text-sm text-ink">{emp.department}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          emp.role === 'ADMIN'
                            ? 'bg-purple-100 text-purple-700'
                            : emp.role === 'MANAGER'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {emp.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <StatusPill
                        status={emp.status || 'Active'}
                        variant={isInactive ? 'danger' : 'success'}
                      />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {!isInactive && (
                          <button
                            type="button"
                            aria-label={`Edit ${emp.name}`}
                            onClick={() => handleEditEmployee(emp)}
                            className="p-1.5 hover:bg-primary-50 rounded-lg text-primary-600 transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          aria-label={isInactive ? `Reactivate ${emp.name}` : `Deactivate ${emp.name}`}
                          onClick={() => setStatusTarget(emp)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            isInactive
                              ? 'hover:bg-emerald-50 text-emerald-600'
                              : 'hover:bg-rose-50 text-status-danger'
                          }`}
                        >
                          {isInactive ? <UserCheck className="w-4 h-4" /> : <UserMinus className="w-4 h-4" />}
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
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setEditingEmployee(null);
        }}
        title={editingEmployee ? 'Edit Employee' : 'Add New Employee'}
      >
        <form onSubmit={handleSaveEmployee} className="space-y-4">
          <Input
            name="name"
            label="Full Name"
            placeholder="e.g. Priya Sharma"
            defaultValue={editingEmployee?.name}
            required
          />
          <Input
            name="email"
            type="email"
            label="Email Address"
            placeholder="name@skillify.com"
            defaultValue={editingEmployee?.email}
            required
          />
          <Input
            name="designation"
            label="Designation"
            placeholder="e.g. Senior Frontend Developer"
            defaultValue={editingEmployee?.designation}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              name="department"
              label="Department"
              defaultValue={editingEmployee?.department || 'Technology'}
              options={['Technology', 'Consulting', 'Operations', 'Others']}
            />
            <Select
              name="role"
              label="Role"
              defaultValue={editingEmployee?.role || 'EMPLOYEE'}
              options={[
                { value: 'EMPLOYEE', label: 'Employee' },
                { value: 'MANAGER', label: 'Manager' },
                { value: 'ADMIN', label: 'Admin' },
              ]}
            />
          </div>
          <Select
            name="managerId"
            label="Reporting Manager"
            defaultValue={editingEmployee?.managerId || '159834'}
            options={managers.map((m) => ({ value: m.id, label: `${m.name} (${m.department})` }))}
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setShowAddModal(false);
                setEditingEmployee(null);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={isSaving}>
              {editingEmployee ? 'Save Changes' : 'Add Employee'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(statusTarget)}
        onClose={() => setStatusTarget(null)}
        onConfirm={handleToggleStatus}
        loading={isSaving}
        confirmText={statusTarget?.status === 'Inactive' ? 'Reactivate' : 'Deactivate'}
        title={statusTarget?.status === 'Inactive' ? 'Reactivate Employee' : 'Deactivate Employee'}
        message={
          statusTarget?.status === 'Inactive'
            ? `Restore active access for ${statusTarget?.name}?`
            : `Deactivate ${statusTarget?.name}? They will be blocked from signing in and excluded from all counts, teams, and analytics.`
        }
      />
    </div>
  );
};

export default Employees;
