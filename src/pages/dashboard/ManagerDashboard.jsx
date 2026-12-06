import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Users, Award, Target, BookOpen, Check, ChevronRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useDateRange } from '../../context/DateRangeContext';
import {
  teamStats,
  teamSkillAverages,
  teamSkillGaps,
  teamMemberSummaries,
  memberStatusVariant,
  CHART_PALETTE,
} from '../../utils/selectors';
import { Card, StatusPill, ProgressBar } from '../../components/ui/Cards';
import { Button } from '../../components/ui/FormInputs';
import { CountUp, StaggerGrid, StaggerItem, ErrorRetry } from '../../components/ui/MotionPrimitives';
import { DonutChartWidget } from '../../components/charts/SkillifyCharts';
import { RecommendCourseModal } from '../../components/RecommendCourseModal';
import { TeamMemberDrawer } from '../../components/TeamMemberDrawer';

const ManagerDashboard = () => {
  const { user } = useAuth();
  const { state } = useData();
  const { range, setRange, rangeLabel, options } = useDateRange();
  const navigate = useNavigate();

  const [modalCourse, setModalCourse] = useState(null);
  const [preselectedUserIds, setPreselectedUserIds] = useState([]);
  const [drawerMember, setDrawerMember] = useState(null);

  const stats = useMemo(() => teamStats(state, user.id, range), [state, user.id, range]);
  const skillAverages = useMemo(() => teamSkillAverages(state, user.id).slice(0, 5), [state, user.id]);
  const skillGaps = useMemo(() => teamSkillGaps(state, user.id).slice(0, 5), [state, user.id]);
  const members = useMemo(() => teamMemberSummaries(state, user.id), [state, user.id]);

  const rankedCourses = useMemo(() => {
    const gapRankMap = new Map(skillGaps.map((g) => [g.skillName.toLowerCase(), g.rank]));
    return [...(state?.courses || [])]
      .sort(
        (a, b) =>
          (gapRankMap.get(a.skillName.toLowerCase()) ?? 99) -
          (gapRankMap.get(b.skillName.toLowerCase()) ?? 99)
      )
      .slice(0, 4);
  }, [state?.courses, skillGaps]);

  const teamMemberIds = useMemo(() => new Set(members.map((m) => m.id)), [members]);

  const recommendedCourseIds = useMemo(() => {
    const set = new Set();
    (state?.assignments || []).forEach((a) => {
      if (teamMemberIds.has(a.userId)) set.add(a.courseId);
    });
    return set;
  }, [state?.assignments, teamMemberIds]);

  const pieSlices = useMemo(
    () => [
      { name: 'Active', value: stats.activeCerts, color: CHART_PALETTE[0] },
      { name: 'Expiring Soon', value: stats.expiringSoonCerts, color: '#F59E0B' },
      { name: 'Expired', value: stats.expiredCerts, color: '#EF4444' },
    ],
    [stats]
  );

  if (!state || !Array.isArray(state.users)) {
    return <ErrorRetry message="Unable to load team dashboard state." onRetry={() => window.location.reload()} />;
  }

  const openRecommendForCourse = (course, userIds = []) => {
    setPreselectedUserIds(userIds);
    setModalCourse(course);
  };

  const handleDrawerRecommend = (member) => {
    const firstGap = skillGaps[0];
    const course =
      rankedCourses.find(
        (c) => firstGap && c.skillName.toLowerCase() === firstGap.skillName.toLowerCase()
      ) || rankedCourses[0];
    if (course) {
      setDrawerMember(null);
      openRecommendForCourse(course, [member.id]);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Manager / Team Lead Dashboard</h1>
          <p className="text-muted mt-1">
            Monitor team skills, identify gaps, track certifications and recommend training.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label htmlFor="manager-date-range" className="text-xs font-semibold text-muted">
            Activity Range:
          </label>
          <select
            id="manager-date-range"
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

      {/* Top Stat Cards */}
      <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StaggerItem>
          <Link
            to="/my-team"
            className="bg-white border border-border rounded-xl p-5 shadow-sm hover:shadow-md hover:border-primary-300 transition-all flex items-center justify-between h-full"
          >
            <div>
              <p className="text-3xl font-bold text-ink">
                <CountUp value={stats.teamMembers} />
              </p>
              <p className="text-xs font-semibold text-muted uppercase mt-1">Team Members</p>
              <p className="text-[11px] text-emerald-700 font-medium mt-0.5">
                +{stats.newMembersInRange} joined ({rangeLabel}) • as of today
              </p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700">
              <Users className="w-6 h-6" />
            </div>
          </Link>
        </StaggerItem>

        <StaggerItem>
          <Link
            to="/team-certifications?status=Active"
            className="bg-white border border-border rounded-xl p-5 shadow-sm hover:shadow-md hover:border-primary-300 transition-all flex items-center justify-between h-full"
          >
            <div>
              <p className="text-3xl font-bold text-ink">
                <CountUp value={stats.activeCerts} />
              </p>
              <p className="text-xs font-semibold text-muted uppercase mt-1">Active Certifications</p>
              <p className="text-[11px] text-amber-600 font-semibold mt-0.5">
                {stats.expiringSoonCerts} expiring soon • as of today
              </p>
            </div>
            <div className="p-3 rounded-xl bg-primary-50 text-primary-700">
              <Award className="w-6 h-6" />
            </div>
          </Link>
        </StaggerItem>

        <StaggerItem>
          <Link
            to="/team-skills?tab=heatmap"
            className="bg-white border border-border rounded-xl p-5 shadow-sm hover:shadow-md hover:border-primary-300 transition-all flex items-center justify-between h-full"
          >
            <div>
              <p className="text-3xl font-bold text-ink">
                <CountUp value={stats.skillGaps} />
              </p>
              <p className="text-xs font-semibold text-muted uppercase mt-1">Skill Gaps</p>
              <p className="text-[11px] text-muted mt-0.5">Ranked vs role target • as of today</p>
            </div>
            <div className="p-3 rounded-xl bg-blue-50 text-blue-700">
              <Target className="w-6 h-6" />
            </div>
          </Link>
        </StaggerItem>

        <StaggerItem>
          <Link
            to="/training?status=InProgress"
            className="bg-white border border-border rounded-xl p-5 shadow-sm hover:shadow-md hover:border-primary-300 transition-all flex items-center justify-between h-full"
          >
            <div>
              <p className="text-3xl font-bold text-ink">
                <CountUp value={stats.trainingInProgress} />
              </p>
              <p className="text-xs font-semibold text-muted uppercase mt-1">Training In Progress</p>
              <p className="text-[11px] text-emerald-700 font-medium mt-0.5">
                +{stats.trainingsStartedInRange} assigned ({rangeLabel})
              </p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700">
              <BookOpen className="w-6 h-6" />
            </div>
          </Link>
        </StaggerItem>
      </StaggerGrid>

      {/* Middle Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card
          title="Team Skills Overview"
          action={<span className="text-[11px] text-muted font-medium">As of today</span>}
        >
          <div className="space-y-4 pt-1">
            {skillAverages.map((skill) => (
              <button
                key={skill.name}
                type="button"
                title={`${skill.name}: ${skill.average}% average across ${skill.memberCount} member(s)`}
                onClick={() => navigate(`/team-skills?tab=expert&skill=${encodeURIComponent(skill.name)}`)}
                className="w-full text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 rounded-lg p-1 -m-1"
              >
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span className="text-ink group-hover:text-primary-700 transition-colors">
                    {skill.name}
                  </span>
                  <span className="text-muted">
                    {skill.average}% <span className="text-[10px]">({skill.memberCount} members)</span>
                  </span>
                </div>
                <ProgressBar progress={skill.average} height="h-3" color="bg-primary-600 group-hover:bg-primary-700" />
              </button>
            ))}
          </div>
        </Card>

        <Card
          title="Certification Status"
          action={
            <span className="text-[11px] text-muted font-medium">
              +{stats.certsIssuedInRange} issued ({rangeLabel})
            </span>
          }
        >
          <DonutChartWidget
            data={pieSlices}
            centerValue={stats.totalCerts}
            centerLabel="Total Certs"
            unit=" certs"
            onSliceClick={(name) => navigate(`/team-certifications?status=${encodeURIComponent(name)}`)}
          />
        </Card>

        <Card
          title="Skill Gap Analysis"
          action={<span className="text-[11px] text-muted font-medium">As of today</span>}
        >
          <div className="space-y-2.5">
            {skillGaps.length === 0 ? (
              <p className="text-xs text-muted py-6 text-center">No skill gaps detected.</p>
            ) : (
              skillGaps.map((gap) => (
                <Link
                  key={gap.skillName}
                  to={`/training?skill=${encodeURIComponent(gap.skillName)}`}
                  className="flex items-center justify-between gap-3 p-2.5 bg-page rounded-xl border border-border hover:border-primary-400 transition-colors group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center justify-center shrink-0">
                      {gap.rank}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink truncate group-hover:text-primary-700">
                        {gap.skillName}
                      </p>
                      <p className="text-[11px] text-muted">
                        {gap.affectedMembers} member{gap.affectedMembers > 1 ? 's' : ''} below target
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                      -{gap.gap}%
                    </span>
                    <ChevronRight className="w-4 h-4 text-muted group-hover:text-primary-700" />
                  </div>
                </Link>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card
          title="Team Members"
          action={
            <Link to="/my-team" className="text-xs font-semibold text-primary-600 hover:underline">
              View All
            </Link>
          }
          className="lg:col-span-2"
        >
          <div className="overflow-x-auto -mx-6">
            <table className="w-full text-left">
              <thead className="bg-page text-muted uppercase text-[10px] font-bold tracking-widest border-y border-border">
                <tr>
                  <th className="px-6 py-3">Name</th>
                  <th className="px-6 py-3">Key Skills</th>
                  <th className="px-6 py-3">Certifications</th>
                  <th className="px-6 py-3">Training Progress</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {members.slice(0, 5).map((member) => (
                  <tr
                    key={member.id}
                    onClick={() => setDrawerMember(member)}
                    className="hover:bg-page/80 transition-colors cursor-pointer"
                  >
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <img src={member.avatar} alt="" className="w-8 h-8 rounded-full shrink-0" />
                        <div className="min-w-0">
                          <p className="font-bold text-ink truncate">{member.name}</p>
                          <p className="text-[11px] text-muted truncate">{member.designation}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-3.5 text-xs text-muted">
                      {member.keySkills.length > 0 ? member.keySkills.join(', ') : '—'}
                    </td>
                    <td className="px-6 py-3.5 font-semibold text-ink">{member.certCount}</td>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-24">
                          <ProgressBar
                            progress={member.avgProgress}
                            color={
                              member.avgProgress >= 70
                                ? 'bg-primary-600'
                                : member.avgProgress >= 50
                                ? 'bg-blue-500'
                                : 'bg-amber-500'
                            }
                          />
                        </div>
                        <span className="text-xs font-bold text-muted">{member.avgProgress}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-3.5">
                      <StatusPill status={member.status} variant={memberStatusVariant(member.status)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card
          title="Recommended Training"
          action={
            <Link to="/training" className="text-xs font-semibold text-primary-600 hover:underline">
              View All
            </Link>
          }
        >
          <div className="space-y-3.5">
            {rankedCourses.map((course) => {
              const isRecommended = recommendedCourseIds.has(course.id);
              return (
                <div
                  key={course.id}
                  className="p-3.5 border border-border rounded-xl bg-page flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-ink truncate">{course.title}</p>
                    <p className="text-[11px] text-muted mt-0.5 truncate">
                      {course.provider} • {course.level} • {course.skillName}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant={isRecommended ? 'secondary' : 'primary'}
                    onClick={() => openRecommendForCourse(course)}
                    className="shrink-0 gap-1"
                  >
                    {isRecommended ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Recommended
                      </>
                    ) : (
                      'Recommend'
                    )}
                  </Button>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <RecommendCourseModal
        isOpen={Boolean(modalCourse)}
        onClose={() => {
          setModalCourse(null);
          setPreselectedUserIds([]);
        }}
        course={modalCourse}
        preselectedUserIds={preselectedUserIds}
      />

      <TeamMemberDrawer
        member={drawerMember}
        isOpen={Boolean(drawerMember)}
        onClose={() => setDrawerMember(null)}
        onRecommendTraining={handleDrawerRecommend}
      />
    </div>
  );
};

export default ManagerDashboard;
