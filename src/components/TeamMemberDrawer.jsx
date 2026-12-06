import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X, Award, Target, BookOpen, Mail, MapPin } from 'lucide-react';
import { useData } from '../context/DataContext';
import {
  certStatusMeta,
  memberStatusVariant,
  toLevelLabel,
  toNumericLevel,
} from '../utils/selectors';
import { formatDate } from '../utils/helpers';
import { focusFirstElement, trapFocusOnKeyDown } from '../utils/focusTrap';
import { StatusPill, ProgressBar } from './ui/Cards';
import { Button } from './ui/FormInputs';

export const TeamMemberDrawer = ({ member, isOpen, onClose, onRecommendTraining }) => {
  const { state } = useData();
  const prefersReducedMotion = useReducedMotion();
  const drawerRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement;
    const timer = setTimeout(() => focusFirstElement(drawerRef.current), 20);

    const handleKey = (e) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      trapFocusOnKeyDown(e, drawerRef.current);
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('keydown', handleKey);
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen, onClose]);

  const courseMap = new Map((state.courses || []).map((c) => [c.id, c]));

  return (
    <AnimatePresence>
      {isOpen && member && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.18 }}
          className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label={`${member.name} details`}
            initial={prefersReducedMotion ? false : { x: '100%' }}
            animate={{ x: 0 }}
            exit={prefersReducedMotion ? undefined : { x: '100%' }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.24, ease: 'easeOut' }}
            className="w-full max-w-lg bg-white h-full shadow-2xl border-l border-border flex flex-col overflow-hidden"
          >
            <div className="px-6 py-5 border-b border-border bg-page flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={member.avatar}
                  alt={member.name}
                  className="w-12 h-12 rounded-full border-2 border-primary-200 object-cover shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-ink truncate">{member.name}</h3>
                    <StatusPill status={member.status} variant={memberStatusVariant(member.status)} />
                  </div>
                  <p className="text-xs text-muted truncate">
                    {member.designation} • {member.department}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close member details"
                onClick={onClose}
                className="p-2 rounded-lg text-muted hover:text-ink hover:bg-gray-200 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="flex flex-wrap gap-4 text-xs text-muted bg-page/60 p-3.5 rounded-xl border border-border">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-primary-600" /> {member.email}
                </span>
                {member.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-primary-600" /> {member.location}
                  </span>
                )}
              </div>

              <section>
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted mb-3 flex items-center gap-1.5">
                  <Target className="w-4 h-4 text-primary-600" /> Skills ({member.skills.length})
                </h4>
                {member.skills.length === 0 ? (
                  <p className="text-xs text-muted">No skills recorded yet.</p>
                ) : (
                  <div className="space-y-3">
                    {member.skills.map((skill) => {
                      const lvl = toNumericLevel(skill.level);
                      return (
                        <div key={skill.id}>
                          <div className="flex justify-between text-xs font-semibold mb-1">
                            <span className="text-ink">
                              {skill.name}{' '}
                              <span className="text-muted font-normal">({skill.yearsExp} yrs)</span>
                            </span>
                            <span className="text-primary-700">
                              {toLevelLabel(lvl)} ({lvl}%)
                            </span>
                          </div>
                          <ProgressBar progress={lvl} />
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              <section>
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted mb-3 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-primary-600" /> Certifications ({member.certifications.length})
                </h4>
                {member.certifications.length === 0 ? (
                  <p className="text-xs text-muted">No certifications recorded.</p>
                ) : (
                  <div className="space-y-2.5">
                    {member.certifications.map((cert) => {
                      const meta = certStatusMeta(cert);
                      return (
                        <div
                          key={cert.id}
                          className="p-3 rounded-xl border border-border bg-page/40 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-ink truncate">{cert.name}</p>
                            <p className="text-[11px] text-muted">
                              {cert.issuer} • Expires {formatDate(cert.expiryDate)}
                            </p>
                          </div>
                          <StatusPill status={meta.label} variant={meta.variant} />
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              <section>
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted mb-3 flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-primary-600" /> Training Assignments ({member.assignments.length})
                </h4>
                {member.assignments.length === 0 ? (
                  <p className="text-xs text-muted">No training currently assigned.</p>
                ) : (
                  <div className="space-y-3">
                    {member.assignments.map((assign) => {
                      const course = courseMap.get(assign.courseId);
                      return (
                        <div key={assign.id} className="p-3 rounded-xl border border-border bg-page/40">
                          <div className="flex justify-between items-center gap-2 mb-1.5">
                            <p className="text-xs font-bold text-ink truncate">
                              {course?.title || 'Assigned Course'}
                            </p>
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
                          <div className="flex items-center gap-2">
                            <div className="flex-1">
                              <ProgressBar progress={assign.progress} />
                            </div>
                            <span className="text-[11px] font-bold text-muted">{assign.progress}%</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>

            <div className="px-6 py-4 border-t border-border bg-page flex items-center justify-between gap-3">
              <Button variant="secondary" onClick={onClose}>
                Close
              </Button>
              <Button
                variant="primary"
                className="gap-2"
                onClick={() => onRecommendTraining && onRecommendTraining(member)}
              >
                <BookOpen className="w-4 h-4" /> Recommend Training
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
