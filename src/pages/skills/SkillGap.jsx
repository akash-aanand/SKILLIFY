import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, AlertTriangle, XCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { skillGapForUser } from '../../utils/selectors';
import { Card, StatusPill } from '../../components/ui/Cards';
import { Select } from '../../components/ui/FormInputs';

const SkillGap = () => {
  const { user } = useAuth();
  const { state } = useData();
  const roleKeys = useMemo(() => Object.keys(state.roleRequirements || {}), [state.roleRequirements]);

  const defaultRole = roleKeys.includes(user.designation) ? user.designation : roleKeys[0] || '';
  const [selectedRole, setSelectedRole] = useState(defaultRole);

  const activeRole = roleKeys.includes(selectedRole) ? selectedRole : roleKeys[0] || '';

  const gapReport = useMemo(
    () => skillGapForUser(state, user.id, activeRole),
    [state, user.id, activeRole]
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Skill Gap Analysis</h1>
          <p className="text-muted mt-1">
            Compare your current proficiency against HR-configured role requirements.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-muted shrink-0">Target Role:</span>
          <div className="w-64">
            <Select
              aria-label="Target role for skill gap analysis"
              value={activeRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              options={roleKeys}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-primary-900 text-white border-none flex flex-col justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-primary-200 tracking-wider">
              Overall Match Score
            </span>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-5xl font-extrabold">{gapReport.matchScore}%</span>
              <span className="text-xs text-primary-200">Fit for role</span>
            </div>
          </div>
          <p className="text-xs text-primary-200 mt-6">
            Meets {gapReport.metCount} of {gapReport.items.length} core requirements for {activeRole}.
          </p>
        </Card>

        <Card title="Gaps Breakdown" className="md:col-span-2">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto mb-1" />
              <p className="text-xl font-bold text-emerald-900">{gapReport.metCount}</p>
              <p className="text-xs text-emerald-700 font-semibold uppercase mt-1">Met</p>
            </div>
            <div className="p-4 bg-amber-50 rounded-xl border border-amber-100">
              <AlertTriangle className="w-6 h-6 text-amber-600 mx-auto mb-1" />
              <p className="text-xl font-bold text-amber-900">{gapReport.insufficientCount}</p>
              <p className="text-xs text-amber-700 font-semibold uppercase mt-1">Insufficient</p>
            </div>
            <div className="p-4 bg-rose-50 rounded-xl border border-rose-100">
              <XCircle className="w-6 h-6 text-rose-600 mx-auto mb-1" />
              <p className="text-xl font-bold text-rose-900">{gapReport.missingCount}</p>
              <p className="text-xs text-rose-700 font-semibold uppercase mt-1">Missing</p>
            </div>
          </div>
        </Card>
      </div>

      <Card title="Required vs Current Proficiency">
        {gapReport.items.length === 0 ? (
          <div className="py-10 text-center text-sm text-muted">
            No requirements configured for this role yet.
          </div>
        ) : (
          <div className="overflow-x-auto -mx-6">
            <table className="w-full text-left">
              <thead className="bg-page text-muted uppercase text-[10px] font-bold tracking-widest border-y border-border">
                <tr>
                  <th className="px-6 py-4">Required Skill</th>
                  <th className="px-6 py-4">Required Level</th>
                  <th className="px-6 py-4">Your Current Level</th>
                  <th className="px-6 py-4">Gap Status</th>
                  <th className="px-6 py-4 text-right">Action Plan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {gapReport.items.map((item) => (
                  <tr key={item.skillName} className="hover:bg-page transition-colors">
                    <td className="px-6 py-4 font-bold text-ink text-sm">{item.skillName}</td>
                    <td className="px-6 py-4 text-sm font-semibold text-muted">
                      {item.requiredLabel} ({item.requiredLevel}%)
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-primary-600">
                      {item.currentLevel > 0
                        ? `${item.currentLabel} (${item.currentLevel}%)`
                        : 'None (0%)'}
                    </td>
                    <td className="px-6 py-4">
                      <StatusPill
                        status={item.status}
                        variant={
                          item.status === 'Met'
                            ? 'success'
                            : item.status === 'Insufficient'
                            ? 'warning'
                            : 'danger'
                        }
                      />
                    </td>
                    <td className="px-6 py-4 text-right">
                      {item.status !== 'Met' ? (
                        <Link
                          to={`/training?skill=${encodeURIComponent(item.skillName)}`}
                          className="text-xs font-bold text-primary-600 hover:underline inline-flex items-center gap-1 justify-end"
                        >
                          Find Training <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      ) : (
                        <span className="text-xs text-muted font-medium">On Track</span>
                      )}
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

export default SkillGap;
