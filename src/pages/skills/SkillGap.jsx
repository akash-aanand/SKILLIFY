import React, { useState } from 'react';
import { Card, StatusPill, ProgressBar } from '../../components/ui/Cards';
import { Select, Button } from '../../components/ui/FormInputs';
import { Target, CheckCircle2, AlertTriangle, XCircle, ArrowRight } from 'lucide-react';

const SkillGap = () => {
  const [selectedRole, setSelectedRole] = useState('Senior Frontend Developer');

  const roleGaps = [
    { skill: 'React', required: 'Expert', current: 'Expert', status: 'Met', match: 100 },
    { skill: 'Java / Spring Boot', required: 'Advanced', current: 'Intermediate', status: 'Insufficient', match: 60 },
    { skill: 'Docker', required: 'Intermediate', current: 'Beginner', status: 'Insufficient', match: 40 },
    { skill: 'GraphQL', required: 'Intermediate', current: 'None', status: 'Missing', match: 0 },
    { skill: 'System Architecture', required: 'Advanced', current: 'Advanced', status: 'Met', match: 100 }
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Skill Gap Analysis</h1>
          <p className="text-muted mt-1">Compare your current proficiency against target target roles or project requirements.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-muted">Target Role:</span>
          <Select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="w-64 py-2"
            options={['Senior Frontend Developer', 'Cloud Solutions Architect', 'DevOps Engineer', 'Lead Fullstack Engineer']}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-primary-900 text-white border-none flex flex-col justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-primary-200 tracking-wider">Overall Match Score</span>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-5xl font-extrabold">68%</span>
              <span className="text-xs text-primary-200">Fit for role</span>
            </div>
          </div>
          <p className="text-xs text-primary-200 mt-6">Meets 2 of 5 core requirements. 3 gaps identified for target promotion.</p>
        </Card>

        <Card title="Gaps Breakdown" className="md:col-span-2">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto mb-1" />
              <p className="text-xl font-bold text-emerald-900">2</p>
              <p className="text-xs text-emerald-700 font-semibold uppercase mt-1">Met</p>
            </div>
            <div className="p-4 bg-amber-50 rounded-xl border border-amber-100">
              <AlertTriangle className="w-6 h-6 text-amber-600 mx-auto mb-1" />
              <p className="text-xl font-bold text-amber-900">2</p>
              <p className="text-xs text-amber-700 font-semibold uppercase mt-1">Insufficient</p>
            </div>
            <div className="p-4 bg-rose-50 rounded-xl border border-rose-100">
              <XCircle className="w-6 h-6 text-rose-600 mx-auto mb-1" />
              <p className="text-xl font-bold text-rose-900">1</p>
              <p className="text-xs text-rose-700 font-semibold uppercase mt-1">Missing</p>
            </div>
          </div>
        </Card>
      </div>

      <Card title="Required vs Current Proficiency">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-page text-muted uppercase text-[10px] font-bold tracking-widest border-y border-border">
              <tr>
                <th className="px-6 py-4">Required Skill</th>
                <th className="px-6 py-4">Required Level</th>
                <th className="px-6 py-4">Your Current Level</th>
                <th className="px-6 py-4">Gap Status</th>
                <th className="px-6 py-4 text-right">Action Plan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {roleGaps.map(item => (
                <tr key={item.skill} className="hover:bg-page transition-colors">
                  <td className="px-6 py-4 font-bold text-ink text-sm">{item.skill}</td>
                  <td className="px-6 py-4 text-sm font-semibold text-muted">{item.required}</td>
                  <td className="px-6 py-4 text-sm font-semibold text-primary-600">{item.current}</td>
                  <td className="px-6 py-4">
                    <StatusPill
                      status={item.status}
                      variant={item.status === 'Met' ? 'success' : item.status === 'Insufficient' ? 'warning' : 'danger'}
                    />
                  </td>
                  <td className="px-6 py-4 text-right">
                    {item.status !== 'Met' ? (
                      <button className="text-xs font-bold text-primary-600 hover:underline flex items-center gap-1 justify-end">
                        Find Training <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <span className="text-xs text-muted font-medium">On Track</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default SkillGap;
