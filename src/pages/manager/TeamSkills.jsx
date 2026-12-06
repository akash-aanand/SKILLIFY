import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Grid3x3,
  Search,
  Compass,
  Award,
  AlertTriangle,
  Plus,
  Trash2,
  BookOpen,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import {
  teamMemberSummaries,
  teamSkillAverages,
  teamSkillGaps,
  toLevelLabel,
  toNumericLevel,
} from '../../utils/selectors';
import { Card, StatusPill, ProgressBar } from '../../components/ui/Cards';
import { Input, Select, Button } from '../../components/ui/FormInputs';
import { Modal } from '../../components/ui/Modal';
import { RecommendCourseModal } from '../../components/RecommendCourseModal';

const HEATMAP_STYLES = {
  0: 'bg-gray-100 text-gray-400 border-gray-200',
  25: 'bg-primary-100 text-primary-900 border-primary-200',
  50: 'bg-primary-200 text-primary-900 border-primary-500/30',
  75: 'bg-primary-500 text-white border-primary-600',
  100: 'bg-primary-900 text-white border-primary-900',
};

const TeamSkills = () => {
  const { user } = useAuth();
  const { state } = useData();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = searchParams.get('tab') || (searchParams.get('skill') ? 'expert' : 'heatmap');
  const [activeTab, setActiveTab] = useState(initialTab);
  const [expertQuery, setExpertQuery] = useState(searchParams.get('skill') || '');
  const [cellDetail, setCellDetail] = useState(null);
  const [recommendTarget, setRecommendTarget] = useState(null);

  // Project readiness state
  const roleKeys = useMemo(() => Object.keys(state.roleRequirements || {}), [state.roleRequirements]);
  const [projectMode, setProjectMode] = useState('template');
  const [selectedTemplate, setSelectedTemplate] = useState(roleKeys[0] || '');
  const [customReqs, setCustomReqs] = useState([
    { skillName: 'React', requiredLevel: 75 },
    { skillName: 'Azure', requiredLevel: 75 },
    { skillName: 'Docker', requiredLevel: 50 },
  ]);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillLevel, setNewSkillLevel] = useState(75);

  useEffect(() => {
    const skillParam = searchParams.get('skill');
    const tabParam = searchParams.get('tab');
    if (skillParam) {
      setExpertQuery(skillParam);
      setActiveTab('expert');
    } else if (tabParam && ['heatmap', 'expert', 'readiness'].includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  const members = useMemo(() => teamMemberSummaries(state, user.id), [state, user.id]);
  const skillAverages = useMemo(() => teamSkillAverages(state, user.id), [state, user.id]);
  const gaps = useMemo(() => teamSkillGaps(state, user.id), [state, user.id]);

  const allTeamSkillNames = useMemo(() => {
    const set = new Set(skillAverages.map((s) => s.name));
    gaps.forEach((g) => set.add(g.skillName));
    return Array.from(set);
  }, [skillAverages, gaps]);

  // Expert finder matches
  const expertResults = useMemo(() => {
    const query = expertQuery.trim().toLowerCase();
    const targetSkill = query || allTeamSkillNames[0]?.toLowerCase() || '';
    if (!targetSkill) return [];

    return members
      .map((member) => {
        const matched = member.skills.filter((s) => s.name.toLowerCase().includes(targetSkill));
        if (matched.length === 0) return null;
        const best = matched.sort((a, b) => toNumericLevel(b.level) - toNumericLevel(a.level))[0];
        return {
          member,
          skill: best,
          numericLevel: toNumericLevel(best.level),
        };
      })
      .filter(Boolean)
      .sort(
        (a, b) =>
          b.numericLevel - a.numericLevel ||
          (b.skill.yearsExp || 0) - (a.skill.yearsExp || 0) ||
          b.member.activeCertCount - a.member.activeCertCount
      );
  }, [members, expertQuery, allTeamSkillNames]);

  // Project readiness calculation
  const projectRequirements = useMemo(() => {
    if (projectMode === 'template') {
      return state.roleRequirements?.[selectedTemplate] || [];
    }
    return customReqs;
  }, [projectMode, selectedTemplate, state.roleRequirements, customReqs]);

  const readinessResults = useMemo(() => {
    if (projectRequirements.length === 0) return { overallFit: 0, rankedMembers: [], skillCoverage: [] };

    const rankedMembers = members
      .map((member) => {
        const perSkill = projectRequirements.map((req) => {
          const reqLevel = toNumericLevel(req.requiredLevel);
          const found = member.skills.find(
            (s) => s.name.toLowerCase() === req.skillName.toLowerCase()
          );
          const current = found ? toNumericLevel(found.level) : 0;
          const pct = reqLevel > 0 ? Math.min(100, Math.round((current / reqLevel) * 100)) : 100;
          return { ...req, requiredLevel: reqLevel, current, pct, met: current >= reqLevel };
        });
        const fitPct = Math.round(
          perSkill.reduce((sum, s) => sum + s.pct, 0) / perSkill.length
        );
        return {
          member,
          fitPct,
          metCount: perSkill.filter((s) => s.met).length,
          perSkill,
        };
      })
      .sort((a, b) => b.fitPct - a.fitPct);

    const skillCoverage = projectRequirements.map((req) => {
      const reqLevel = toNumericLevel(req.requiredLevel);
      const readyCount = members.filter((m) => {
        const found = m.skills.find((s) => s.name.toLowerCase() === req.skillName.toLowerCase());
        return found && toNumericLevel(found.level) >= reqLevel;
      }).length;
      return {
        skillName: req.skillName,
        requiredLabel: toLevelLabel(reqLevel),
        readyCount,
        coveragePct: members.length ? Math.round((readyCount / members.length) * 100) : 0,
      };
    });

    const overallFit = skillCoverage.length
      ? Math.round(skillCoverage.reduce((sum, c) => sum + c.coveragePct, 0) / skillCoverage.length)
      : 0;

    return { overallFit, rankedMembers, skillCoverage };
  }, [members, projectRequirements]);

  const matchingCourseForSkill = (skillName) =>
    (state.courses || []).find(
      (c) => c.skillName.toLowerCase() === String(skillName || '').toLowerCase()
    ) || state.courses?.[0];

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    const next = new URLSearchParams(searchParams);
    next.set('tab', tab);
    if (tab !== 'expert') next.delete('skill');
    setSearchParams(next, { replace: true });
  };

  const addCustomReq = (e) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;
    if (customReqs.some((r) => r.skillName.toLowerCase() === newSkillName.trim().toLowerCase())) return;
    setCustomReqs((prev) => [...prev, { skillName: newSkillName.trim(), requiredLevel: Number(newSkillLevel) }]);
    setNewSkillName('');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Team Skills Intelligence</h1>
          <p className="text-muted mt-1">
            Inspect capability heatmaps, locate subject-matter experts, and evaluate project readiness.
          </p>
        </div>

        <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-border self-start">
          {[
            { id: 'heatmap', label: 'Heatmap', icon: Grid3x3 },
            { id: 'expert', label: 'Expert Finder', icon: Search },
            { id: 'readiness', label: 'Project Readiness', icon: Compass },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabChange(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  activeTab === tab.id
                    ? 'bg-primary-600 text-white shadow-sm'
                    : 'text-muted hover:text-ink hover:bg-page'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Top Ranked Gaps Strip */}
      {gaps.length > 0 && (
        <Card title="Ranked Team Skill Gaps (Based on Role Requirements)">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {gaps.slice(0, 4).map((gap) => (
              <div
                key={gap.skillName}
                className="p-4 rounded-xl border border-border bg-page/60 flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                    #{gap.rank} Gap
                  </span>
                  <span className="text-xs font-semibold text-rose-600">-{gap.gap}% avg</span>
                </div>
                <p className="text-sm font-bold text-ink">{gap.skillName}</p>
                <p className="text-xs text-muted">
                  Current {gap.currentAvg}% vs Target {gap.requiredAvg}% ({gap.affectedMembers} members)
                </p>
                <Link
                  to={`/training?skill=${encodeURIComponent(gap.skillName)}`}
                  className="text-xs font-semibold text-primary-700 hover:underline mt-1"
                >
                  Find matching courses →
                </Link>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* TAB 1: HEATMAP */}
      {activeTab === 'heatmap' && (
        <Card
          title="Team Skill Matrix Heatmap"
          action={
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted">
              <span className="px-2 py-0.5 rounded border bg-gray-100 text-gray-500">None</span>
              <span className="px-2 py-0.5 rounded border bg-primary-100 text-primary-900">Beginner</span>
              <span className="px-2 py-0.5 rounded border bg-primary-200 text-primary-900">Intermediate</span>
              <span className="px-2 py-0.5 rounded border bg-primary-500 text-white">Advanced</span>
              <span className="px-2 py-0.5 rounded border bg-primary-900 text-white">Expert</span>
            </div>
          }
        >
          <div className="overflow-x-auto -mx-6 px-6">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border text-[11px] font-bold uppercase tracking-wider text-muted">
                  <th className="py-3 pr-4 sticky left-0 bg-white z-10 min-w-[180px]">Team Member</th>
                  {allTeamSkillNames.map((skillName) => (
                    <th key={skillName} className="px-2 py-3 text-center min-w-[96px]">
                      {skillName}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-xs">
                {members.map((member) => (
                  <tr key={member.id} className="hover:bg-page/40">
                    <td className="py-3 pr-4 sticky left-0 bg-white z-10">
                      <div className="flex items-center gap-2.5">
                        <img src={member.avatar} alt="" className="w-7 h-7 rounded-full" />
                        <div className="min-w-0">
                          <p className="font-semibold text-ink truncate">{member.name}</p>
                          <p className="text-[10px] text-muted truncate">{member.designation}</p>
                        </div>
                      </div>
                    </td>
                    {allTeamSkillNames.map((skillName) => {
                      const found = member.skills.find(
                        (s) => s.name.toLowerCase() === skillName.toLowerCase()
                      );
                      const level = found ? toNumericLevel(found.level) : 0;
                      const style = HEATMAP_STYLES[level] || HEATMAP_STYLES[0];
                      return (
                        <td key={skillName} className="px-1.5 py-2 text-center">
                          <button
                            type="button"
                            onClick={() =>
                              setCellDetail({ member, skillName, skill: found || null, level })
                            }
                            className={`w-full py-2 px-2 rounded-lg border text-[11px] font-semibold transition-transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-primary-500 ${style}`}
                          >
                            {level > 0 ? `${level}%` : '—'}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* TAB 2: EXPERT FINDER */}
      {activeTab === 'expert' && (
        <Card title="Expert Finder">
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={expertQuery}
                onChange={(e) => setExpertQuery(e.target.value)}
                placeholder="Search a skill (e.g. Azure, React, Python, SQL)..."
                className="w-full pl-10 pr-4 py-2 border border-border rounded-lg text-sm focus:ring-1 focus:ring-primary-500 outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {allTeamSkillNames.slice(0, 6).map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setExpertQuery(name)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    expertQuery.toLowerCase() === name.toLowerCase()
                      ? 'bg-primary-600 text-white border-primary-600'
                      : 'bg-page text-ink border-border hover:border-primary-400'
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          {expertResults.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted">
              No team members found with skill matching "{expertQuery}".
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {expertResults.map(({ member, skill, numericLevel }, idx) => (
                <div
                  key={`${member.id}_${skill.id}`}
                  className="p-4 rounded-xl border border-border bg-page/40 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-primary-100 text-primary-900 text-xs font-bold flex items-center justify-center shrink-0">
                      #{idx + 1}
                    </span>
                    <img src={member.avatar} alt="" className="w-10 h-10 rounded-full shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-ink truncate">{member.name}</p>
                      <p className="text-xs text-muted truncate">{member.designation}</p>
                      <p className="text-[11px] text-primary-700 font-semibold mt-0.5">
                        {skill.name} • {toLevelLabel(numericLevel)} ({numericLevel}%) • {skill.yearsExp} yrs exp
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <StatusPill
                      status={toLevelLabel(numericLevel)}
                      variant={numericLevel >= 75 ? 'success' : numericLevel >= 50 ? 'info' : 'warning'}
                    />
                    <p className="text-[11px] text-muted mt-1 flex items-center justify-end gap-1">
                      <Award className="w-3 h-3" /> {member.activeCertCount} active certs
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* TAB 3: PROJECT READINESS */}
      {activeTab === 'readiness' && (
        <div className="space-y-6">
          <Card title="Configure Project Skill Profile">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <button
                type="button"
                onClick={() => setProjectMode('template')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                  projectMode === 'template'
                    ? 'bg-primary-600 text-white border-primary-600'
                    : 'bg-white text-muted border-border'
                }`}
              >
                Use Role Requirement Template
              </button>
              <button
                type="button"
                onClick={() => setProjectMode('custom')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                  projectMode === 'custom'
                    ? 'bg-primary-600 text-white border-primary-600'
                    : 'bg-white text-muted border-border'
                }`}
              >
                Define Custom Project
              </button>
            </div>

            {projectMode === 'template' ? (
              <div className="max-w-md">
                <Select
                  label="Target Project / Role Template (from Role-Skill Mapping)"
                  value={selectedTemplate}
                  onChange={(e) => setSelectedTemplate(e.target.value)}
                  options={roleKeys}
                />
              </div>
            ) : (
              <div className="space-y-4">
                <form onSubmit={addCustomReq} className="flex flex-col sm:flex-row gap-3 items-end">
                  <Input
                    label="Required Skill"
                    placeholder="e.g. Kubernetes"
                    value={newSkillName}
                    onChange={(e) => setNewSkillName(e.target.value)}
                  />
                  <Select
                    label="Minimum Level"
                    value={newSkillLevel}
                    onChange={(e) => setNewSkillLevel(Number(e.target.value))}
                    options={[
                      { value: 25, label: 'Beginner (25%)' },
                      { value: 50, label: 'Intermediate (50%)' },
                      { value: 75, label: 'Advanced (75%)' },
                      { value: 100, label: 'Expert (100%)' },
                    ]}
                  />
                  <Button type="submit" className="gap-1.5 shrink-0">
                    <Plus className="w-4 h-4" /> Add Skill
                  </Button>
                </form>

                <div className="flex flex-wrap gap-2">
                  {customReqs.map((req) => (
                    <span
                      key={req.skillName}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary-50 border border-primary-100 text-xs font-semibold text-primary-900"
                    >
                      {req.skillName} ({toLevelLabel(req.requiredLevel)})
                      <button
                        type="button"
                        aria-label={`Remove ${req.skillName}`}
                        onClick={() =>
                          setCustomReqs((prev) => prev.filter((r) => r.skillName !== req.skillName))
                        }
                        className="text-muted hover:text-status-danger"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card title="Team Coverage Summary">
              <div className="mb-4 p-4 rounded-xl bg-primary-900 text-white">
                <p className="text-[11px] uppercase tracking-wider text-primary-200 font-bold">
                  Overall Team Readiness
                </p>
                <p className="text-3xl font-bold mt-1">{readinessResults.overallFit}%</p>
              </div>
              <div className="space-y-3">
                {readinessResults.skillCoverage.map((cov) => (
                  <div key={cov.skillName}>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-ink">
                        {cov.skillName} ({cov.requiredLabel})
                      </span>
                      <span className="text-muted">
                        {cov.readyCount}/{members.length} ready ({cov.coveragePct}%)
                      </span>
                    </div>
                    <ProgressBar progress={cov.coveragePct} />
                  </div>
                ))}
              </div>
            </Card>

            <Card title="Best-Matching Team Members" className="lg:col-span-2">
              <div className="space-y-3">
                {readinessResults.rankedMembers.map(({ member, fitPct, metCount, perSkill }) => (
                  <div
                    key={member.id}
                    className="p-4 rounded-xl border border-border bg-page/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <img src={member.avatar} alt="" className="w-10 h-10 rounded-full" />
                      <div>
                        <p className="text-sm font-bold text-ink">{member.name}</p>
                        <p className="text-xs text-muted">
                          {member.designation} • {metCount}/{projectRequirements.length} requirements met
                        </p>
                        <div className="flex flex-wrap gap-1.5 mt-1.5">
                          {perSkill.map((sk) => (
                            <span
                              key={sk.skillName}
                              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                                sk.met
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-amber-50 text-amber-800'
                              }`}
                            >
                              {sk.skillName}: {sk.current > 0 ? `${sk.current}%` : 'Missing'}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="sm:w-36 shrink-0">
                      <div className="flex justify-between text-xs font-bold mb-1">
                        <span className="text-muted">Fit Score</span>
                        <span className="text-primary-700">{fitPct}%</span>
                      </div>
                      <ProgressBar
                        progress={fitPct}
                        color={fitPct >= 75 ? 'bg-primary-700' : fitPct >= 50 ? 'bg-primary-500' : 'bg-amber-500'}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* Heatmap Cell Detail Modal */}
      <Modal
        isOpen={Boolean(cellDetail)}
        onClose={() => setCellDetail(null)}
        title={cellDetail ? `${cellDetail.member.name} — ${cellDetail.skillName}` : ''}
        maxWidth="max-w-md"
      >
        {cellDetail && (
          <div className="space-y-4">
            {cellDetail.skill ? (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted">Proficiency</span>
                  <StatusPill
                    status={`${toLevelLabel(cellDetail.level)} (${cellDetail.level}%)`}
                    variant={cellDetail.level >= 75 ? 'success' : cellDetail.level >= 50 ? 'info' : 'warning'}
                  />
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted">Experience</span>
                  <span className="font-semibold text-ink">{cellDetail.skill.yearsExp} years</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted">Last Used</span>
                  <span className="font-semibold text-ink">{cellDetail.skill.lastUsed || 'Recent'}</span>
                </div>
                {cellDetail.skill.notes && (
                  <div className="p-3 rounded-lg bg-page border border-border text-xs text-muted">
                    {cellDetail.skill.notes}
                  </div>
                )}
              </>
            ) : (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-amber-900">Skill Not Recorded</p>
                  <p className="text-xs text-amber-800 mt-1">
                    {cellDetail.member.name} has not recorded {cellDetail.skillName} yet.
                  </p>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-3 border-t border-border">
              <Button variant="secondary" onClick={() => setCellDetail(null)}>
                Close
              </Button>
              {cellDetail.level < 75 && (
                <Button
                  className="gap-1.5"
                  onClick={() => {
                    const course = matchingCourseForSkill(cellDetail.skillName);
                    if (course) {
                      setRecommendTarget({ course, userIds: [cellDetail.member.id] });
                      setCellDetail(null);
                    }
                  }}
                >
                  <BookOpen className="w-4 h-4" /> Recommend Training
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>

      <RecommendCourseModal
        isOpen={Boolean(recommendTarget)}
        onClose={() => setRecommendTarget(null)}
        course={recommendTarget?.course}
        preselectedUserIds={recommendTarget?.userIds || []}
      />
    </div>
  );
};

export default TeamSkills;
