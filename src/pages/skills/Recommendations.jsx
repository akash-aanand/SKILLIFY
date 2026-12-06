import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Award, ArrowRight, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { skillGapForUser } from '../../utils/selectors';
import { Card } from '../../components/ui/Cards';
import { Button } from '../../components/ui/FormInputs';

const Recommendations = () => {
  const { user } = useAuth();
  const { state, enrollCourse } = useData();
  const navigate = useNavigate();

  const roleGap = useMemo(
    () => skillGapForUser(state, user.id, user.designation),
    [state, user.id, user.designation]
  );

  const enrolledCourseIds = useMemo(
    () => new Set((state.assignments || []).filter((a) => a.userId === user.id).map((a) => a.courseId)),
    [state.assignments, user.id]
  );

  const recommendations = useMemo(() => {
    const gapMap = new Map(roleGap.items.map((i) => [i.skillName.toLowerCase(), i]));
    return (state.courses || [])
      .map((course) => {
        const gap = gapMap.get(course.skillName.toLowerCase());
        const matchScore = gap && gap.status !== 'Met' ? 96 : gap ? 88 : 78;
        const reason =
          gap && gap.status !== 'Met'
            ? `Closes your ${course.skillName} gap for ${roleGap.roleKey} (target ${gap.requiredLabel}).`
            : `Strengthens ${course.skillName}${course.linkedCert ? ` and prepares for ${course.linkedCert}` : ''}.`;
        return {
          ...course,
          matchScore,
          reason,
          enrolled: enrolledCourseIds.has(course.id),
        };
      })
      .sort((a, b) => b.matchScore - a.matchScore);
  }, [state.courses, roleGap, enrolledCourseIds]);

  const handleAddToPath = async (course) => {
    if (course.enrolled) {
      navigate('/learning-path');
      return;
    }
    await enrollCourse(course.id, user.id);
    toast.success(`Added "${course.title}" to your Learning Path!`);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-ink">Personalized Recommendations</h1>
        <p className="text-muted mt-1">
          Curated training and certification tracks tailored to your role ({roleGap.roleKey}) and skill gaps.
        </p>
      </div>

      <div className="space-y-4">
        {recommendations.map((item) => (
          <Card key={item.id} className="hover:border-primary-500 transition-all">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-primary-50 rounded-xl text-primary-600 shrink-0">
                  <Award className="w-8 h-8" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-full">
                      {item.matchScore}% MATCH SCORE
                    </span>
                    <span className="text-xs text-muted font-medium">
                      {item.provider} • {item.level} • {item.duration}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-ink mt-1">{item.title}</h3>
                  <p className="text-xs text-muted mt-1">{item.reason}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <Button
                  variant={item.enrolled ? 'secondary' : 'primary'}
                  onClick={() => handleAddToPath(item)}
                  className="gap-2 text-xs"
                >
                  {item.enrolled ? (
                    <>
                      <Check className="w-4 h-4" /> View in Learning Path
                    </>
                  ) : (
                    <>
                      Add to Path <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default Recommendations;
