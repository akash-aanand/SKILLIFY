import React, { useState, useEffect } from 'react';
import { Card, StatusPill, ProgressBar } from '../../components/ui/Cards';
import {
  Users, Search, Filter, Mail,
  MessageSquare, ChevronRight, MoreVertical,
  ExternalLink, BarChart2
} from 'lucide-react';
import { adminService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const MyTeam = () => {
  const { user } = useAuth();
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const loadTeam = async () => {
      try {
        const data = await adminService.getAllEmployees();
        // Mock filter for team lead "Shreya Sinha"
        const filtered = data.filter(m => m.manager === 'Shreya Sinha' || m.id === '159834');
        setTeam(filtered.filter(m => m.id !== user.id));
      } catch (err) {
        toast.error('Failed to load team data');
      } finally {
        setLoading(false);
      }
    };
    loadTeam();
  }, [user.id]);

  const filteredTeam = team.filter(m =>
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    m.designation.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">My Team</h1>
          <p className="text-muted mt-1">Manage team members, track progress, and assign training.</p>
        </div>
        <div className="flex gap-3">
          <button className="btn btn-secondary gap-2">
            <BarChart2 className="w-4 h-4" /> Team Heatmap
          </button>
          <button className="btn btn-primary gap-2">
            Assign Training
          </button>
        </div>
      </div>

      <Card>
        <div className="flex items-center gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              type="text"
              placeholder="Search team members by name or role..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-border rounded-lg text-sm outline-none focus:ring-1 focus:ring-primary-500"
            />
          </div>
          <button className="p-2 border border-border rounded-lg text-muted hover:bg-page transition-colors">
            <Filter className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTeam.map(member => (
            <div key={member.id} className="p-5 border border-border rounded-xl hover:shadow-md transition-all group bg-white">
              <div className="flex justify-between items-start">
                <img src={member.avatar} alt="" className="w-14 h-14 rounded-full border-2 border-primary-50" />
                <div className="flex items-center gap-1">
                  <button className="p-1.5 hover:bg-page rounded-lg text-muted hover:text-primary-600"><Mail className="w-4 h-4" /></button>
                  <button className="p-1.5 hover:bg-page rounded-lg text-muted hover:text-primary-600"><MessageSquare className="w-4 h-4" /></button>
                </div>
              </div>

              <div className="mt-4">
                <h3 className="font-bold text-ink text-base">{member.name}</h3>
                <p className="text-xs text-primary-600 font-semibold">{member.designation}</p>
                <p className="text-[10px] text-muted mt-0.5">{member.department} • ID: {member.id}</p>
              </div>

              <div className="mt-6 space-y-4">
                <div>
                  <div className="flex justify-between text-[10px] font-bold text-muted mb-1.5 uppercase">
                    <span>Skill Match Score</span>
                    <span>84%</span>
                  </div>
                  <ProgressBar progress={84} />
                </div>
                <div>
                  <div className="flex justify-between text-[10px] font-bold text-muted mb-1.5 uppercase">
                    <span>Certification Compliance</span>
                    <span>100%</span>
                  </div>
                  <ProgressBar progress={100} color="bg-emerald-500" />
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-border flex items-center justify-between">
                <StatusPill status="On Track" variant="success" />
                <button className="text-xs font-bold text-primary-600 hover:underline flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                  View Detail <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default MyTeam;
