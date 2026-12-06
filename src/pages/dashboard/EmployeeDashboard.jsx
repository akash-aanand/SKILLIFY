import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Award,
  Target,
  TrendingUp,
  PlusCircle,
  ArrowRight,
  ExternalLink,
  BookOpen,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import {
  certStatus,
  certStatusMeta,
  skillGapForUser,
  toLevelLabel,
  toNumericLevel,
} from '../../utils/selectors';
import { formatDate } from '../../utils/helpers';
import { StatCard, Card, StatusPill, ProgressBar } from '../../components/ui/Cards';
import { Button } from '../../components/ui/FormInputs';
import { Modal } from '../../components/ui/Modal';
import { StaggerGrid, StaggerItem } from '../../components/ui/MotionPrimitives';

const EmployeeDashboard = () => {
  const { user } = useAuth();
  const { state, enrollCourse, updateAssignmentProgress } = useData();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('assigned');
  const [proofCert, setProofCert] = useState(null);

  const skills = useMemo(
    () => (state.skills || []).filter((s) => s.userId === user.id),
    [state.skills, user.id]
  );

  const certs = useMemo(
    () => (state.certifications || []).filter((c) => c.userId === user.id),
    [state.certifications, user.id]
  );

  const courseMap = useMemo(
    () => new Map((state.courses || []).map((c) => [c.id, c])),
    [state.courses]
  );

  const userMap = useMemo(
    () => new Map((state.users || []).map((u) => [u.id, u])),
    [state.users]
  );

  const assignments = useMemo(() => {
    return (state.assignments || [])
      .filter((a) => a.userId === user.id)
      .map((a) => ({
        ...a,
        course: courseMap.get(a.courseId),
        assigner: userMap.get(a.assignedBy),
      }))
      .filter((a) => Boolean(a.course));
  }, [state.assignments, user.id, courseMap, userMap]);

  const expiringCerts = useMemo(
    () => certs.filter((c) => certStatus(c) === 'Expiring Soon'),
    [certs]
  );

  const activeCertCount = useMemo(
    () => certs.filter((c) => certStatus(c) === 'Active').length,
    [certs]
  );

  const learningGoalPct = useMemo(() => {
    if (assignments.length === 0) return 0;
    return Math.round(
      assignments.reduce((sum, a) => sum + (Number(a.progress) || 0), 0) / assignments.length
    );
  }, [assignments]);

  const roleGap = useMemo(
    () => skillGapForUser(state, user.id, user.designation),
    [state, user.id, user.designation]
  );

  const recommendedCourses = useMemo(() => {
    const enrolledIds = new Set(assignments.map((a) => a.courseId));
    const gapSkillSet = new Set(
      roleGap.items.filter((i) => i.status !== 'Met').map((i) => i.skillName.toLowerCase())
    );
    return (state.courses || [])
      .filter((c) => !enrolledIds.has(c.id))
      .map((c) => ({
        ...c,
        matchScore: gapSkillSet.has(c.skillName.toLowerCase()) ? 95 : 82,
      }))
      .sort((a, b) => b.matchScore - a.matchScore);
  }, [state.courses, assignments, roleGap]);

  const handleAdvanceAssignment = async (assign) => {
    const next = assign.progress === 0 ? 25 : Math.min(100, assign.progress + 25);
    await updateAssignmentProgress(assign.id, next);
    toast.success(next >= 100 ? `Completed "${assign.course.title}"!` : `Progress updated to ${next}%`);
  };

  const handleEnroll = async (course) => {
    await enrollCourse(course.id, user.id);
    toast.success(`Started "${course.title}"`);
    setActiveTab('assigned');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Welcome Back, {user.name}</h1>
          <p className="text-muted mt-1">Track your skills, certifications, and manager-assigned learning.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => navigate('/skills?add=1')} className="gap-2">
            <PlusCircle className="w-4 h-4" /> Add Skill
          </Button>
          <Button
            variant="primary"
            onClick={() => navigate('/certifications?add=1')}
            className="gap-2 shadow-lg shadow-primary-500/20"
          >
            <PlusCircle className="w-4 h-4" /> Add Certification
          </Button>
        </div>
      </div>

      {expiringCerts.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center gap-4 text-amber-800">
          <div className="p-2 bg-amber-100 rounded-lg shrink-0">
            <AlertCircle className="w-5 h-5 text-amber-600" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold">Certification Alert</p>
            <p className="text-xs text-amber-700 mt-0.5">
              You have {expiringCerts.length} certification{expiringCerts.length > 1 ? 's' : ''} expiring within 90 days. Renew to stay compliant.
            </p>
          </div>
          <Link to="/certifications?status=Expiring%20Soon" className="text-sm font-bold text-amber-900 hover:underline flex items-center gap-1 shrink-0">
            View <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StaggerItem>
          <Link to="/skills" className="block">
            <StatCard title="Skills Recorded" value={skills.length} icon={Target} subtext="Total skills in profile" />
          </Link>
        </StaggerItem>
        <StaggerItem>
          <Link to="/certifications?status=Active" className="block">
            <StatCard
              title="Active Certificates"
              value={activeCertCount}
              icon={Award}
              subtext={`${expiringCerts.length} expiring soon • as of today`}
            />
          </Link>
        </StaggerItem>
        <StaggerItem>
          <Link to="/learning-path" className="block">
            <StatCard
              title="Learning Goal"
              value={`${learningGoalPct}%`}
              icon={TrendingUp}
              subtext={`${assignments.filter((a) => a.status === 'Completed').length}/${assignments.length} courses completed`}
            />
          </Link>
        </StaggerItem>
        <StaggerItem>
          <Link to="/recommendations" className="block">
            <StatCard
              title="Suggestions"
              value={recommendedCourses.length}
              icon={BookOpen}
              subtext="Matched to your skill gaps"
            />
          </Link>
        </StaggerItem>
      </StaggerGrid>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center gap-6 border-b border-border mb-2 overflow-x-auto">
            {[
              { id: 'assigned', label: `Assigned Certifications (${assignments.length})` },
              { id: 'my-certs', label: `My Certifications (${certs.length})` },
              { id: 'recommended', label: `Recommended Learning (${recommendedCourses.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`pb-3 text-sm font-semibold transition-all relative whitespace-nowrap ${
                  activeTab === tab.id ? 'text-primary-600' : 'text-muted hover:text-ink'
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="emp-dash-tab-underline"
                    className="absolute bottom-0 left-0 w-full h-0.5 bg-primary-600 rounded-full"
                  />
                )}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeTab === 'assigned' &&
              (assignments.length === 0 ? (
                <div className="col-span-full py-12 text-center bg-white border border-dashed border-border rounded-xl">
                  <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-sm text-muted">No courses assigned yet.</p>
                  <button
                    type="button"
                    onClick={() => navigate('/training')}
                    className="text-primary-600 text-sm font-semibold mt-2 hover:underline"
                  >
                    Browse Catalogue
                  </button>
                </div>
              ) : (
                assignments.map((assign) => (
                  <Card key={assign.id} className="flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start gap-2 mb-3">
                        <span className="text-[10px] font-bold bg-primary-50 text-primary-700 px-2 py-1 rounded uppercase">
                          {assign.course.provider}
                        </span>
                        <StatusPill
                          status={
                            assign.status === 'NotStarted'
                              ? 'Not Started'
                              : assign.status === 'InProgress'
                              ? 'In Progress'
                              : 'Completed'
                          }
                          variant={
                            assign.status === 'Completed'
                              ? 'success'
                              : assign.status === 'InProgress'
                              ? 'info'
                              : 'warning'
                          }
                        />
                      </div>
                      <h4 className="font-bold text-ink">{assign.course.title}</h4>
                      <p className="text-xs text-muted mt-1">
                        {assign.assignedBy === user.id
                          ? 'Self-enrolled'
                          : `Assigned by ${assign.assigner?.name || 'Manager'}`}{' '}
                        • {assign.course.duration}
                      </p>
                      {assign.course.linkedCert && (
                        <p className="text-[11px] text-primary-700 font-medium mt-1">
                          Cert track: {assign.course.linkedCert}
                        </p>
                      )}
                    </div>

                    <div className="mt-5">
                      <div className="flex justify-between text-[11px] font-bold text-muted mb-1 uppercase">
                        <span>Progress</span>
                        <span>{assign.progress}%</span>
                      </div>
                      <ProgressBar progress={assign.progress} />
                      <Button
                        size="sm"
                        disabled={assign.status === 'Completed'}
                        onClick={() => handleAdvanceAssignment(assign)}
                        className="w-full mt-4 gap-1.5"
                        variant={assign.status === 'Completed' ? 'secondary' : 'primary'}
                      >
                        {assign.status === 'Completed' ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                          </>
                        ) : assign.status === 'NotStarted' ? (
                          'Start Learning'
                        ) : (
                          'Continue Learning (+25%)'
                        )}
                      </Button>
                    </div>
                  </Card>
                ))
              ))}

            {activeTab === 'my-certs' &&
              certs.map((cert) => {
                const meta = certStatusMeta(cert);
                return (
                  <Card key={cert.id} className="group hover:border-primary-500 transition-all">
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-2 bg-primary-50 rounded-lg text-primary-600 group-hover:bg-primary-600 group-hover:text-white transition-colors">
                        <Award className="w-6 h-6" />
                      </div>
                      <StatusPill status={meta.label} variant={meta.variant} />
                    </div>
                    <h4 className="font-bold text-ink truncate">{cert.name}</h4>
                    <p className="text-xs text-muted mt-1">{cert.issuer}</p>
                    <div className="mt-6 flex items-center justify-between pt-4 border-t border-border">
                      <span className="text-[10px] font-bold text-muted uppercase">
                        Expires: {formatDate(cert.expiryDate)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setProofCert(cert)}
                        className="text-primary-600 text-xs font-bold hover:underline flex items-center gap-1"
                      >
                        View Certificate <ExternalLink className="w-3 h-3" />
                      </button>
                    </div>
                  </Card>
                );
              })}

            {activeTab === 'recommended' &&
              recommendedCourses.map((course) => (
                <Card key={course.id} className="hover:shadow-md transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start mb-3">
                      <span className="text-[10px] font-bold bg-primary-50 text-primary-700 px-2 py-1 rounded">
                        MATCH SCORE: {course.matchScore}%
                      </span>
                      <StatusPill status={course.level} variant="info" />
                    </div>
                    <h4 className="font-bold text-ink">{course.title}</h4>
                    <p className="text-xs text-muted mt-2 line-clamp-2">{course.description}</p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => handleEnroll(course)}
                    className="w-full mt-5 text-xs"
                  >
                    Start Course
                  </Button>
                </Card>
              ))}
          </div>
        </div>

        <div className="space-y-6">
          <Card title="Skill Summary">
            <div className="space-y-5">
              {skills.slice(0, 5).map((skill) => {
                const lvl = toNumericLevel(skill.level);
                const label = toLevelLabel(lvl);
                return (
                  <div key={skill.id}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="font-semibold text-ink">{skill.name}</span>
                      <span className="text-primary-600 font-bold">{label}</span>
                    </div>
                    <ProgressBar
                      progress={lvl}
                      color={
                        lvl >= 100
                          ? 'bg-emerald-600'
                          : lvl >= 75
                          ? 'bg-primary-600'
                          : lvl >= 50
                          ? 'bg-primary-500'
                          : 'bg-primary-200'
                      }
                    />
                  </div>
                );
              })}
              <Link to="/skills" className="w-full btn btn-secondary py-2 text-xs mt-2">
                View All Skills
              </Link>
            </div>
          </Card>

          <Card title="Role Readiness" className="bg-primary-900 text-white border-none">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-white/10 rounded-xl">
                <p className="text-[10px] text-primary-200 uppercase font-bold tracking-wider">
                  Role Fit Score
                </p>
                <p className="text-2xl font-bold mt-1">{roleGap.matchScore}%</p>
              </div>
              <div className="text-center p-3 bg-white/10 rounded-xl">
                <p className="text-[10px] text-primary-200 uppercase font-bold tracking-wider">
                  Open Gaps
                </p>
                <p className="text-2xl font-bold mt-1">
                  {roleGap.insufficientCount + roleGap.missingCount}
                </p>
              </div>
            </div>
            <Link
              to="/skill-gap"
              className="mt-4 inline-flex items-center justify-center w-full py-2 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-semibold text-white transition-colors"
            >
              Inspect Skill Gap →
            </Link>
          </Card>
        </div>
      </div>

      <Modal
        isOpen={Boolean(proofCert)}
        onClose={() => setProofCert(null)}
        title={proofCert ? proofCert.name : ''}
        maxWidth="max-w-md"
      >
        {proofCert && (
          <div className="space-y-4 text-sm">
            <div className="p-4 rounded-xl bg-page border border-border space-y-2">
              <p>
                <span className="text-muted">Issuer:</span>{' '}
                <strong className="text-ink">{proofCert.issuer}</strong>
              </p>
              <p>
                <span className="text-muted">Credential ID:</span>{' '}
                <strong className="text-ink">{proofCert.credentialId || 'N/A'}</strong>
              </p>
              <p>
                <span className="text-muted">Issued:</span>{' '}
                <strong className="text-ink">{formatDate(proofCert.issueDate)}</strong>
              </p>
              <p>
                <span className="text-muted">Expires:</span>{' '}
                <strong className="text-ink">{formatDate(proofCert.expiryDate)}</strong>
              </p>
              <p>
                <span className="text-muted">Proof Reference:</span>{' '}
                <span className="text-primary-700 font-medium">{proofCert.proofUrl || '/sample-cert.pdf'}</span>
              </p>
            </div>
            <div className="flex justify-end">
              <Button variant="secondary" onClick={() => setProofCert(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default EmployeeDashboard;
