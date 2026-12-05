import React, { useState, useEffect } from 'react';
import { Card, StatusPill, ProgressBar } from '../../components/ui/Cards';
import { Button } from '../../components/ui/FormInputs';
import { BookOpen, ExternalLink, Award, CheckCircle2, Clock } from 'lucide-react';
import { trainingService } from '../../services/api';
import toast from 'react-hot-toast';

const Training = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      const data = await trainingService.getCourses();
      setCourses(data);
    } catch (err) {
      toast.error('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-ink">Training & Development</h1>
        <p className="text-muted mt-1">Explore curated enterprise training programs to bridge your skill gaps.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map(course => (
          <Card key={course.id} className="flex flex-col justify-between hover:border-primary-500 transition-all">
            <div>
              <div className="flex justify-between items-start mb-4">
                <span className="px-2.5 py-1 bg-primary-50 text-primary-700 text-[10px] font-bold rounded uppercase">
                  {course.provider}
                </span>
                <StatusPill status={course.level} variant="info" />
              </div>
              <h3 className="text-base font-bold text-ink">{course.name}</h3>
              <p className="text-xs text-muted mt-2 leading-relaxed">{course.description}</p>

              <div className="mt-6 space-y-2">
                <div className="flex items-center gap-2 text-xs text-muted">
                  <Clock className="w-3.5 h-3.5 text-primary-600" />
                  <span>Duration: {course.duration}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted">
                  <Award className="w-3.5 h-3.5 text-primary-600" />
                  <span>Improves: <strong className="text-ink">{course.skillImproved}</strong></span>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-4 border-t border-border flex items-center gap-3">
              <Button onClick={() => toast.success(`Enrolled in ${course.name}`)} className="flex-1 py-2 text-xs">
                Start Course
              </Button>
              <button onClick={() => toast.success('Saved to Learning Path')} className="p-2 border border-border rounded-lg text-muted hover:bg-page transition-colors">
                <BookOpen className="w-4 h-4" />
              </button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default Training;
