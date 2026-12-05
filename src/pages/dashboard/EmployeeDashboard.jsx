import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  StatCard,
  Card,
  StatusPill,
  ProgressBar
} from '../../components/ui/Cards';
import {
  Award,
  Target,
  TrendingUp,
  PlusCircle,
  ArrowRight,
  ExternalLink,
  BookOpen,
  AlertCircle
} from 'lucide-react';
import { skillService, certificationService, trainingService } from '../../services/api';
import { calculateCertStatus, formatDate } from '../../utils/helpers';
import { Link } from 'react-router-dom';

const EmployeeDashboard = () => {
  const { user } = useAuth();
  const [skills, setSkills] = useState([]);
  const [certs, setCerts] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('assigned');

  useEffect(() => {
    const loadData = async () => {
      try {
        const [s, c, t] = await Promise.all([
          skillService.getSkills(user.id),
          certificationService.getCertifications(user.id),
          trainingService.getCourses()
        ]);
        setSkills(s);
        setCerts(c);
        setCourses(t);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [user.id]);

  const expiringCerts = certs.filter(c => {
    const { status } = calculateCertStatus(c.expiryDate);
    return status === 'Expiring Soon';
  });

  const activeCertCount = certs.filter(c => {
    const { status } = calculateCertStatus(c.expiryDate);
    return status === 'Active' || status === 'Expiring Soon';
  }).length;

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Welcome Back, {user.name} 👋</h1>
          <p className="text-muted mt-1">Track your skills and certifications progress.</p>
        </div>
        <div className="flex gap-3">
          <button className="btn btn-secondary gap-2">
            <PlusCircle className="w-4 h-4" /> Add Skill
          </button>
          <button className="btn btn-primary gap-2 shadow-lg shadow-primary-500/20">
            <PlusCircle className="w-4 h-4" /> Add Certification
          </button>
        </div>
      </div>

      {expiringCerts.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center gap-4 text-amber-800">
          <div className="p-2 bg-amber-100 rounded-lg">
            <AlertCircle className="w-5 h-5 text-amber-600" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold">Certification Alert</p>
            <p className="text-xs text-amber-700 mt-0.5">
              You have {expiringCerts.length} certification{expiringCerts.length > 1 ? 's' : ''} expiring this quarter. Renew them to stay compliant.
            </p>
          </div>
          <Link to="/certifications" className="text-sm font-bold text-amber-900 hover:underline flex items-center gap-1">
            View <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Skills Recorded" value={skills.length} icon={Target} subtext="Total skills in profile" />
        <StatCard title="Active Certificates" value={activeCertCount} icon={Award} subtext="Valid certifications" />
        <StatCard title="Learning Goal" value="78%" icon={TrendingUp} subtext="Current quarter progress" delta="+5%" />
        <StatCard title="Suggestions" value={courses.length} icon={BookOpen} subtext="Based on your skill profile" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center gap-6 border-b border-border mb-2">
            {['assigned', 'my-certs', 'recommended'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-3 text-sm font-semibold transition-all relative ${
                  activeTab === tab ? 'text-primary-600' : 'text-muted hover:text-ink'
                }`}
              >
                {tab === 'assigned' && 'Assigned Certifications'}
                {tab === 'my-certs' && 'My Certifications'}
                {tab === 'recommended' && 'Recommended Learning'}
                {activeTab === tab && (
                  <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary-600 rounded-full" />
                )}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeTab === 'my-certs' && certs.map(cert => {
              const { label, color } = calculateCertStatus(cert.expiryDate);
              return (
                <Card key={cert.id} className="group hover:border-primary-500 transition-all">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2 bg-primary-50 rounded-lg text-primary-600 group-hover:bg-primary-600 group-hover:text-white transition-colors">
                      <Award className="w-6 h-6" />
                    </div>
                    <StatusPill status={label} variant={color} />
                  </div>
                  <h4 className="font-bold text-ink truncate">{cert.name}</h4>
                  <p className="text-xs text-muted mt-1">{cert.issuingOrganisation}</p>
                  <div className="mt-6 flex items-center justify-between pt-4 border-t border-border">
                    <span className="text-[10px] font-bold text-muted uppercase">Expires: {formatDate(cert.expiryDate)}</span>
                    <button className="text-primary-600 text-xs font-bold hover:underline flex items-center gap-1">
                      View Certificate <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                </Card>
              );
            })}

            {activeTab === 'assigned' && (
              <div className="col-span-full py-12 text-center bg-white border border-dashed border-border rounded-xl">
                <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-sm text-muted">No specific certifications assigned by your manager yet.</p>
                <button className="text-primary-600 text-sm font-semibold mt-2 hover:underline">Browse Catalogue</button>
              </div>
            )}

            {activeTab === 'recommended' && courses.map(course => (
              <Card key={course.id} className="hover:shadow-md transition-all">
                <div className="flex justify-between items-start mb-4">
                  <span className="text-[10px] font-bold bg-primary-50 text-primary-700 px-2 py-1 rounded">MATCH SCORE: 94%</span>
                  <StatusPill status={course.level} variant="info" />
                </div>
                <h4 className="font-bold text-ink">{course.name}</h4>
                <p className="text-xs text-muted mt-2 line-clamp-2">{course.description}</p>
                <div className="mt-6">
                  <div className="flex justify-between text-[10px] font-bold text-muted mb-1 uppercase">
                    <span>Course Progress</span>
                    <span>0%</span>
                  </div>
                  <ProgressBar progress={0} />
                </div>
                <button className="w-full mt-4 btn btn-primary py-2 text-xs">Continue Learning</button>
              </Card>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <Card title="Skill Summary">
            <div className="space-y-6">
              {skills.slice(0, 5).map(skill => (
                <div key={skill.id}>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-semibold text-ink">{skill.name}</span>
                    <span className="text-primary-600 font-bold">{skill.proficiency}</span>
                  </div>
                  <ProgressBar
                    progress={
                      skill.proficiency === 'Expert' ? 100 :
                      skill.proficiency === 'Advanced' ? 75 :
                      skill.proficiency === 'Intermediate' ? 50 : 25
                    }
                    color={
                      skill.proficiency === 'Expert' ? 'bg-emerald-600' :
                      skill.proficiency === 'Advanced' ? 'bg-primary-600' :
                      skill.proficiency === 'Intermediate' ? 'bg-primary-400' : 'bg-primary-200'
                    }
                  />
                </div>
              ))}
              <Link to="/skills" className="w-full btn btn-secondary text-xs mt-4">View All Skills</Link>
            </div>
          </Card>

          <Card title="Quick Stats" className="bg-primary-900 text-white border-none">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-white/10 rounded-xl">
                <p className="text-[10px] text-primary-200 uppercase font-bold tracking-wider">Skill Score</p>
                <p className="text-2xl font-bold mt-1">82%</p>
              </div>
              <div className="text-center p-3 bg-white/10 rounded-xl">
                <p className="text-[10px] text-primary-200 uppercase font-bold tracking-wider">Rank</p>
                <p className="text-2xl font-bold mt-1">Top 5</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default EmployeeDashboard;
