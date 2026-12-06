import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Play,
  RotateCw,
  Award,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { Card, StatCard, StatusPill, ProgressBar } from '../../components/ui/Cards';
import { Button } from '../../components/ui/FormInputs';
import { formatDate } from '../../utils/helpers';

const LearningPath = () => {
  const { user } = useAuth();
  const { state, updateAssignmentProgress, enrollCourse } = useData();
  const [filter, setFilter] = useState('All');
  const [busyId, setBusyId] = useState(null);

  const courseMap = useMemo(
    () => new Map((state.courses || []).map((c) => [c.id, c])),
    [state.courses]
  );
  const userMap = useMemo(
    () => new Map((state.users || []).map((u) => [u.id, u])),
    [state.users]
  );

  const roadmapItems = useMemo(() => {
    const orderWeight = { InProgress: 0, NotStarted: 1, Completed: 2 };
    return (state.assignments || [])
      .filter((a) => a.userId === user.id)
      .map((a) => ({
        ...a,
        course: courseMap.get(a.courseId),
        assigner: userMap.get(a.assignedBy),
      }))
      .filter((a) => Boolean(a.course))
      .sort(
        (a, b) =>
          (orderWeight[a.status] ?? 9) - (orderWeight[b.status] ?? 9) ||
          new Date(b.assignedAt) - new Date(a.assignedAt)
      );
  }, [state.assignments, user.id, courseMap, userMap]);

  const filteredItems = useMemo(() => {
    if (filter === 'All') return roadmapItems;
    return roadmapItems.filter((item) => item.status === filter);
  }, [roadmapItems, filter]);

  const stats = useMemo(() => {
    const total = roadmapItems.length;
    const completed = roadmapItems.filter((i) => i.status === 'Completed').length;
    const inProgress = roadmapItems.filter((i) => i.status === 'InProgress').length;
    const avgProgress = total
      ? Math.round(roadmapItems.reduce((sum, i) => sum + (Number(i.progress) || 0), 0) / total)
      : 0;
    return { total, completed, inProgress, avgProgress };
  }, [roadmapItems]);

  const availableCourses = useMemo(() => {
    const enrolledIds = new Set(roadmapItems.map((i) => i.courseId));
    return (state.courses || []).filter((c) => !enrolledIds.has(c.id)).slice(0, 3);
  }, [state.courses, roadmapItems]);

  const handleProgressChange = async (assignment, nextProgress) => {
    setBusyId(assignment.id);
    try {
      await updateAssignmentProgress(assignment.id, nextProgress);
      if (nextProgress >= 100) {
        toast.success(`Completed "${assignment.course.title}"!`);
      } else if (assignment.status === 'NotStarted') {
        toast.success(`Started "${assignment.course.title}"`);
      } else {
        toast.success(`Progress updated to ${nextProgress}%`);
      }
    } catch {
      toast.error('Failed to update progress');
    } finally {
      setBusyId(null);
    }
  };

  const handleEnroll = async (course) => {
    setBusyId(course.id);
    try {
      await enrollCourse(course.id, user.id);
      toast.success(`Added "${course.title}" to your Learning Path`);
    } catch {
      toast.error('Failed to enroll');
    } finally {
      setBusyId(null);
    }
  };

  const statusLabel = (s) => {
    if (s === 'NotStarted') return 'Not Started';
    if (s === 'InProgress') return 'In Progress';
    return 'Completed';
  };

  const statusVariant = (s) => {
    if (s === 'Completed') return 'success';
    if (s === 'InProgress') return 'info';
    return 'warning';
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">My Learning Path</h1>
          <p className="text-muted mt-1">
            Ordered roadmap of manager-assigned and self-enrolled courses.
          </p>
        </div>
        <Link to="/training">
          <Button variant="secondary" className="gap-2">
            Browse All Courses <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Assigned Courses" value={stats.total} icon={BookOpen} subtext="Total in roadmap" />
        <StatCard title="In Progress" value={stats.inProgress} icon={RotateCw} subtext="Active courses" />
        <StatCard title="Completed" value={stats.completed} icon={CheckCircle2} subtext="Finished modules" />
        <StatCard title="Overall Progress" value={`${stats.avgProgress}%`} icon={Sparkles} subtext="Average completion" />
      </div>

      <Card
        title="Ordered Roadmap"
        action={
          <div className="flex items-center gap-1.5 bg-page p-1 rounded-lg border border-border">
            {['All', 'InProgress', 'NotStarted', 'Completed'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                  filter === tab ? 'bg-white text-primary-700 shadow-sm' : 'text-muted hover:text-ink'
                }`}
              >
                {tab === 'All' ? 'All' : statusLabel(tab)}
              </button>
            ))}
          </div>
        }
      >
        {filteredItems.length === 0 ? (
          <div className="py-12 text-center">
            <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-ink">No learning modules in this view</p>
            <p className="text-xs text-muted mt-1">
              Enroll from the suggestions below or explore the full training catalogue.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredItems.map((item, idx) => (
              <div
                key={item.id}
                className="p-5 rounded-xl border border-border bg-page/50 hover:border-primary-300 transition-colors"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${
                        item.status === 'Completed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : item.status === 'InProgress'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {item.status === 'Completed' ? <CheckCircle2 className="w-5 h-5" /> : idx + 1}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-ink">{item.course.title}</h3>
                        <StatusPill status={statusLabel(item.status)} variant={statusVariant(item.status)} />
                      </div>
                      <p className="text-xs text-muted mt-1">
                        {item.course.provider} • {item.course.level} • {item.course.duration} • Improves{' '}
                        <span className="font-semibold text-ink">{item.course.skillName}</span>
                      </p>
                      <p className="text-[11px] text-muted mt-1 flex flex-wrap items-center gap-3">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {item.assignedBy === user.id
                            ? `Self-enrolled ${formatDate(item.assignedAt)}`
                            : `Assigned by ${item.assigner?.name || 'Manager'} on ${formatDate(item.assignedAt)}`}
                        </span>
                        {item.course.linkedCert && (
                          <span className="inline-flex items-center gap-1 text-primary-700 font-medium">
                            <Award className="w-3 h-3" /> Prepares for {item.course.linkedCert}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 lg:min-w-[340px]">
                    <div className="flex-1 min-w-[140px]">
                      <div className="flex justify-between text-xs font-semibold mb-1">
                        <span className="text-muted">Progress</span>
                        <span className="text-ink">{item.progress}%</span>
                      </div>
                      <ProgressBar
                        progress={item.progress}
                        color={item.status === 'Completed' ? 'bg-emerald-600' : 'bg-primary-600'}
                      />
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {item.status === 'NotStarted' && (
                        <Button
                          size="sm"
                          loading={busyId === item.id}
                          onClick={() => handleProgressChange(item, 25)}
                          className="gap-1.5"
                        >
                          <Play className="w-3.5 h-3.5" /> Start
                        </Button>
                      )}
                      {item.status === 'InProgress' && (
                        <>
                          <Button
                            size="sm"
                            variant="secondary"
                            loading={busyId === item.id}
                            onClick={() => handleProgressChange(item, Math.min(100, item.progress + 25))}
                          >
                            Continue (+25%)
                          </Button>
                          <Button
                            size="sm"
                            loading={busyId === item.id}
                            onClick={() => handleProgressChange(item, 100)}
                          >
                            Mark Complete
                          </Button>
                        </>
                      )}
                      {item.status === 'Completed' && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 px-2.5 py-1 bg-emerald-50 rounded-lg border border-emerald-200">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {availableCourses.length > 0 && (
        <Card title="Suggested Next Courses">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {availableCourses.map((course) => (
              <div key={course.id} className="p-4 border border-border rounded-xl bg-page/40 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 bg-primary-50 text-primary-700 rounded">
                      {course.provider}
                    </span>
                    <StatusPill status={course.level} variant="info" />
                  </div>
                  <h4 className="text-sm font-bold text-ink">{course.title}</h4>
                  <p className="text-xs text-muted mt-1">{course.skillName} • {course.duration}</p>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  loading={busyId === course.id}
                  onClick={() => handleEnroll(course)}
                  className="w-full"
                >
                  Add to Learning Path
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};

export default LearningPath;
