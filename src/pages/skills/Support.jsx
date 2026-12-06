import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle, Send, CheckCircle2, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { Card, StatusPill } from '../../components/ui/Cards';
import { Input, Select, Textarea, Button } from '../../components/ui/FormInputs';
import { formatDate } from '../../utils/helpers';

const FAQS = [
  {
    q: 'How do I renew an expiring certification and claim reimbursement?',
    a: 'Schedule your renewal exam before the expiry date, upload the updated PDF or badge proof under Certifications, and submit a Certification Voucher or Reimbursement ticket here.',
  },
  {
    q: 'How are skill gap recommendations calculated?',
    a: 'Your Skill Gap page compares your recorded skills against the Role-Skill Mapping configured by HR/Admin for your target designation.',
  },
  {
    q: 'Who gets notified when I add or update a certification?',
    a: 'Your manager and HR/Admin dashboards automatically reflect your updated certification status (Active, Expiring Soon within 90 days, or Expired).',
  },
  {
    q: 'How do I mark manager-recommended training as complete?',
    a: 'Open Learning Path from the sidebar, click Start or Continue to update your progress, and click Mark Complete once finished.',
  },
];

const Support = () => {
  const { user } = useAuth();
  const { state, createSupportTicket } = useData();
  const [openFaq, setOpenFaq] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    subject: '',
    category: 'Certification Voucher',
    priority: 'Normal',
    description: '',
  });
  const [errors, setErrors] = useState({});

  const myTickets = useMemo(
    () => (state.supportTickets || []).filter((t) => t.userId === user.id),
    [state.supportTickets, user.id]
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.subject.trim()) nextErrors.subject = 'Subject is required';
    if (form.description.trim().length < 10) {
      nextErrors.description = 'Please enter at least 10 characters describing your request';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await createSupportTicket({ ...form, userId: user.id });
      toast.success('Support request submitted and HR/Admin notified');
      setForm({
        subject: '',
        category: 'Certification Voucher',
        priority: 'Normal',
        description: '',
      });
    } catch {
      toast.error('Failed to submit support request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-ink">Support Center</h1>
        <p className="text-muted mt-1">
          Find answers to common questions or raise a request with HR / Learning Admin.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card title="Frequently Asked Questions">
          <div className="divide-y divide-border -my-2">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="py-3">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full flex items-center justify-between gap-3 text-left py-1.5 font-semibold text-sm text-ink hover:text-primary-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 rounded"
                  >
                    <span className="flex items-center gap-2">
                      <HelpCircle className="w-4 h-4 text-primary-600 shrink-0" />
                      {item.q}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-muted shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-muted shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <p className="mt-2 pl-6 text-xs text-muted leading-relaxed">{item.a}</p>
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        <Card title="Raise a Request">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Subject"
              placeholder="e.g. Request exam voucher for AZ-104"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              error={errors.subject}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="Category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                options={[
                  'Certification Voucher',
                  'Profile / Role Correction',
                  'Training Access',
                  'Technical Issue',
                ]}
              />
              <Select
                label="Priority"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                options={['Low', 'Normal', 'High']}
              />
            </div>
            <Textarea
              label="Details"
              rows={4}
              placeholder="Describe how HR or Learning Support can help..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              error={errors.description}
            />
            <div className="flex justify-end">
              <Button type="submit" loading={submitting} className="gap-2">
                <Send className="w-4 h-4" /> Submit Request
              </Button>
            </div>
          </form>
        </Card>
      </div>

      <Card title="My Submitted Requests">
        {myTickets.length === 0 ? (
          <div className="py-8 text-center text-sm text-muted">
            You have not raised any support requests yet.
          </div>
        ) : (
          <div className="space-y-3">
            {myTickets.map((ticket) => (
              <div
                key={ticket.id}
                className="p-4 rounded-xl border border-border bg-page/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-ink">{ticket.subject}</h4>
                    <StatusPill
                      status={ticket.status}
                      variant={ticket.status === 'Resolved' ? 'success' : 'info'}
                    />
                  </div>
                  <p className="text-xs text-muted mt-1">{ticket.description}</p>
                  <p className="text-[11px] text-muted mt-1.5 flex items-center gap-3">
                    <span>{ticket.category}</span>
                    <span>Priority: {ticket.priority}</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {formatDate(ticket.createdAt)}
                    </span>
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-primary-700 shrink-0">
                  <CheckCircle2 className="w-4 h-4" /> Admin notified
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

export default Support;
