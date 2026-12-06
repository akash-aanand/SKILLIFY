import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Plus,
  Search,
  Trash2,
  Edit2,
  ExternalLink,
  Calendar,
  FileText,
  Upload,
  AlertCircle,
  Award,
  Clock,
  LayoutGrid,
  List,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { certStatus, certStatusMeta } from '../../utils/selectors';
import { formatDate, getDaysRemainingText } from '../../utils/helpers';
import { StatCard, Card, StatusPill } from '../../components/ui/Cards';
import { Modal, ConfirmDialog } from '../../components/ui/Modal';
import { Input, Select, Button, FileUpload } from '../../components/ui/FormInputs';

const todayStr = () => new Date().toISOString().split('T')[0];

function addMonths(dateStr, months) {
  const d = new Date(`${dateStr}T00:00:00`);
  d.setMonth(d.getMonth() + months);
  return d.toISOString().split('T')[0];
}

const Certifications = () => {
  const { user } = useAuth();
  const { state, addCertification, updateCertification, deleteCertification } = useData();
  const [searchParams, setSearchParams] = useSearchParams();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedCert, setSelectedCert] = useState(null);
  const [proofCert, setProofCert] = useState(null);
  const [viewMode, setViewMode] = useState('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState(searchParams.get('status') || 'All');
  const [isSaving, setIsSaving] = useState(false);
  const [uploadFileName, setUploadFileName] = useState('');

  const certCategories = state.certCategories || [];
  const certCatalogue = state.certCatalogue || [];

  const [formState, setFormState] = useState({
    name: '',
    issuer: '',
    categoryId: certCategories[0]?.id || 'cc_1',
    issueDate: todayStr(),
    expiryDate: addMonths(todayStr(), 24),
    credentialId: '',
  });

  useEffect(() => {
    const statusParam = searchParams.get('status');
    if (statusParam && ['All', 'Active', 'Expiring Soon', 'Expired'].includes(statusParam)) {
      setFilterStatus(statusParam);
    }
    if (searchParams.get('add') === '1') {
      setSelectedCert(null);
      setFormState({
        name: '',
        issuer: '',
        categoryId: certCategories[0]?.id || 'cc_1',
        issueDate: todayStr(),
        expiryDate: addMonths(todayStr(), 24),
        credentialId: '',
      });
      setIsAddModalOpen(true);
      const next = new URLSearchParams(searchParams);
      next.delete('add');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams, certCategories]);

  const certs = useMemo(
    () => (state.certifications || []).filter((c) => c.userId === user.id),
    [state.certifications, user.id]
  );

  const openAdd = () => {
    setSelectedCert(null);
    setUploadFileName('');
    setFormState({
      name: '',
      issuer: '',
      categoryId: certCategories[0]?.id || 'cc_1',
      issueDate: todayStr(),
      expiryDate: addMonths(todayStr(), 24),
      credentialId: '',
    });
    setIsAddModalOpen(true);
  };

  const openEdit = (cert) => {
    setSelectedCert(cert);
    setUploadFileName('');
    setFormState({
      name: cert.name,
      issuer: cert.issuer,
      categoryId: cert.categoryId || certCategories[0]?.id || 'cc_1',
      issueDate: cert.issueDate,
      expiryDate: cert.expiryDate,
      credentialId: cert.credentialId || '',
    });
    setIsAddModalOpen(true);
  };

  const applyCatalogueSuggestion = (item) => {
    const issue = formState.issueDate || todayStr();
    setFormState((prev) => ({
      ...prev,
      name: item.name,
      issuer: item.provider,
      categoryId: item.categoryId,
      expiryDate: addMonths(issue, item.validityMonths || 24),
    }));
  };

  const handleDelete = async () => {
    if (!selectedCert) return;
    try {
      await deleteCertification(selectedCert.id);
      toast.success('Certification deleted');
      setIsDeleteModalOpen(false);
      setSelectedCert(null);
    } catch {
      toast.error('Delete failed');
    }
  };

  const handleSaveCert = async (e) => {
    e.preventDefault();
    if (!formState.name.trim() || !formState.issuer.trim() || !formState.issueDate || !formState.expiryDate) {
      toast.error('Please fill all required fields');
      return;
    }
    if (new Date(formState.expiryDate) < new Date(formState.issueDate)) {
      toast.error('Expiry date must be after issue date');
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        ...formState,
        userId: user.id,
        proofUrl: uploadFileName ? `/uploads/${uploadFileName}` : selectedCert?.proofUrl || '/sample-cert.pdf',
      };
      if (selectedCert) {
        await updateCertification(selectedCert.id, payload);
        toast.success('Certification updated successfully!');
      } else {
        await addCertification(payload);
        toast.success('Certification added successfully!');
      }
      setIsAddModalOpen(false);
      setSelectedCert(null);
      setUploadFileName('');
    } catch {
      toast.error('Failed to save certification');
    } finally {
      setIsSaving(false);
    }
  };

  const filteredCerts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return certs.filter((c) => {
      const status = certStatus(c);
      const matchesSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.issuer.toLowerCase().includes(q);
      const matchesStatus = filterStatus === 'All' || status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [certs, searchQuery, filterStatus]);

  const activeCount = useMemo(
    () => certs.filter((c) => certStatus(c) === 'Active').length,
    [certs]
  );
  const expiringCount = useMemo(
    () => certs.filter((c) => certStatus(c) === 'Expiring Soon').length,
    [certs]
  );
  const expiredCount = useMemo(
    () => certs.filter((c) => certStatus(c) === 'Expired').length,
    [certs]
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Certifications</h1>
          <p className="text-muted mt-1">Manage and track your professional credentials.</p>
        </div>
        <Button onClick={openAdd} className="gap-2">
          <Plus className="w-4 h-4" /> Add Certification
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total" value={certs.length} icon={Award} />
        <StatCard title="Active" value={activeCount} icon={Award} subtext="Valid > 90 days" />
        <StatCard title="Expiring Soon" value={expiringCount} icon={AlertCircle} subtext="Within 90 days" />
        <StatCard title="Expired" value={expiredCount} icon={AlertCircle} subtext="Renewal required" />
      </div>

      <Card>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
              <input
                type="text"
                placeholder="Search certifications..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-border rounded-lg text-sm focus:ring-1 focus:ring-primary-500 outline-none"
              />
            </div>
            <div className="w-44">
              <Select
                aria-label="Filter certifications by status"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                options={['All', 'Active', 'Expiring Soon', 'Expired']}
              />
            </div>
          </div>
          <div className="flex bg-page p-1 rounded-lg border border-border self-start">
            <button
              type="button"
              aria-label="Grid view"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md transition-all ${
                viewMode === 'grid' ? 'bg-white shadow-sm text-primary-600' : 'text-muted'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="List view"
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-md transition-all ${
                viewMode === 'list' ? 'bg-white shadow-sm text-primary-600' : 'text-muted'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        {filteredCerts.length === 0 ? (
          <div className="py-16 text-center">
            <Award className="w-16 h-16 text-gray-200 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-ink">No certifications found</h3>
            <p className="text-muted mt-1 max-w-xs mx-auto">
              Try adjusting your search or filters, or add a new certification.
            </p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCerts.map((cert) => {
              const { label, variant, daysRemaining } = certStatusMeta(cert);
              return (
                <div
                  key={cert.id}
                  className="group p-5 border border-border rounded-xl hover:border-primary-500 transition-all bg-white relative"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-primary-50 rounded-xl text-primary-600 group-hover:bg-primary-600 group-hover:text-white transition-colors">
                      <Award className="w-6 h-6" />
                    </div>
                    <StatusPill status={label} variant={variant} />
                  </div>

                  <h4 className="text-base font-bold text-ink group-hover:text-primary-700 transition-colors">
                    {cert.name}
                  </h4>
                  <p className="text-xs text-muted font-medium mt-1">{cert.issuer}</p>

                  <div className="mt-5 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs text-muted">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Issued: {formatDate(cert.issueDate)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-semibold">
                      <Clock
                        className={`w-3.5 h-3.5 ${
                          variant === 'danger'
                            ? 'text-status-danger'
                            : variant === 'warning'
                            ? 'text-status-warning'
                            : 'text-emerald-600'
                        }`}
                      />
                      <span
                        className={
                          variant === 'danger'
                            ? 'text-status-danger'
                            : variant === 'warning'
                            ? 'text-status-warning'
                            : 'text-emerald-600'
                        }
                      >
                        {getDaysRemainingText(daysRemaining)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-border flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setProofCert(cert)}
                      className="text-xs font-bold text-primary-600 hover:underline flex items-center gap-1"
                    >
                      <FileText className="w-3.5 h-3.5" /> View Proof
                    </button>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label={`Edit ${cert.name}`}
                        onClick={() => openEdit(cert)}
                        className="p-1.5 hover:bg-page rounded-lg text-muted hover:text-primary-600"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${cert.name}`}
                        onClick={() => {
                          setSelectedCert(cert);
                          setIsDeleteModalOpen(true);
                        }}
                        className="p-1.5 hover:bg-rose-50 rounded-lg text-muted hover:text-status-danger"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="overflow-x-auto -mx-6">
            <table className="w-full text-left">
              <thead className="bg-page text-muted uppercase text-[10px] font-bold tracking-widest border-y border-border">
                <tr>
                  <th className="px-6 py-4">Certification</th>
                  <th className="px-6 py-4">Organisation</th>
                  <th className="px-6 py-4">Issue Date</th>
                  <th className="px-6 py-4">Expiry Date</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredCerts.map((cert) => {
                  const { label, variant } = certStatusMeta(cert);
                  return (
                    <tr key={cert.id} className="hover:bg-page transition-colors group">
                      <td className="px-6 py-4">
                        <span className="text-sm font-bold text-ink">{cert.name}</span>
                        <p className="text-[10px] text-muted mt-0.5">ID: {cert.credentialId}</p>
                      </td>
                      <td className="px-6 py-4 text-sm text-muted">{cert.issuer}</td>
                      <td className="px-6 py-4 text-sm text-muted">{formatDate(cert.issueDate)}</td>
                      <td className="px-6 py-4 text-sm text-muted">{formatDate(cert.expiryDate)}</td>
                      <td className="px-6 py-4">
                        <StatusPill status={label} variant={variant} />
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            aria-label={`View proof for ${cert.name}`}
                            onClick={() => setProofCert(cert)}
                            className="p-1.5 hover:bg-primary-50 rounded-lg text-primary-600"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Edit ${cert.name}`}
                            onClick={() => openEdit(cert)}
                            className="p-1.5 hover:bg-page rounded-lg text-muted hover:text-primary-600"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${cert.name}`}
                            onClick={() => {
                              setSelectedCert(cert);
                              setIsDeleteModalOpen(true);
                            }}
                            className="p-1.5 hover:bg-rose-50 rounded-lg text-status-danger"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setSelectedCert(null);
        }}
        title={selectedCert ? 'Edit Certification' : 'Add New Certification'}
      >
        <form className="space-y-4" onSubmit={handleSaveCert}>
          {!selectedCert && certCatalogue.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-muted mb-1.5">
                Quick Fill from Approved Catalogue
              </p>
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                {certCatalogue.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => applyCatalogueSuggestion(item)}
                    className="px-2.5 py-1 rounded-full bg-primary-50 hover:bg-primary-100 text-primary-800 text-[11px] font-medium border border-primary-100 transition-colors"
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <Input
            label="Certification Name"
            placeholder="e.g. AWS Solutions Architect"
            value={formState.name}
            onChange={(e) => setFormState({ ...formState, name: e.target.value })}
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Issuing Organisation"
              placeholder="e.g. Amazon Web Services"
              value={formState.issuer}
              onChange={(e) => setFormState({ ...formState, issuer: e.target.value })}
              required
            />
            <Select
              label="Category"
              value={formState.categoryId}
              onChange={(e) => setFormState({ ...formState, categoryId: e.target.value })}
              options={certCategories.map((c) => ({ value: c.id, label: c.name }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Issue Date"
              type="date"
              value={formState.issueDate}
              onChange={(e) => setFormState({ ...formState, issueDate: e.target.value })}
              required
            />
            <Input
              label="Expiry Date"
              type="date"
              value={formState.expiryDate}
              onChange={(e) => setFormState({ ...formState, expiryDate: e.target.value })}
              required
            />
          </div>
          <Input
            label="Credential ID"
            placeholder="e.g. AWS-123456"
            value={formState.credentialId}
            onChange={(e) => setFormState({ ...formState, credentialId: e.target.value })}
          />

          <FileUpload
            label="Upload Proof (PDF/PNG/JPG)"
            accept="application/pdf,image/*"
            maxSizeMB={5}
            onChange={(e) => {
              const file = e.target.files?.[0];
              setUploadFileName(file ? file.name : '');
            }}
          />
          {uploadFileName && (
            <div className="flex items-center gap-2 p-3 bg-primary-50 rounded-lg text-primary-700 text-sm font-medium border border-primary-100">
              <Upload className="w-4 h-4" />
              <span>Attached: {uploadFileName}</span>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button variant="secondary" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" className="px-6" loading={isSaving}>
              {selectedCert ? 'Update Certification' : 'Add Certification'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(proofCert)}
        onClose={() => setProofCert(null)}
        title={proofCert ? proofCert.name : ''}
        maxWidth="max-w-md"
      >
        {proofCert && (
          <div className="space-y-4 text-sm">
            <div className="p-4 rounded-xl bg-page border border-border space-y-2">
              <p>
                <span className="text-muted">Issuer:</span>{' '}
                <strong className="text-ink">{proofCert.issuer}</strong>
              </p>
              <p>
                <span className="text-muted">Credential ID:</span>{' '}
                <strong className="text-ink">{proofCert.credentialId || 'N/A'}</strong>
              </p>
              <p>
                <span className="text-muted">Proof File:</span>{' '}
                <span className="text-primary-700 font-medium">{proofCert.proofUrl}</span>
              </p>
            </div>
            <div className="flex justify-end">
              <Button variant="secondary" onClick={() => setProofCert(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDelete}
        title="Delete Certification"
        message={`Are you sure you want to remove "${selectedCert?.name}"? This action cannot be undone.`}
      />
    </div>
  );
};

export default Certifications;
