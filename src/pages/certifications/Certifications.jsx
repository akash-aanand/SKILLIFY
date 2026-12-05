import React, { useState, useEffect } from 'react';
import {
  StatCard, Card, StatusPill, ProgressBar
} from '../../components/ui/Cards';
import {
  Plus, Search, Filter,
  Trash2, Edit2, ExternalLink,
  Calendar, FileText, Upload,
  AlertCircle, Award, Clock
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { certificationService } from '../../services/api';
import { calculateCertStatus, formatDate, getDaysRemainingText } from '../../utils/helpers';
import { Modal, ConfirmDialog } from '../../components/ui/Modal';
import { Input, Select, Button, FileUpload } from '../../components/ui/FormInputs';
import toast from 'react-hot-toast';

const Certifications = () => {
  const { user } = useAuth();
  const [certs, setCerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedCert, setSelectedCert] = useState(null);
  const [viewMode, setViewMode] = useState('grid');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [isSaving, setIsSaving] = useState(false);
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadFileName, setUploadFileName] = useState('');

  useEffect(() => {
    loadCerts();
  }, [user.id]);

  const loadCerts = async () => {
    setLoading(true);
    try {
      const data = await certificationService.getCertifications(user.id);
      setCerts(data);
    } catch (err) {
      toast.error('Failed to load certifications');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await certificationService.deleteCertification(selectedCert.id);
      toast.success('Certification deleted');
      setIsDeleteModalOpen(false);
      loadCerts();
    } catch (err) {
      toast.error('Delete failed');
    }
  };

  const handleSaveCert = async (e) => {
    e.preventDefault();
    const form = e.target;
    const certData = {
      name: form.elements['certName'].value.trim(),
      issuingOrganisation: form.elements['certOrg'].value.trim(),
      issueDate: form.elements['issueDate'].value,
      expiryDate: form.elements['expiryDate'].value,
      credentialId: form.elements['credentialId'].value.trim(),
      proofFile: uploadFile
    };

    if (!certData.name || !certData.issuingOrganisation || !certData.issueDate || !certData.expiryDate) {
      toast.error('Please fill all required fields');
      return;
    }
    if (new Date(certData.expiryDate) < new Date(certData.issueDate)) {
      toast.error('Expiry date must be after issue date');
      return;
    }

    setIsSaving(true);
    try {
      if (selectedCert) {
        await certificationService.updateCertification(selectedCert.id, certData);
        toast.success('Certification updated successfully!');
      } else {
        await certificationService.addCertification(certData);
        toast.success('Certification added successfully!');
      }
      setIsAddModalOpen(false);
      setSelectedCert(null);
      setUploadFile(null);
      setUploadFileName('');
      loadCerts();
    } catch (err) {
      toast.error('Failed to save certification');
    } finally {
      setIsSaving(false);
    }
  };

  const filteredCerts = certs.filter(c => {
    const { status } = calculateCertStatus(c.expiryDate);
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         c.issuingOrganisation.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'All' || status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const expiringCount = certs.filter(c => calculateCertStatus(c.expiryDate).status === 'Expiring Soon').length;
  const expiredCount = certs.filter(c => calculateCertStatus(c.expiryDate).status === 'Expired').length;

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-ink">Certifications</h1>
          <p className="text-muted mt-1">Manage and track your professional credentials.</p>
        </div>
        <Button onClick={() => setIsAddModalOpen(true)} className="gap-2">
          <Plus className="w-4 h-4" /> Add Certification
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Total" value={certs.length} icon={Award} />
        <StatCard title="Expiring Soon" value={expiringCount} icon={AlertCircle} statusColor="warning" />
        <StatCard title="Expired" value={expiredCount} icon={AlertCircle} statusColor="danger" />
      </div>

      <Card>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex flex-1 items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
              <input
                type="text"
                placeholder="Search certifications..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-border rounded-lg text-sm focus:ring-1 focus:ring-primary-500 outline-none"
              />
            </div>
            <Select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-40 py-2"
              options={['All', 'Active', 'Expiring Soon', 'Expired']}
            />
          </div>
          <div className="flex bg-page p-1 rounded-lg border border-border">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md transition-all ${viewMode === 'grid' ? 'bg-white shadow-sm text-primary-600' : 'text-muted'}`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-white shadow-sm text-primary-600' : 'text-muted'}`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
            </button>
          </div>
        </div>

        {filteredCerts.length === 0 ? (
          <div className="py-20 text-center">
            <Award className="w-16 h-16 text-gray-200 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-ink">No certifications found</h3>
            <p className="text-muted mt-1 max-w-xs mx-auto">Try adjusting your search or filters to find what you're looking for.</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCerts.map(cert => {
              const { label, color, daysRemaining } = calculateCertStatus(cert.expiryDate);
              return (
                <div key={cert.id} className="group p-5 border border-border rounded-xl hover:border-primary-500 transition-all bg-white relative">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-primary-50 rounded-xl text-primary-600 group-hover:bg-primary-600 group-hover:text-white transition-colors">
                      <Award className="w-6 h-6" />
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <StatusPill status={label} variant={color} />
                    </div>
                  </div>

                  <h4 className="text-base font-bold text-ink group-hover:text-primary-700 transition-colors">{cert.name}</h4>
                  <p className="text-xs text-muted font-medium mt-1">{cert.issuingOrganisation}</p>

                  <div className="mt-6 space-y-3">
                    <div className="flex items-center gap-2 text-xs text-muted">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Issued: {formatDate(cert.issueDate)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-semibold">
                      <Clock className={`w-3.5 h-3.5 ${color === 'danger' ? 'text-status-danger' : color === 'warning' ? 'text-status-warning' : 'text-emerald-600'}`} />
                      <span className={color === 'danger' ? 'text-status-danger' : color === 'warning' ? 'text-status-warning' : 'text-emerald-600'}>
                        {getDaysRemainingText(daysRemaining)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-border flex items-center justify-between">
                    <button className="text-xs font-bold text-primary-600 hover:underline flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5" /> View Proof
                    </button>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => { setSelectedCert(cert); setIsAddModalOpen(true); }} className="p-1.5 hover:bg-page rounded-lg text-muted hover:text-primary-600"><Edit2 className="w-4 h-4" /></button>
                      <button onClick={() => { setSelectedCert(cert); setIsDeleteModalOpen(true); }} className="p-1.5 hover:bg-rose-50 rounded-lg text-muted hover:text-status-danger"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="overflow-x-auto">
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
                {filteredCerts.map(cert => {
                  const { label, color } = calculateCertStatus(cert.expiryDate);
                  return (
                    <tr key={cert.id} className="hover:bg-page transition-colors group">
                      <td className="px-6 py-4">
                        <span className="text-sm font-bold text-ink">{cert.name}</span>
                        <p className="text-[10px] text-muted mt-0.5">ID: {cert.credentialId}</p>
                      </td>
                      <td className="px-6 py-4 text-sm text-muted">{cert.issuingOrganisation}</td>
                      <td className="px-6 py-4 text-sm text-muted">{formatDate(cert.issueDate)}</td>
                      <td className="px-6 py-4 text-sm text-muted">{formatDate(cert.expiryDate)}</td>
                      <td className="px-6 py-4"><StatusPill status={label} variant={color} /></td>
                      <td className="px-6 py-4 text-right">
                         <div className="flex items-center justify-end gap-2">
                           <button className="p-1.5 hover:bg-primary-50 rounded-lg text-primary-600"><ExternalLink className="w-4 h-4" /></button>
                           <button onClick={() => { setSelectedCert(cert); setIsDeleteModalOpen(true); }} className="p-1.5 hover:bg-rose-50 rounded-lg text-status-danger"><Trash2 className="w-4 h-4" /></button>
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
        onClose={() => { setIsAddModalOpen(false); setSelectedCert(null); }}
        title={selectedCert ? 'Edit Certification' : 'Add New Certification'}
      >
        <form className="space-y-4" onSubmit={handleSaveCert}>
          <Input label="Certification Name" placeholder="e.g. AWS Solutions Architect" defaultValue={selectedCert?.name} name="certName" />
          <Input label="Issuing Organisation" placeholder="e.g. Amazon Web Services" defaultValue={selectedCert?.issuingOrganisation} name="certOrg" />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Issue Date" type="date" defaultValue={selectedCert?.issueDate} name="issueDate" />
            <Input label="Expiry Date" type="date" defaultValue={selectedCert?.expiryDate} name="expiryDate" />
          </div>
          <Input label="Credential ID" placeholder="e.g. AWS-123456" defaultValue={selectedCert?.credentialId} name="credentialId" />

          <FileUpload
            label="Upload Proof (PDF/PNG/JPG)"
            accept="application/pdf,image/*"
            maxSizeMB={5}
            onChange={(e) => {
              const file = e.target.files?.[0];
              setUploadFile(file);
              setUploadFileName(file ? file.name : '');
            }}
            className="mb-4"
          />
          {uploadFileName && (
            <div className="flex items-center gap-2 p-3 bg-primary-50 rounded-lg text-primary-700 text-sm font-medium border border-primary-100 mb-4">
              <Upload className="w-4 h-4" />
              <span>Attached: {uploadFileName}</span>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <button type="button" onClick={() => setIsAddModalOpen(false)} className="px-4 py-2 border border-border rounded-lg text-sm font-medium hover:bg-page transition-colors">Cancel</button>
            <Button type="submit" variant="primary" className="px-6" loading={isSaving}>
              {isSaving ? 'Saving...' : (selectedCert ? 'Update Certification' : 'Add Certification')}
            </Button>
          </div>
        </form>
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
