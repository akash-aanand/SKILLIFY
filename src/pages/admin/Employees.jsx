import React, { useState, useEffect } from 'react';
import { Card, StatusPill, Button } from '../../components/ui/Cards';
import {
  Users, Search, Filter, Plus,
  Edit2, UserMinus,
  Download, Mail, CheckCircle2,
  X
} from 'lucide-react';
import { adminService } from '../../services/api';
import { Modal } from '../../components/ui/Modal';
import { Input, Select } from '../../components/ui/FormInputs';
import toast from 'react-hot-toast';

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    try {
      const data = await adminService.getAllEmployees();
      setEmployees(data);
    } catch (err) {
      toast.error('Failed to load employees');
    } finally {
      setLoading(false);
    }
  };

  const handleAddEmployee = () => {
    setEditingEmployee(null);
    setShowAddModal(true);
  };

  const handleEditEmployee = (emp) => {
    setEditingEmployee(emp);
    setShowAddModal(true);
  };

  const handleDeactivateEmployee = async (emp) => {
    if (!window.confirm(`Are you sure you want to deactivate ${emp.name}?`)) return;
    try {
      await adminService.updateEmployeeStatus(emp.id, 'Inactive');
      toast.success(`${emp.name} has been deactivated`);
      loadEmployees();
    } catch (err) {
      toast.error('Failed to deactivate employee');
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

    if (!name || !email || !designation || !department || !role) {
      toast.error('Please fill all fields');
      return;
    }

    setIsSaving(true);
    try {
      const empData = { name, email, department, designation, role };

      if (editingEmployee) {
        await adminService.updateEmployee(editingEmployee.id, empData);
        toast.success(`${name} updated successfully!`);
      } else {
        await adminService.addEmployee(empData);
        toast.success(`${name} added successfully!`);
      }

      setShowAddModal(false);
      setEditingEmployee(null);
      loadEmployees();
    } catch (err) {
      toast.error('Failed to save employee');
    } finally {
      setIsSaving(false);
    }
  };

  const filteredEmployees = employees.filter(e =>
    e.name.toLowerCase().includes(search.toLowerCase()) ||
    e.id.includes(search) ||
    e.department.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Employee Management</h1>
          <p className="text-muted mt-1">Onboard, manage roles, and monitor status across the organization.</p>
        </div>
        <div className="flex gap-3">
          <Button
            onClick={() => window.location.href = '/api/employees/export'}
            variant="secondary"
            className="gap-2"
          >
            <Download className="w-4 h-4" /> Export CSV
          </Button>
          <Button onClick={handleAddEmployee} variant="primary" className="gap-2">
            <Plus className="w-4 h-4" /> Add Employee
          </Button>
        </div>
      </div>

      <Card>
        <div className="flex items-center gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              type="text"
              placeholder="Search by name, ID or department..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-border rounded-lg text-sm outline-none focus:ring-1 focus:ring-primary-500"
            />
          </div>
          <button className="btn btn-secondary p-2">
            <Filter className="w-4 h-4 text-muted" />
          </button>
        </div>

        <div className="overflow-x-auto">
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
              {filteredEmployees.map(emp => (
                <tr key={emp.id} className="hover:bg-page transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img src={emp.avatar} alt="" className="w-8 h-8 rounded-full border border-border" />
                      <div>
                        <p className="text-sm font-bold text-ink leading-none">{emp.name}</p>
                        <p className="text-[10px] text-muted mt-1">{emp.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-muted">{emp.id}</td>
                  <td className="px-6 py-4 text-sm text-ink">{emp.department}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      emp.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' :
                      emp.role === 'MANAGER' ? 'bg-blue-100 text-blue-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {emp.role}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <StatusPill status={emp.status || 'Active'} variant="success" />
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {emp.status !== 'Inactive' && (
                        <button
                          onClick={() => handleEditEmployee(emp)}
                          className="p-1.5 hover:bg-primary-50 rounded-lg text-primary-600 transition-colors"
                          title="Edit Employee"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => handleDeactivateEmployee(emp)}
                        className="p-1.5 hover:bg-rose-50 rounded-lg text-status-danger transition-colors"
                        title="Deactivate Employee"
                      >
                        <UserMinus className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        isOpen={showAddModal}
        onClose={() => { setShowAddModal(false); setEditingEmployee(null); }}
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
            placeholder="e.g. Senior Developer"
            defaultValue={editingEmployee?.designation}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-ink mb-1">Department</label>
              <select
                name="department"
                defaultValue={editingEmployee?.department || 'Technology'}
                className="w-full px-3.5 py-2 rounded-lg border text-sm text-ink bg-white border-border focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
              >
                <option>Technology</option>
                <option>Consulting</option>
                <option>Operations</option>
                <option>Human Resources</option>
                <option>Finance</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1">Role</label>
              <select
                name="role"
                defaultValue={editingEmployee?.role || 'EMPLOYEE'}
                className="w-full px-3.5 py-2 rounded-lg border text-sm text-ink bg-white border-border focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
              >
                <option value="EMPLOYEE">Employee</option>
                <option value="MANAGER">Manager</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button
              type="button"
              variant="secondary"
              onClick={() => { setShowAddModal(false); setEditingEmployee(null); }}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={isSaving}>
              {isSaving ? 'Saving...' : (editingEmployee ? 'Save Changes' : 'Add Employee')}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Employees;
