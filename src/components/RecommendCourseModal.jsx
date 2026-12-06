import React, { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Check, Users } from 'lucide-react';
import { Modal } from './ui/Modal';
import { Button } from './ui/FormInputs';
import { StatusPill } from './ui/Cards';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { teamMemberSummaries, memberStatusVariant } from '../utils/selectors';

export const RecommendCourseModal = ({ isOpen, onClose, course, preselectedUserIds = [] }) => {
  const { user } = useAuth();
  const { state, recommendCourse } = useData();
  const [selectedIds, setSelectedIds] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const members = useMemo(
    () => teamMemberSummaries(state, user?.id),
    [state, user?.id]
  );

  const alreadyAssignedIds = useMemo(() => {
    if (!course) return new Set();
    return new Set(
      (state.assignments || [])
        .filter((a) => a.courseId === course.id)
        .map((a) => a.userId)
    );
  }, [state.assignments, course]);

  useEffect(() => {
    if (!isOpen || !course) return;
    if (preselectedUserIds.length > 0) {
      setSelectedIds(preselectedUserIds.filter((id) => !alreadyAssignedIds.has(id)));
    } else {
      setSelectedIds(members.filter((m) => !alreadyAssignedIds.has(m.id)).map((m) => m.id));
    }
  }, [isOpen, course, preselectedUserIds, members, alreadyAssignedIds]);

  if (!course) return null;

  const eligibleMembers = members.filter((m) => !alreadyAssignedIds.has(m.id));
  const allEligibleSelected =
    eligibleMembers.length > 0 && eligibleMembers.every((m) => selectedIds.includes(m.id));

  const toggleMember = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    if (allEligibleSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(eligibleMembers.map((m) => m.id));
    }
  };

  const handleConfirm = async () => {
    if (selectedIds.length === 0) {
      toast.error('Select at least one team member');
      return;
    }
    setSubmitting(true);
    try {
      const result = await recommendCourse({
        courseId: course.id,
        userIds: selectedIds,
        assignedBy: user.id,
      });
      if (result.addedCount > 0) {
        toast.success(`Recommended to ${result.addedCount} member${result.addedCount > 1 ? 's' : ''}`);
      } else {
        toast('Selected members already have this course assigned');
      }
      onClose();
    } catch {
      toast.error('Failed to recommend training');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Recommend Training to Team" maxWidth="max-w-lg">
      <div className="space-y-4">
        <div className="p-3.5 rounded-xl bg-primary-50 border border-primary-100">
          <p className="text-sm font-bold text-ink">{course.title}</p>
          <p className="text-xs text-muted mt-0.5">
            {course.provider} • {course.level} • {course.duration} • Skill: {course.skillName}
          </p>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-muted uppercase tracking-wider flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" /> Select Team Members ({selectedIds.length}/{eligibleMembers.length})
          </span>
          {eligibleMembers.length > 0 && (
            <button
              type="button"
              onClick={toggleAll}
              className="text-xs font-semibold text-primary-700 hover:underline"
            >
              {allEligibleSelected ? 'Clear all' : 'Select all'}
            </button>
          )}
        </div>

        <div className="max-h-64 overflow-y-auto divide-y divide-border border border-border rounded-xl">
          {members.map((member) => {
            const assigned = alreadyAssignedIds.has(member.id);
            const checked = selectedIds.includes(member.id);
            return (
              <label
                key={member.id}
                className={`flex items-center justify-between gap-3 px-4 py-3 text-sm ${
                  assigned ? 'bg-gray-50 opacity-60 cursor-not-allowed' : 'hover:bg-page cursor-pointer'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <input
                    type="checkbox"
                    checked={assigned || checked}
                    disabled={assigned}
                    onChange={() => toggleMember(member.id)}
                    className="w-4 h-4 rounded border-border text-primary-600 focus:ring-primary-500"
                  />
                  <img src={member.avatar} alt="" className="w-8 h-8 rounded-full shrink-0" />
                  <div className="min-w-0">
                    <p className="font-semibold text-ink truncate">{member.name}</p>
                    <p className="text-[11px] text-muted truncate">{member.designation}</p>
                  </div>
                </div>
                {assigned ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                    <Check className="w-3 h-3" /> Already Assigned
                  </span>
                ) : (
                  <StatusPill status={member.status} variant={memberStatusVariant(member.status)} />
                )}
              </label>
            );
          })}
        </div>

        <div className="flex justify-end gap-3 pt-3 border-t border-border">
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleConfirm}
            loading={submitting}
            disabled={eligibleMembers.length === 0 || selectedIds.length === 0}
          >
            Confirm Recommendation ({selectedIds.length})
          </Button>
        </div>
      </div>
    </Modal>
  );
};
