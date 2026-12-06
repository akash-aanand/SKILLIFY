import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Mail, ChevronRight, BarChart2, BookOpen } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { teamMemberSummaries, memberStatusVariant, skillGapForUser } from '../../utils/selectors';
import { Card, StatusPill, ProgressBar } from '../../components/ui/Cards';
import { Button, Select } from '../../components/ui/FormInputs';
import { TeamMemberDrawer } from '../../components/TeamMemberDrawer';
import { RecommendCourseModal } from '../../components/RecommendCourseModal';

const MyTeam = () => {
  const { user } = useAuth();
  const { state } = useData();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [drawerMember, setDrawerMember] = useState(null);
  const [recommendCourse, setRecommendCourse] = useState(null);
  const [preselectedIds, setPreselectedIds] = useState([]);

  const team = useMemo(() => teamMemberSummaries(state, user.id), [state, user.id]);

  const enrichedTeam = useMemo(() => {
    return team.map((member) => {
      const gapSummary = skillGapForUser(state, member.id, member.designation);
      const certCompliance = member.certCount
        ? Math.round((member.activeCertCount / member.certCount) * 100)
        : 0;
      return {
        ...member,
        skillMatchScore: gapSummary.matchScore,
        certCompliance,
      };
    });
  }, [team, state]);

  const filteredTeam = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrichedTeam.filter((m) => {
      const matchesSearch =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.designation.toLowerCase().includes(q) ||
        m.department.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || m.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [enrichedTeam, search, statusFilter]);

  const handleAssignToMember = (member) => {
    const course = state.courses?.[0];
    if (course) {
      setDrawerMember(null);
      setPreselectedIds(member ? [member.id] : []);
      setRecommendCourse(course);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">My Team ({team.length})</h1>
          <p className="text-muted mt-1">
            Manage direct reports, inspect skill readiness, and assign targeted training.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/team-skills?tab=heatmap">
            <Button variant="secondary" className="gap-2">
              <BarChart2 className="w-4 h-4" /> Team Heatmap
            </Button>
          </Link>
          <Button onClick={() => handleAssignToMember(null)} className="gap-2">
            <BookOpen className="w-4 h-4" /> Assign Training
          </Button>
        </div>
      </div>

      <Card>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              type="text"
              placeholder="Search team members by name, role, or department..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-border rounded-lg text-sm outline-none focus:ring-1 focus:ring-primary-500"
            />
          </div>
          <div className="w-48">
            <Select
              aria-label="Filter team by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={['All', 'On Track', 'Learning', 'Needs Support']}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTeam.map((member) => (
            <div
              key={member.id}
              className="p-5 border border-border rounded-xl hover:shadow-md hover:border-primary-300 transition-all group bg-white flex flex-col justify-between"
            >
              <div>
                <div className="flex justify-between items-start">
                  <img
                    src={member.avatar}
                    alt={member.name}
                    className="w-14 h-14 rounded-full border-2 border-primary-50 object-cover"
                  />
                  <a
                    href={`mailto:${member.email}`}
                    aria-label={`Email ${member.name}`}
                    className="p-1.5 hover:bg-page rounded-lg text-muted hover:text-primary-600 transition-colors"
                  >
                    <Mail className="w-4 h-4" />
                  </a>
                </div>

                <div className="mt-4">
                  <h3 className="font-bold text-ink text-base">{member.name}</h3>
                  <p className="text-xs text-primary-600 font-semibold">{member.designation}</p>
                  <p className="text-[11px] text-muted mt-0.5">
                    {member.department} • ID: {member.id}
                  </p>
                </div>

                <div className="mt-5 space-y-3.5">
                  <div>
                    <div className="flex justify-between text-[11px] font-bold text-muted mb-1 uppercase">
                      <span>Role Skill Fit</span>
                      <span>{member.skillMatchScore}%</span>
                    </div>
                    <ProgressBar progress={member.skillMatchScore} />
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] font-bold text-muted mb-1 uppercase">
                      <span>Training Progress</span>
                      <span>{member.avgProgress}%</span>
                    </div>
                    <ProgressBar progress={member.avgProgress} color="bg-emerald-500" />
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-border flex items-center justify-between">
                <StatusPill status={member.status} variant={memberStatusVariant(member.status)} />
                <button
                  type="button"
                  onClick={() => setDrawerMember(member)}
                  className="text-xs font-bold text-primary-600 hover:underline flex items-center gap-1 group-hover:translate-x-0.5 transition-transform"
                >
                  View Detail <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <TeamMemberDrawer
        member={drawerMember}
        isOpen={Boolean(drawerMember)}
        onClose={() => setDrawerMember(null)}
        onRecommendTraining={handleAssignToMember}
      />

      <RecommendCourseModal
        isOpen={Boolean(recommendCourse)}
        onClose={() => {
          setRecommendCourse(null);
          setPreselectedIds([]);
        }}
        course={recommendCourse}
        preselectedUserIds={preselectedIds}
      />
    </div>
  );
};

export default MyTeam;
