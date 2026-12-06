import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download, FileSpreadsheet } from 'lucide-react';
import toast from 'react-hot-toast';
import { useData } from '../../context/DataContext';
import {
  activeUsers,
  certStatusMeta,
  isWithinRange,
  toLevelLabel,
} from '../../utils/selectors';
import { formatDate } from '../../utils/helpers';
import { Card, StatusPill } from '../../components/ui/Cards';
import { Select, Button } from '../../components/ui/FormInputs';

function escapeCsv(val) {
  const s = String(val ?? '');
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

const Reports = () => {
  const { state } = useData();
  const [searchParams, setSearchParams] = useSearchParams();

  const [reportType, setReportType] = useState(searchParams.get('type') || 'certifications');
  const [department, setDepartment] = useState(searchParams.get('department') || 'All');
  const [dateRange, setDateRange] = useState(searchParams.get('range') || 'all');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'All');

  useEffect(() => {
    const t = searchParams.get('type');
    const s = searchParams.get('status');
    const d = searchParams.get('department');
    if (t && ['employees', 'certifications', 'skills', 'training'].includes(t)) {
      setReportType(t);
    }
    if (s) setStatusFilter(s);
    if (d) setDepartment(d);
  }, [searchParams]);

  const activeUserList = useMemo(() => activeUsers(state), [state]);
  const allUsersMap = useMemo(() => new Map((state.users || []).map((u) => [u.id, u])), [state.users]);
  const skillCatMap = useMemo(
    () => new Map((state.skillCategories || []).map((c) => [c.id, c.name])),
    [state.skillCategories]
  );
  const courseMap = useMemo(
    () => new Map((state.courses || []).map((c) => [c.id, c])),
    [state.courses]
  );

  const statusOptions = useMemo(() => {
    if (reportType === 'employees') return ['All', 'Active', 'Inactive'];
    if (reportType === 'certifications') return ['All', 'Active', 'Expiring Soon', 'Expired'];
    if (reportType === 'skills') return ['All', 'Beginner', 'Intermediate', 'Advanced', 'Expert'];
    return ['All', 'NotStarted', 'InProgress', 'Completed'];
  }, [reportType]);

  const handleTypeChange = (nextType) => {
    setReportType(nextType);
    setStatusFilter('All');
    const next = new URLSearchParams(searchParams);
    next.set('type', nextType);
    next.delete('status');
    setSearchParams(next, { replace: true });
  };

  const { columns, rows } = useMemo(() => {
    const matchDept = (dept) => {
      if (department === 'All') return true;
      if (department === 'Others') {
        return !['Consulting', 'Technology', 'Operations'].includes(dept);
      }
      return dept === department;
    };
    const matchRange = (dateStr) => {
      if (dateRange === 'all') return true;
      return isWithinRange(dateStr, dateRange);
    };

    if (reportType === 'employees') {
      const data = (state.users || [])
        .filter((u) => matchDept(u.department))
        .filter((u) => matchRange(u.createdAt))
        .filter((u) => statusFilter === 'All' || u.status === statusFilter)
        .map((u) => ({
          id: u.id,
          cells: [u.id, u.name, u.email, u.department, u.designation, u.role, u.status, u.createdAt],
          statusBadge: u.status,
          variant: u.status === 'Active' ? 'success' : 'danger',
        }));
      return {
        columns: ['ID', 'Name', 'Email', 'Department', 'Designation', 'Role', 'Status', 'Joined'],
        rows: data,
      };
    }

    if (reportType === 'certifications') {
      const activeIds = new Set(activeUserList.map((u) => u.id));
      const data = (state.certifications || [])
        .filter((c) => activeIds.has(c.userId))
        .map((c) => {
          const emp = allUsersMap.get(c.userId);
          const meta = certStatusMeta(c);
          return { c, emp, meta };
        })
        .filter(({ emp }) => emp && matchDept(emp.department))
        .filter(({ c }) => matchRange(c.issueDate || c.createdAt))
        .filter(({ meta }) => statusFilter === 'All' || meta.status === statusFilter)
        .map(({ c, emp, meta }) => ({
          id: c.id,
          cells: [
            emp.name,
            emp.department,
            c.name,
            c.issuer,
            formatDate(c.issueDate),
            formatDate(c.expiryDate),
            meta.status,
          ],
          statusBadge: meta.label,
          variant: meta.variant,
        }));
      return {
        columns: ['Employee', 'Department', 'Certification', 'Issuer', 'Issued', 'Expiry', 'Status'],
        rows: data,
      };
    }

    if (reportType === 'skills') {
      const activeIds = new Set(activeUserList.map((u) => u.id));
      const data = (state.skills || [])
        .filter((s) => activeIds.has(s.userId))
        .map((s) => {
          const emp = allUsersMap.get(s.userId);
          const label = toLevelLabel(s.level);
          return { s, emp, label };
        })
        .filter(({ emp }) => emp && matchDept(emp.department))
        .filter(({ s }) => matchRange(s.createdAt))
        .filter(({ label }) => statusFilter === 'All' || label === statusFilter)
        .map(({ s, emp, label }) => ({
          id: s.id,
          cells: [
            emp.name,
            emp.department,
            s.name,
            skillCatMap.get(s.categoryId) || 'General',
            `${label} (${s.level}%)`,
            `${s.yearsExp} yrs`,
          ],
          statusBadge: label,
          variant: s.level >= 75 ? 'success' : s.level >= 50 ? 'info' : 'warning',
        }));
      return {
        columns: ['Employee', 'Department', 'Skill', 'Category', 'Proficiency', 'Experience'],
        rows: data,
      };
    }

    // training
    const activeIds = new Set(activeUserList.map((u) => u.id));
    const data = (state.assignments || [])
      .filter((a) => activeIds.has(a.userId))
      .map((a) => ({
        a,
        emp: allUsersMap.get(a.userId),
        course: courseMap.get(a.courseId),
      }))
      .filter(({ emp, course }) => emp && course && matchDept(emp.department))
      .filter(({ a }) => matchRange(a.assignedAt))
      .filter(({ a }) => statusFilter === 'All' || a.status === statusFilter)
      .map(({ a, emp, course }) => ({
        id: a.id,
        cells: [
          emp.name,
          emp.department,
          course.title,
          course.provider,
          `${a.progress}%`,
          formatDate(a.assignedAt),
          a.status,
        ],
        statusBadge: a.status,
        variant: a.status === 'Completed' ? 'success' : a.status === 'InProgress' ? 'info' : 'warning',
      }));
    return {
      columns: ['Employee', 'Department', 'Course', 'Provider', 'Progress', 'Assigned', 'Status'],
      rows: data,
    };
  }, [
    reportType,
    department,
    dateRange,
    statusFilter,
    state,
    activeUserList,
    allUsersMap,
    skillCatMap,
    courseMap,
  ]);

  const handleExportCsv = () => {
    if (rows.length === 0) {
      toast.error('No rows to export');
      return;
    }
    const header = columns.map(escapeCsv).join(',');
    const body = rows.map((r) => r.cells.map(escapeCsv).join(',')).join('\n');
    const csv = `${header}\n${body}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `skillify-${reportType}-report.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(`Exported ${rows.length} rows to CSV`);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Organization Reports</h1>
          <p className="text-muted mt-1">
            Filter workforce capabilities, compliance, and training metrics and export CSV reports.
          </p>
        </div>
        <Button onClick={handleExportCsv} className="gap-2">
          <Download className="w-4 h-4" /> Export CSV ({rows.length})
        </Button>
      </div>

      <Card>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <Select
            label="Report Type"
            value={reportType}
            onChange={(e) => handleTypeChange(e.target.value)}
            options={[
              { value: 'certifications', label: 'Certifications' },
              { value: 'employees', label: 'Employees' },
              { value: 'skills', label: 'Skills' },
              { value: 'training', label: 'Training Assignments' },
            ]}
          />
          <Select
            label="Department"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            options={['All', 'Consulting', 'Technology', 'Operations', 'Others']}
          />
          <Select
            label="Date Range"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            options={[
              { value: 'all', label: 'All Time' },
              { value: '30d', label: 'Last 30 Days' },
              { value: '3m', label: 'Last 3 Months' },
              { value: '6m', label: 'Last 6 Months' },
              { value: '12m', label: 'Last 12 Months' },
            ]}
          />
          <Select
            label="Status / Level"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={statusOptions}
          />
        </div>

        <div className="flex items-center justify-between text-xs text-muted mb-3">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <FileSpreadsheet className="w-4 h-4 text-primary-600" />
            Showing {rows.length} matching records
          </span>
        </div>

        {rows.length === 0 ? (
          <div className="py-12 text-center text-sm text-muted">
            No records match the current report filters.
          </div>
        ) : (
          <div className="overflow-x-auto -mx-6">
            <table className="w-full text-left">
              <thead className="bg-page text-muted uppercase text-[10px] font-bold tracking-widest border-y border-border">
                <tr>
                  {columns.map((col) => (
                    <th key={col} className="px-6 py-3.5">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {rows.map((row) => (
                  <tr key={row.id} className="hover:bg-page/60 transition-colors">
                    {row.cells.map((cell, idx) => {
                      const isLast = idx === row.cells.length - 1;
                      const showPill =
                        (reportType === 'certifications' && isLast) ||
                        (reportType === 'training' && isLast) ||
                        (reportType === 'employees' && idx === 6);
                      return (
                        <td key={idx} className="px-6 py-3.5 text-ink">
                          {showPill ? (
                            <StatusPill status={row.statusBadge} variant={row.variant} />
                          ) : (
                            cell
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};

export default Reports;
