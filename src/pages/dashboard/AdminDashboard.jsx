import React, { useState, useEffect } from 'react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid
} from 'recharts';
import {
  Users, Award, Target, BookOpen,
  ChevronRight, Search, Filter,
  MoreVertical, FileBarChart, Settings
} from 'lucide-react';
import { adminService } from '../../services/api';
import { Card, StatCard, StatusPill } from '../../components/ui/Cards';

const AdminDashboard = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await adminService.getAllEmployees();
        setEmployees(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const pieData = [
    { name: 'Consulting', value: 40, color: '#166534' },
    { name: 'Technology', value: 30, color: '#15803D' },
    { name: 'Operations', value: 20, color: '#22A04B' },
    { name: 'Others', value: 10, color: '#BFE5C8' }
  ];

  const completionData = [{ name: 'Certified', value: 78, color: '#166534' }, { name: 'Not Certified', value: 22, color: '#E4EBE6' }];

  const skillCategoryData = [
    { name: 'Java', value: 85 },
    { name: 'Azure', value: 70 },
    { name: 'SQL', value: 65 },
    { name: 'Python', value: 50 },
    { name: 'React', value: 45 }
  ];

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Admin / HR Dashboard</h1>
          <p className="text-muted mt-1">Manage employee records, skills and certifications, and monitor organization-wide data.</p>
        </div>
        <select className="bg-white border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 font-medium">
          <option>Last 6 Months</option>
        </select>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Employees" value={employees.length} icon={Users} delta="+5 this month" />
        <StatCard title="Skill Categories" value="25" icon={Target} delta="+2 this month" />
        <StatCard title="Certification Categories" value="18" icon={Award} delta="+1 this month" />
        <StatCard title="Certifications Expiring" value="7" icon={FileBarChart} subtext="View Details" />
      </div>

      {/* Middle Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card title="Employee Management" action={<span className="text-xs font-bold text-primary-600 hover:underline cursor-pointer">View All</span>}>
          <div className="space-y-4">
            {employees.slice(0, 5).map(emp => (
              <div key={emp.id} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
                <div className="flex items-center gap-3">
                  <img src={emp.avatar} alt="" className="w-8 h-8 rounded-full" />
                  <div>
                    <p className="text-sm font-bold text-ink">{emp.name}</p>
                    <p className="text-[10px] text-muted">{emp.role}</p>
                  </div>
                </div>
                <StatusPill status={emp.status || 'Active'} variant={emp.status === 'Inactive' ? 'danger' : 'success'} />
              </div>
            ))}
          </div>
        </Card>

        <Card title="Skills & Certification Categories" action={<span className="text-xs font-bold text-primary-600 hover:underline cursor-pointer">View All</span>}>
          <div className="space-y-4">
            <div className="flex gap-4 border-b border-border mb-4 pb-2 text-sm font-bold text-muted">
              <span className="text-primary-600 border-b-2 border-primary-600 pb-2">Skills</span>
              <span className="cursor-pointer">Certifications</span>
            </div>
            {['Programming Languages', 'Cloud & Infrastructure', 'Data & Analytics', 'AI/ML'].map(cat => (
              <div key={cat} className="flex justify-between items-center py-2">
                <span className="text-sm text-ink font-medium">{cat}</span>
                <span className="text-xs font-bold text-muted">10</span>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Certification Expiry Monitoring" action={<span className="text-xs font-bold text-primary-600 hover:underline cursor-pointer">View All</span>}>
           <div className="space-y-4">
            {employees.slice(0, 5).map((e, i) => (
               <div key={e.id} className="flex justify-between items-center py-2">
                 <div>
                   <p className="text-sm font-bold text-ink">{e.name}</p>
                   <p className="text-[10px] text-muted">AZ-104 • Expires 15 Jan 2026</p>
                 </div>
                 <StatusPill status={i % 2 === 0 ? 'Expiring Soon' : 'Valid'} variant={i % 2 === 0 ? 'warning' : 'success'} />
               </div>
            ))}
           </div>
        </Card>
      </div>

      {/* Analytics */}
      <Card title="Organization Analytics">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="h-64 flex flex-col items-center justify-center">
            <p className="text-sm font-bold text-ink mb-4">Employee Distribution by Dept</p>
            <ResponsiveContainer width="100%" height="80%">
              <PieChart>
                <Pie data={pieData} innerRadius={50} outerRadius={70} dataKey="value">
                  {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="h-64 flex flex-col items-center justify-center border-x border-border">
            <p className="text-sm font-bold text-ink mb-4">Certification Completion Rate</p>
            <div className="relative w-40 h-40">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={completionData} innerRadius={50} outerRadius={70} dataKey="value">
                    {completionData.map((e, i) => <Cell key={i} fill={e.color} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex items-center justify-center font-bold text-2xl text-ink">78%</div>
            </div>
          </div>
          <div className="h-64">
            <p className="text-sm font-bold text-ink mb-4">Top Skill Categories (Across Organization)</p>
            <ResponsiveContainer width="100%" height="80%">
              <BarChart data={skillCategoryData} layout="vertical">
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={80} tick={{ fontSize: 10 }} />
                <Bar dataKey="value" fill="#166534" barSize={20} radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default AdminDashboard;
