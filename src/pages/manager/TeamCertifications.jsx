import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, BellRing, ArrowUpDown, Award, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { teamMembers, certStatusMeta, certStatusCounts } from '../../utils/selectors';
import { formatDate } from '../../utils/helpers';
import { Card, StatCard, StatusPill } from '../../components/ui/Cards';
import { Select, Button } from '../../components/ui/FormInputs';

const TeamCertifications = () => {
  const { user } = useAuth();
  const { state, sendCertReminder } = useData();
  const [searchParams, setSearchParams] = useSearchParams();

  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortAsc, setSortAsc] = useState(true);
  const [sendingId, setSendingId] = useState(null);

  useEffect(() => {
    const param = searchParams.get('status');
    if (param && ['All', 'Active', 'Expiring Soon', 'Expired'].includes(param)) {
      setStatusFilter(param);
    }
  }, [searchParams]);

  const members = useMemo(() => teamMembers(state, user.id), [state, user.id]);
  const memberMap = useMemo(() => new Map(members.map((m) => [m.id, m])), [members]);
  const memberIds = useMemo(() => new Set(members.map((m) => m.id)), [members]);

  const counts = useMemo(() => certStatusCounts(state, memberIds), [state, memberIds]);

  const teamCertRows = useMemo(() => {
    return (state.certifications || [])
      .filter((c) => memberMap.has(c.userId))
      .map((c) => ({
        ...c,
        member: memberMap.get(c.userId),
        meta: certStatusMeta(c),
      }))
      .filter((row) => {
        const matchesStatus = statusFilter === 'All' || row.meta.status === statusFilter;
        const q = searchQuery.trim().toLowerCase();
        const matchesQuery =
          !q ||
          row.name.toLowerCase().includes(q) ||
          row.issuer.toLowerCase().includes(q) ||
          row.member.name.toLowerCase().includes(q);
        return matchesStatus && matchesQuery;
      })
      .sort((a, b) => {
        const diff = new Date(a.expiryDate) - new Date(b.expiryDate);
        return sortAsc ? diff : -diff;
      });
  }, [state.certifications, memberMap, statusFilter, searchQuery, sortAsc]);

  const handleFilterChange = (val) => {
    setStatusFilter(val);
    const next = new URLSearchParams(searchParams);
    if (val === 'All') next.delete('status');
    else next.set('status', val);
    setSearchParams(next, { replace: true });
  };

  const handleRemind = async (cert) => {
    setSendingId(cert.id);
    try {
      await sendCertReminder(cert.id, user.name);
      toast.success(`Renewal reminder sent to ${cert.member.name}`);
    } catch {
      toast.error('Failed to send reminder');
    } finally {
      setSendingId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-ink">Team Certifications</h1>
        <p className="text-muted mt-1">
          Track active, expiring, and expired credentials across your direct reports.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Certifications" value={counts.total} icon={Award} subtext="As of today" />
        <StatCard title="Active" value={counts.active} icon={Award} subtext="Valid > 90 days" />
        <StatCard title="Expiring Soon" value={counts.expiringSoon} icon={Award} subtext="Within 90 days" />
        <StatCard title="Expired" value={counts.expired} icon={Award} subtext="Renewal overdue" />
      </div>

      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search employee, certification, issuer..."
                className="w-full pl-10 pr-4 py-2 border border-border rounded-lg text-sm focus:ring-1 focus:ring-primary-500 outline-none"
              />
            </div>
            <div className="w-44">
              <Select
                aria-label="Filter by certification status"
                value={statusFilter}
                onChange={(e) => handleFilterChange(e.target.value)}
                options={['All', 'Active', 'Expiring Soon', 'Expired']}
              />
            </div>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setSortAsc((prev) => !prev)}
            className="gap-1.5 self-start sm:self-auto"
          >
            <ArrowUpDown className="w-4 h-4" />
            Expiry: {sortAsc ? 'Soonest First' : 'Latest First'}
          </Button>
        </div>

        {teamCertRows.length === 0 ? (
          <div className="py-12 text-center text-sm text-muted">
            No team certifications match the selected filter.
          </div>
        ) : (
          <div className="overflow-x-auto -mx-6">
            <table className="w-full text-left">
              <thead className="bg-page text-muted uppercase text-[10px] font-bold tracking-widest border-y border-border">
                <tr>
                  <th className="px-6 py-3.5">Team Member</th>
                  <th className="px-6 py-3.5">Certification</th>
                  <th className="px-6 py-3.5">Issuer</th>
                  <th className="px-6 py-3.5">Expiry Date</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {teamCertRows.map((row) => (
                  <tr key={row.id} className="hover:bg-page/60 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2.5">
                        <img src={row.member.avatar} alt="" className="w-8 h-8 rounded-full" />
                        <div>
                          <p className="font-semibold text-ink">{row.member.name}</p>
                          <p className="text-[11px] text-muted">{row.member.designation}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-semibold text-ink">{row.name}</p>
                      <p className="text-[11px] text-muted">{row.credentialId}</p>
                    </td>
                    <td className="px-6 py-4 text-muted">{row.issuer}</td>
                    <td className="px-6 py-4 text-muted">{formatDate(row.expiryDate)}</td>
                    <td className="px-6 py-4">
                      <StatusPill status={row.meta.label} variant={row.meta.variant} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex flex-col items-end gap-1">
                        <Button
                          size="sm"
                          variant={row.meta.status === 'Active' ? 'secondary' : 'primary'}
                          loading={sendingId === row.id}
                          onClick={() => handleRemind(row)}
                          className="gap-1.5"
                        >
                          <BellRing className="w-3.5 h-3.5" /> Remind
                        </Button>
                        {row.lastReminderAt && (
                          <span className="inline-flex items-center gap-1 text-[10px] text-emerald-700 font-medium">
                            <Check className="w-3 h-3" /> Reminded {formatDate(row.lastReminderAt)}
                          </span>
                        )}
                      </div>
                    </td>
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

export default TeamCertifications;
