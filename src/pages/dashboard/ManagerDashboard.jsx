import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import {
  Users, Award, Target, BookOpen,
  CheckCircle2, Clock, AlertTriangle,
  ChevronRight, Search, Filter, MoreVertical, ShieldAlert
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { StatCard, Card, StatusPill, ProgressBar } from '../../components/ui/Cards';
import { adminService, certificationService, trainingService } from '../../services/api';
import { calculateCertStatus, formatDate } from '../../utils/helpers';
import toast from 'react-hot-toast';

const ManagerDashboard = () => {
  const { user } = useAuth();
  const [teamMembers, setTeamMembers] = useState([]);
  const [teamCerts, setTeamCerts] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [members, allCerts, allCourses] = await Promise.all([
          adminService.getAllEmployees(),
          certificationService.getCertifications(),
          trainingService.getCourses()
        ]);
        setTeamMembers(members.slice(0, 4));
        setTeamCerts(allCerts.slice(0, 12));
        setCourses(allCourses);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const teamSkills = [
    { name: 'Java', progress: 80 },
    { name: 'React', progress: 60 },
    { name: 'SQL', progress: 75 },
    { name: 'Python', progress: 50 },
    { name: 'Azure', progress: 40 }
  ];

  const pieData = [
    { name: 'Active', value: 8, color: '#166534' },
    { name: 'Expiring Soon', value: 2, color: '#F59E0B' },
    { name: 'Expired', value: 2, color: '#EF4444' }
  ];

  const skillGaps = [
    { rank: 1, name: 'Cloud Computing' },
    { rank: 2, name: 'AI / Machine Learning' },
    { rank: 3, name: 'DevOps' },
    { rank: 4, name: 'Cybersecurity' },
    { rank: 5, name: 'Data Analytics' }
  ];

  const handleRecommend = (courseName, memberName) => {
    toast.success(`Recommended "${courseName}" to team member!`);
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Manager / Team Lead Dashboard</h1>
          <p className="text-muted mt-1">Monitor team skills, identify gaps, track certifications and recommend training.</p>
        </div>
        <div className="flex items-center gap-3">
          <select className="bg-white border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 font-medium">
            <option>Last 6 Months</option>
            <option>Last 30 Days</option>
            <option>This Year</option>
          </select>
        </div>
      </div>

      {/* Top Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white border border-border rounded-xl p-5 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-3xl font-bold text-ink">8</p>
            <p className="text-xs font-semibold text-muted uppercase mt-1">Team Members</p>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white border border-border rounded-xl p-5 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-3xl font-bold text-ink">12</p>
            <p className="text-xs font-semibold text-muted uppercase mt-1">Active Certifications</p>
            <p className="text-[10px] text-amber-600 font-semibold mt-0.5">2 expiring soon</p>
          </div>
          <div className="p-3 rounded-xl bg-primary-50 text-primary-700">
            <Award className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white border border-border rounded-xl p-5 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-3xl font-bold text-ink">5</p>
            <p className="text-xs font-semibold text-muted uppercase mt-1">Skill Gaps</p>
          </div>
          <div className="p-3 rounded-xl bg-blue-50 text-blue-700">
            <Target className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white border border-border rounded-xl p-5 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-3xl font-bold text-ink">6</p>
            <p className="text-xs font-semibold text-muted uppercase mt-1">Training In Progress</p>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700">
            <BookOpen className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Middle Row: Team Skills Overview, Certification Status, Skill Gap Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card title="Team Skills Overview">
          <div className="space-y-4 pt-2">
            {teamSkills.map(skill => (
              <div key={skill.name}>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-ink">{skill.name}</span>
                  <span className="text-muted">{skill.progress}%</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                  <div className="bg-primary-600 h-full rounded-full transition-all duration-500" style={{ width: `${skill.progress}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Certification Status">
          <div className="flex flex-col items-center justify-center">
            <div className="relative w-40 h-40 flex items-center justify-center my-2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={70} paddingAngle={4} dataKey="value">
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                <span className="text-2xl font-bold text-ink">12</span>
                <span className="text-[10px] text-muted uppercase font-bold">Total Certifications</span>
              </div>
            </div>
            <div className="w-full space-y-2 mt-2 pt-2 border-t border-border text-xs">
              <div className="flex justify-between items-center"><div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-primary-700"></div><span>Active</span></div><span className="font-bold">8</span></div>
              <div className="flex justify-between items-center"><div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-amber-500"></div><span>Expiring Soon</span></div><span className="font-bold">2</span></div>
              <div className="flex justify-between items-center"><div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-rose-500"></div><span>Expired</span></div><span className="font-bold">2</span></div>
            </div>
          </div>
        </Card>

        <Card title="Skill Gap Analysis">
          <div className="space-y-3">
            {skillGaps.map(gap => (
              <div key={gap.rank} className="flex items-center gap-3 p-2.5 bg-page rounded-xl border border-border">
                <div className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center justify-center shrink-0">
                  {gap.rank}
                </div>
                <span className="text-sm font-semibold text-ink">{gap.name}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Bottom Row: Team Members & Recommended Training */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card title="Team Members" action={<span className="text-xs font-semibold text-primary-600 hover:underline cursor-pointer">View All</span>} className="lg:col-span-2">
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
                <tr>
                  <td className="px-6 py-4 font-bold text-ink">Aisha M.</td>
                  <td className="px-6 py-4 text-muted">Java, SQL</td>
                  <td className="px-6 py-4 font-semibold">3</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-24 bg-gray-100 h-2 rounded-full overflow-hidden"><div className="bg-primary-600 h-full w-[80%]"></div></div>
                      <span className="text-xs font-bold text-muted">80%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4"><StatusPill status="On Track" variant="success" /></td>
                </tr>
                <tr>
                  <td className="px-6 py-4 font-bold text-ink">Simran M.</td>
                  <td className="px-6 py-4 text-muted">React, Azure</td>
                  <td className="px-6 py-4 font-semibold">2</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-24 bg-gray-100 h-2 rounded-full overflow-hidden"><div className="bg-blue-500 h-full w-[60%]"></div></div>
                      <span className="text-xs font-bold text-muted">60%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4"><StatusPill status="Learning" variant="info" /></td>
                </tr>
                <tr>
                  <td className="px-6 py-4 font-bold text-ink">Itsimita C.</td>
                  <td className="px-6 py-4 text-muted">Python, ML</td>
                  <td className="px-6 py-4 font-semibold">1</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-24 bg-gray-100 h-2 rounded-full overflow-hidden"><div className="bg-amber-500 h-full w-[40%]"></div></div>
                      <span className="text-xs font-bold text-muted">40%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4"><StatusPill status="Needs Support" variant="danger" /></td>
                </tr>
                <tr>
                  <td className="px-6 py-4 font-bold text-ink">Sourasish B.</td>
                  <td className="px-6 py-4 text-muted">SQL, Power BI</td>
                  <td className="px-6 py-4 font-semibold">2</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-24 bg-gray-100 h-2 rounded-full overflow-hidden"><div className="bg-primary-600 h-full w-[70%]"></div></div>
                      <span className="text-xs font-bold text-muted">70%</span>
                    </div>
                  </td>
                  <td className="px-6 py-4"><StatusPill status="On Track" variant="success" /></td>
                </tr>
              </tbody>
            </table>
          </div>
        </Card>

        <Card title="Recommended Training" action={<span className="text-xs font-semibold text-primary-600 hover:underline cursor-pointer">View All</span>}>
          <div className="space-y-4">
            <div className="p-4 border border-border rounded-xl bg-page flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-ink">Azure Fundamentals</p>
                <p className="text-[10px] text-muted mt-0.5">Microsoft | Beginner</p>
              </div>
              <Button size="sm" onClick={() => handleRecommend('Azure Fundamentals', 'Team')}>Recommend</Button>
            </div>
            <div className="p-4 border border-border rounded-xl bg-page flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-ink">Generative AI Essentials</p>
                <p className="text-[10px] text-muted mt-0.5">Deloitte Learning | Intermediate</p>
              </div>
              <Button size="sm" onClick={() => handleRecommend('Generative AI Essentials', 'Team')}>Recommend</Button>
            </div>
            <div className="p-4 border border-border rounded-xl bg-page flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-ink">Docker & Kubernetes Basics</p>
                <p className="text-[10px] text-muted mt-0.5">Udemy | Beginner</p>
              </div>
              <Button size="sm" onClick={() => handleRecommend('Docker & Kubernetes Basics', 'Team')}>Recommend</Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default ManagerDashboard;
