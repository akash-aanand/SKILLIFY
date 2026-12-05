import React from 'react';
import { Card, StatusPill } from '../../components/ui/Cards';
import { Button } from '../../components/ui/FormInputs';
import { ShieldCheck, Award, Star, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

const Recommendations = () => {
  const recommendations = [
    {
      id: 'rec1',
      title: 'AZ-305: Designing Microsoft Azure Infrastructure Solutions',
      provider: 'Microsoft',
      matchScore: 96,
      reason: 'Complements your Expert Azure and Advanced Kubernetes skills.',
      difficulty: 'Expert',
      estimatedHours: '40 Hours'
    },
    {
      id: 'rec2',
      title: 'AWS Certified DevOps Engineer - Professional',
      provider: 'Amazon Web Services',
      matchScore: 88,
      reason: 'High demand in your team for upcoming multi-cloud migration.',
      difficulty: 'Advanced',
      estimatedHours: '50 Hours'
    },
    {
      id: 'rec3',
      title: 'Certified Information Systems Security Professional (CISSP)',
      provider: '(ISC)²',
      matchScore: 78,
      reason: 'Recommended for Senior Technical Roles in Security track.',
      difficulty: 'Expert',
      estimatedHours: '60 Hours'
    }
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-ink">Personalized Recommendations</h1>
        <p className="text-muted mt-1">AI and manager-curated certification and skill paths based on your current profile.</p>
      </div>

      <div className="space-y-4">
        {recommendations.map(item => (
          <Card key={item.id} className="hover:border-primary-500 transition-all">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-primary-50 rounded-xl text-primary-600 shrink-0">
                  <Award className="w-8 h-8" />
                </div>
                <div>
                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-full">
                      {item.matchScore}% MATCH SCORE
                    </span>
                    <span className="text-xs text-muted font-medium">{item.provider}</span>
                  </div>
                  <h3 className="text-lg font-bold text-ink mt-1">{item.title}</h3>
                  <p className="text-xs text-muted mt-1">{item.reason}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <Button onClick={() => toast.success('Added to your Learning Path!')} className="gap-2 text-xs">
                  Add to Path <ArrowRight className="w-4 h-4" />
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
