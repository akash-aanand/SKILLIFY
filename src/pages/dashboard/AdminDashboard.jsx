import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, Award, Target, FileBarChart, BellRing, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useDateRange } from '../../context/DateRangeContext';
import {
  activeUsers,
  orgStats,
  departmentDistribution,
  certCompletionRate,
  topSkillCategories,
  expiringCerts,
} from '../../utils/selectors';
import { formatDate } from '../../utils/helpers';
import { Card, StatusPill } from '../../components/ui/Cards';
import { Button } from '../../components/ui/FormInputs';
import { CountUp, StaggerGrid, StaggerItem, ErrorRetry } from '../../components/ui/MotionPrimitives';
import { DonutChartWidget, HorizontalBarChartWidget } from '../../components/charts/SkillifyCharts';

const AdminDashboard = () => {
  const { user } = useAuth();
  const { state, sendCertReminder } = useData();
  const { range, setRange, rangeLabel, options } = useDateRange();
  const navigate = useNavigate();

  const [categoryTab, setCategoryTab] = useState('skills');
  const [sendingCertId, setSendingCertId] = useState(null);

  const stats = useMemo(() => orgStats(state, range), [state, range]);
  const activeEmployees = useMemo(() => activeUsers(state), [state]);
  const deptData = useMemo(() => departmentDistribution(state), [state]);
  const completion = useMemo(() => certCompletionRate(state), [state]);
  const topSkillCats = useMemo(() => topSkillCategories(state).slice(0, 5), [state]);
  const expiryRows = useMemo(() => expiringCerts(state, 90).slice(0, 5), [state]);

  const categoryRows = useMemo(() => {
    const activeIds = new Set(activeEmployees.map((u) => u.id));
    if (categoryTab === 'skills') {
      const counts = new Map();
      (state?.skills || []).forEach((s) => {
        if (activeIds.has(s.userId)) {
          counts.set(s.categoryId, (counts.get(s.categoryId) || 0) + 1);
        }
      });
      return (state?.skillCategories || []).map((c) => ({
        id: c.id,
        name: c.name,
        count: counts.get(c.id) || 0,
      }));
    }
    const counts = new Map();
    (state?.certifications || []).forEach((c) => {
      if (activeIds.has(c.userId)) {
        counts.set(c.categoryId, (counts.get(c.categoryId) || 0) + 1);
      }
    });
    return (state?.certCategories || []).map((c) => ({
      id: c.id,
      name: c.name,
      count: counts.get(c.id) || 0,
    }));
  }, [categoryTab, state, activeEmployees]);

  if (!state || !Array.isArray(state.users)) {
    return <ErrorRetry message="Unable to load organization dashboard." onRetry={() => window.location.reload()} />;
  }

  const handleSendReminder = async (cert) => {
    setSendingCertId(cert.id);
    try {
      await sendCertReminder(cert.id, user?.name || 'HR / Admin');
      toast.success(`Reminder sent to ${cert.user.name}`);
    } catch {
      toast.error('Failed to send reminder');
    } finally {
      setSendingCertId(null);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Admin / HR Dashboard</h1>
          <p className="text-muted mt-1">
            Manage employee records, skills and certifications, and monitor organization-wide data.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label htmlFor="admin-date-range" className="text-xs font-semibold text-muted">
            Activity Range:
          </label>
          <select
            id="admin-date-range"
            value={range}
            onChange={(e) => setRange(e.target.value)}
            className="bg-white border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 font-medium text-ink"
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Stat Cards */}
      <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StaggerItem>
          <Link
            to="/employees"
            className="block bg-white border border-border rounded-xl p-5 shadow-sm hover:shadow-md hover:border-primary-300 transition-all h-full"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted uppercase tracking-wider">
                Total Employees
              </span>
              <div className="p-2 rounded-lg bg-primary-50 text-primary-700">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <span className="text-2xl font-bold text-ink">
                <CountUp value={stats.totalEmployees} />
              </span>
              <span className="text-xs font-semibold text-emerald-600">
                +{stats.newEmployeesThisMonth} this month
              </span>
            </div>
            <p className="mt-1 text-[11px] text-muted">
              +{stats.newEmployeesInRange} in {rangeLabel} • Active as of today
            </p>
          </Link>
        </StaggerItem>

        <StaggerItem>
          <Link
            to="/categories"
            className="block bg-white border border-border rounded-xl p-5 shadow-sm hover:shadow-md hover:border-primary-300 transition-all h-full"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted uppercase tracking-wider">
                Skill Categories
              </span>
              <div className="p-2 rounded-lg bg-primary-50 text-primary-700">
                <Target className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <span className="text-2xl font-bold text-ink">
                <CountUp value={stats.skillCategoriesCount} />
              </span>
              <span className="text-xs font-semibold text-emerald-600">
                +{stats.newSkillCatsInRange} ({rangeLabel})
              </span>
            </div>
            <p className="mt-1 text-[11px] text-muted">As of today • Manage taxonomy</p>
          </Link>
        </StaggerItem>

        <StaggerItem>
          <Link
            to="/cert-catalogue"
            className="block bg-white border border-border rounded-xl p-5 shadow-sm hover:shadow-md hover:border-primary-300 transition-all h-full"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted uppercase tracking-wider">
                Certification Categories
              </span>
              <div className="p-2 rounded-lg bg-primary-50 text-primary-700">
                <Award className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <span className="text-2xl font-bold text-ink">
                <CountUp value={stats.certCategoriesCount} />
              </span>
              <span className="text-xs font-semibold text-emerald-600">
                +{stats.newCertCatsInRange} ({rangeLabel})
              </span>
            </div>
            <p className="mt-1 text-[11px] text-muted">
              +{stats.certsIssuedInRange} certs issued ({rangeLabel})
            </p>
          </Link>
        </StaggerItem>

        <StaggerItem>
          <Link
            to="/reports?type=certifications&status=Expiring%20Soon"
            className="block bg-white border border-border rounded-xl p-5 shadow-sm hover:shadow-md hover:border-primary-300 transition-all h-full"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted uppercase tracking-wider">
                Certifications Expiring
              </span>
              <div className="p-2 rounded-lg bg-amber-50 text-amber-700">
                <FileBarChart className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <span className="text-2xl font-bold text-ink">
                <CountUp value={stats.expiringSoonCount} />
              </span>
              <span className="text-xs font-semibold text-primary-700 hover:underline">
                View Details →
              </span>
            </div>
            <p className="mt-1 text-[11px] text-muted">Within 90 days • as of today</p>
          </Link>
        </StaggerItem>
      </StaggerGrid>

      {/* Middle Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card
          title="Employee Management"
          action={
            <Link to="/employees" className="text-xs font-bold text-primary-600 hover:underline">
              View All
            </Link>
          }
        >
          <div className="space-y-3">
            {activeEmployees.slice(0, 5).map((emp) => (
              <div
                key={emp.id}
                className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img src={emp.avatar} alt="" className="w-8 h-8 rounded-full object-cover shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-ink truncate">{emp.name}</p>
                    <p className="text-[11px] text-muted truncate">
                      {emp.role} • {emp.department}
                    </p>
                  </div>
                </div>
                <StatusPill status={emp.status || 'Active'} variant="success" />
              </div>
            ))}
          </div>
        </Card>

        <Card
          title="Skills & Certification Categories"
          action={
            <Link to="/categories" className="text-xs font-bold text-primary-600 hover:underline">
              View All
            </Link>
          }
        >
          <div>
            <div className="flex gap-5 border-b border-border mb-4 text-sm font-bold">
              {[
                { id: 'skills', label: 'Skills' },
                { id: 'certs', label: 'Certifications' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setCategoryTab(t.id)}
                  className={`pb-2 relative transition-colors ${
                    categoryTab === t.id ? 'text-primary-600' : 'text-muted hover:text-ink'
                  }`}
                >
                  {t.label}
                  {categoryTab === t.id && (
                    <motion.div
                      layoutId="admin-cat-underline"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-600 rounded-full"
                    />
                  )}
                </button>
              ))}
            </div>
            <div className="space-y-2.5">
              {categoryRows.slice(0, 5).map((cat) => (
                <div key={cat.id} className="flex justify-between items-center py-1.5">
                  <span className="text-sm text-ink font-medium truncate">{cat.name}</span>
                  <span className="text-xs font-bold text-primary-700 bg-primary-50 px-2.5 py-0.5 rounded-full">
                    {cat.count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card
          title="Certification Expiry Monitoring"
          action={
            <Link
              to="/reports?type=certifications&status=Expiring%20Soon"
              className="text-xs font-bold text-primary-600 hover:underline"
            >
              View All
            </Link>
          }
        >
          <div className="space-y-3">
            {expiryRows.length === 0 ? (
              <p className="text-xs text-muted py-6 text-center">
                No certifications expiring in the next 90 days.
              </p>
            ) : (
              expiryRows.map((cert) => (
                <div
                  key={cert.id}
                  className="flex justify-between items-center gap-3 py-2 border-b border-gray-100 last:border-0"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-ink truncate">{cert.user.name}</p>
                    <p className="text-[11px] text-muted truncate">
                      {cert.name} • Expires {formatDate(cert.expiryDate)}
                    </p>
                    {cert.lastReminderAt && (
                      <p className="text-[10px] text-emerald-700 font-medium inline-flex items-center gap-1 mt-0.5">
                        <Check className="w-3 h-3" /> Reminded {formatDate(cert.lastReminderAt)}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <StatusPill status={cert.label} variant={cert.variant} />
                    <Button
                      size="sm"
                      variant="secondary"
                      loading={sendingCertId === cert.id}
                      onClick={() => handleSendReminder(cert)}
                      className="text-[11px] px-2.5 py-1 gap-1"
                    >
                      <BellRing className="w-3 h-3" /> Send reminder
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Organization Analytics */}
      <Card
        title="Organization Analytics"
        action={<span className="text-[11px] text-muted font-medium">As of today (active employees)</span>}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex flex-col items-center">
            <p className="text-sm font-bold text-ink mb-2">Employee Distribution by Dept</p>
            <DonutChartWidget
              data={deptData}
              centerValue={stats.totalEmployees}
              centerLabel="Active"
              unit=" employees"
              onSliceClick={(name) => navigate(`/employees?department=${encodeURIComponent(name)}`)}
            />
          </div>

          <div className="flex flex-col items-center md:border-x border-border md:px-6">
            <p className="text-sm font-bold text-ink mb-2">Certification Completion Rate</p>
            <DonutChartWidget
              data={completion.chartData}
              centerValue={`${completion.rate}%`}
              centerLabel="Certified"
              unit=" users"
              footerText={`${completion.certifiedCount} of ${completion.totalActive} active employees hold ≥1 Active cert`}
            />
          </div>

          <div className="flex flex-col">
            <p className="text-sm font-bold text-ink mb-2">Top Skill Categories (Across Org)</p>
            <HorizontalBarChartWidget data={topSkillCats} height={220} />
          </div>
        </div>
      </Card>
    </div>
  );
};

export default AdminDashboard;
