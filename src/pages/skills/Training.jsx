import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  BookOpen,
  Award,
  Clock,
  Search,
  Plus,
  Edit2,
  Trash2,
  Check,
  Users,
  ArrowRight,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { teamMembers, teamSkillGaps } from '../../utils/selectors';
import { Card, StatusPill, ProgressBar } from '../../components/ui/Cards';
import { Button, Input, Select, Textarea } from '../../components/ui/FormInputs';
import { Modal, ConfirmDialog } from '../../components/ui/Modal';
import { RecommendCourseModal } from '../../components/RecommendCourseModal';

const Training = () => {
  const { user } = useAuth();
  const {
    state,
    addCourse,
    updateCourse,
    deleteCourse,
    enrollCourse,
    updateAssignmentProgress,
  } = useData();
  const [searchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('skill') || '');
  const [levelFilter, setLevelFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'All');

  // Manager recommend modal
  const [recommendCourse, setRecommendCourse] = useState(null);

  // Admin CRUD modal
  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '',
    provider: '',
    level: 'Intermediate',
    duration: '12 Hours',
    skillName: '',
    linkedCert: '',
    description: '',
  });

  useEffect(() => {
    const sk = searchParams.get('skill');
    const st = searchParams.get('status');
    if (sk !== null) setSearch(sk);
    if (st !== null) setStatusFilter(st);
  }, [searchParams]);

  const courses = state.courses || [];
  const assignments = state.assignments || [];

  // Employee assignments map
  const myAssignmentsMap = useMemo(() => {
    const map = new Map();
    assignments
      .filter((a) => a.userId === user.id)
      .forEach((a) => map.set(a.courseId, a));
    return map;
  }, [assignments, user.id]);

  // Manager team context
  const myTeamIds = useMemo(
    () => new Set(teamMembers(state, user.id).map((m) => m.id)),
    [state, user.id]
  );
  const myTeamGaps = useMemo(
    () => (user.role === 'MANAGER' ? teamSkillGaps(state, user.id) : []),
    [state, user.id, user.role]
  );

  const teamAssignedByCourse = useMemo(() => {
    const map = new Map();
    for (const a of assignments) {
      if (myTeamIds.has(a.userId)) {
        const list = map.get(a.courseId) || [];
        list.push(a);
        map.set(a.courseId, list);
      }
    }
    return map;
  }, [assignments, myTeamIds]);

  const filteredCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = courses.filter((c) => {
      const matchesSearch =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.skillName.toLowerCase().includes(q) ||
        c.provider.toLowerCase().includes(q);
      const matchesLevel = levelFilter === 'All' || c.level === levelFilter;
      if (!matchesSearch || !matchesLevel) return false;

      if (statusFilter !== 'All') {
        if (user.role === 'EMPLOYEE') {
          const mine = myAssignmentsMap.get(c.id);
          return mine && mine.status === statusFilter;
        }
        if (user.role === 'MANAGER') {
          const teamList = teamAssignedByCourse.get(c.id) || [];
          return teamList.some((a) => a.status === statusFilter);
        }
      }
      return true;
    });

    if (user.role === 'MANAGER' && myTeamGaps.length > 0) {
      const gapRank = new Map(myTeamGaps.map((g) => [g.skillName.toLowerCase(), g.rank]));
      return [...list].sort(
        (a, b) =>
          (gapRank.get(a.skillName.toLowerCase()) ?? 99) -
          (gapRank.get(b.skillName.toLowerCase()) ?? 99)
      );
    }
    return list;
  }, [courses, search, levelFilter, statusFilter, user.role, myAssignmentsMap, teamAssignedByCourse, myTeamGaps]);

  const openAddCourse = () => {
    setEditingCourse(null);
    setForm({
      title: '',
      provider: '',
      level: 'Intermediate',
      duration: '12 Hours',
      skillName: '',
      linkedCert: '',
      description: '',
    });
    setCourseModalOpen(true);
  };

  const openEditCourse = (course) => {
    setEditingCourse(course);
    setForm({
      title: course.title,
      provider: course.provider,
      level: course.level,
      duration: course.duration,
      skillName: course.skillName,
      linkedCert: course.linkedCert || '',
      description: course.description || '',
    });
    setCourseModalOpen(true);
  };

  const handleSaveCourse = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.provider.trim() || !form.skillName.trim()) {
      toast.error('Title, provider, and target skill are required');
      return;
    }
    setSaving(true);
    try {
      if (editingCourse) {
        await updateCourse(editingCourse.id, form);
        toast.success('Course updated');
      } else {
        await addCourse(form);
        toast.success('Course added to catalogue');
      }
      setCourseModalOpen(false);
    } catch {
      toast.error('Failed to save course');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCourse = async () => {
    if (!deleteTarget) return;
    try {
      await deleteCourse(deleteTarget.id);
      toast.success(`Deleted "${deleteTarget.title}"`);
      setDeleteTarget(null);
    } catch {
      toast.error('Failed to delete course');
    }
  };

  const handleEmployeeAction = async (course) => {
    const existing = myAssignmentsMap.get(course.id);
    if (!existing) {
      await enrollCourse(course.id, user.id);
      toast.success(`Enrolled in "${course.title}"`);
      return;
    }
    const next = Math.min(100, existing.progress + 25);
    await updateAssignmentProgress(existing.id, next);
    toast.success(next >= 100 ? `Completed "${course.title}"!` : `Progress updated to ${next}%`);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">
            {user.role === 'ADMIN' ? 'Training Catalogue Management' : 'Training & Development'}
          </h1>
          <p className="text-muted mt-1">
            {user.role === 'ADMIN'
              ? 'Add, update, and curate enterprise training programs across skill tracks.'
              : user.role === 'MANAGER'
              ? 'Courses ranked by team skill gaps — recommend directly to your team members.'
              : 'Explore enterprise courses and enroll to close your skill gaps.'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {user.role === 'EMPLOYEE' && (
            <Link to="/learning-path">
              <Button variant="secondary" className="gap-2">
                My Learning Path <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          )}
          {user.role === 'ADMIN' && (
            <Button onClick={openAddCourse} className="gap-2">
              <Plus className="w-4 h-4" /> Add Course
            </Button>
          )}
        </div>
      </div>

      <Card>
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by course, skill, or provider..."
              className="w-full pl-10 pr-4 py-2 border border-border rounded-lg text-sm focus:ring-1 focus:ring-primary-500 outline-none"
            />
          </div>
          <div className="w-44">
            <Select
              aria-label="Filter by difficulty level"
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              options={['All', 'Beginner', 'Intermediate', 'Advanced', 'Expert']}
            />
          </div>
          {(user.role === 'EMPLOYEE' || user.role === 'MANAGER') && (
            <div className="w-48">
              <Select
                aria-label="Filter by assignment status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                options={[
                  { value: 'All', label: 'All Courses' },
                  { value: 'InProgress', label: 'In Progress' },
                  { value: 'NotStarted', label: 'Not Started' },
                  { value: 'Completed', label: 'Completed' },
                ]}
              />
            </div>
          )}
        </div>

        {filteredCourses.length === 0 ? (
          <div className="py-12 text-center text-sm text-muted">
            No courses match your current search or filter.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course) => {
              const myAssign = myAssignmentsMap.get(course.id);
              const teamAssigns = teamAssignedByCourse.get(course.id) || [];
              const matchingGap = myTeamGaps.find(
                (g) => g.skillName.toLowerCase() === course.skillName.toLowerCase()
              );

              return (
                <div
                  key={course.id}
                  className="p-5 rounded-xl border border-border bg-white hover:border-primary-500 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-start gap-2 mb-3">
                      <span className="px-2.5 py-1 bg-primary-50 text-primary-700 text-[10px] font-bold rounded uppercase">
                        {course.provider}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {matchingGap && (
                          <StatusPill status={`Gap #${matchingGap.rank}`} variant="warning" />
                        )}
                        <StatusPill status={course.level} variant="info" />
                      </div>
                    </div>

                    <h3 className="text-base font-bold text-ink">{course.title}</h3>
                    <p className="text-xs text-muted mt-2 leading-relaxed">{course.description}</p>

                    <div className="mt-5 space-y-2 text-xs text-muted">
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-primary-600" />
                        <span>Duration: {course.duration}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Award className="w-3.5 h-3.5 text-primary-600" />
                        <span>
                          Improves: <strong className="text-ink">{course.skillName}</strong>
                        </span>
                      </div>
                      {course.linkedCert && (
                        <div className="flex items-center gap-2">
                          <BookOpen className="w-3.5 h-3.5 text-primary-600" />
                          <span className="truncate">Cert: {course.linkedCert}</span>
                        </div>
                      )}
                    </div>

                    {user.role === 'EMPLOYEE' && myAssign && (
                      <div className="mt-4 pt-3 border-t border-border">
                        <div className="flex justify-between text-[11px] font-semibold mb-1">
                          <span className="text-muted">Your Progress</span>
                          <span className="text-primary-700">{myAssign.progress}%</span>
                        </div>
                        <ProgressBar progress={myAssign.progress} />
                      </div>
                    )}

                    {user.role === 'MANAGER' && teamAssigns.length > 0 && (
                      <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-xs text-primary-700 font-semibold">
                        <span className="inline-flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5" /> Assigned to {teamAssigns.length} member{teamAssigns.length > 1 ? 's' : ''}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="mt-6 pt-4 border-t border-border flex items-center gap-2">
                    {user.role === 'EMPLOYEE' && (
                      <Button
                        onClick={() => handleEmployeeAction(course)}
                        disabled={myAssign?.status === 'Completed'}
                        className="flex-1 text-xs"
                        variant={myAssign ? 'secondary' : 'primary'}
                      >
                        {!myAssign
                          ? 'Enroll & Start'
                          : myAssign.status === 'Completed'
                          ? 'Completed'
                          : 'Continue (+25%)'}
                      </Button>
                    )}

                    {user.role === 'MANAGER' && (
                      <Button
                        onClick={() => setRecommendCourse(course)}
                        variant={teamAssigns.length > 0 ? 'secondary' : 'primary'}
                        className="flex-1 text-xs gap-1.5"
                      >
                        {teamAssigns.length > 0 ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> Recommended ({teamAssigns.length})
                          </>
                        ) : (
                          'Recommend to Team'
                        )}
                      </Button>
                    )}

                    {user.role === 'ADMIN' && (
                      <>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => openEditCourse(course)}
                          className="flex-1 gap-1.5"
                        >
                          <Edit2 className="w-3.5 h-3.5" /> Edit
                        </Button>
                        <button
                          type="button"
                          aria-label={`Delete ${course.title}`}
                          onClick={() => setDeleteTarget(course)}
                          className="p-2 border border-border rounded-lg text-status-danger hover:bg-rose-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <RecommendCourseModal
        isOpen={Boolean(recommendCourse)}
        onClose={() => setRecommendCourse(null)}
        course={recommendCourse}
      />

      <Modal
        isOpen={courseModalOpen}
        onClose={() => setCourseModalOpen(false)}
        title={editingCourse ? 'Edit Course' : 'Add Training Course'}
      >
        <form onSubmit={handleSaveCourse} className="space-y-4">
          <Input
            label="Course Title"
            placeholder="e.g. AWS Security Specialty Prep"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Provider"
              placeholder="e.g. Coursera, Microsoft"
              value={form.provider}
              onChange={(e) => setForm({ ...form, provider: e.target.value })}
              required
            />
            <Select
              label="Level"
              value={form.level}
              onChange={(e) => setForm({ ...form, level: e.target.value })}
              options={['Beginner', 'Intermediate', 'Advanced', 'Expert']}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Duration"
              placeholder="e.g. 16 Hours"
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: e.target.value })}
              required
            />
            <Input
              label="Target Skill"
              placeholder="e.g. Azure, React, Python"
              value={form.skillName}
              onChange={(e) => setForm({ ...form, skillName: e.target.value })}
              required
            />
          </div>
          <Input
            label="Linked Certification (Optional)"
            placeholder="e.g. AZ-104: Microsoft Azure Administrator"
            value={form.linkedCert}
            onChange={(e) => setForm({ ...form, linkedCert: e.target.value })}
          />
          <Textarea
            label="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <div className="flex justify-end gap-3 pt-3 border-t border-border">
            <Button variant="secondary" onClick={() => setCourseModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editingCourse ? 'Save Changes' : 'Create Course'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteCourse}
        title="Delete Training Course"
        message={`Remove "${deleteTarget?.title}" from the training catalogue?`}
      />
    </div>
  );
};

export default Training;
