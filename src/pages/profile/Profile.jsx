import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Card, Button, ProgressBar } from '../../components/ui/Cards';
import { Input, Select, Textarea } from '../../components/ui/FormInputs';
import { Modal } from '../../components/ui/Modal';
import {
  User, Mail, Building, Calendar,
  Camera, Lock, CheckCircle2,
  ArrowRight, Eye, EyeOff
} from 'lucide-react';
import toast from 'react-hot-toast';
import { profileService } from '../../services/api';

const Profile = () => {
  const { user, updateProfileState } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar);
  const [formData, setFormData] = useState({
    name: user?.name,
    email: user?.email,
    designation: user?.designation,
    phone: '+91 98765 43210',
    location: 'Bhubaneswar, India'
  });
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    if (!isEditing && user) {
      setFormData({
        name: user.name,
        email: user.email,
        designation: user.designation,
        phone: formData.phone,
        location: formData.location
      });
    }
  }, [user, isEditing]);

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload a valid image file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be under 5MB');
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setAvatarPreview(objectUrl);
    setIsUploading(true);
    setUploadProgress(0);
    const progressInterval = setInterval(() => {
      setUploadProgress(prev => Math.min(prev + 20, 100));
    }, 120);
    setTimeout(() => {
      clearInterval(progressInterval);
      setUploadProgress(100);
      setIsUploading(false);
      profileService.updateProfile(user.id, { avatar: objectUrl });
      updateProfileState({ ...user, avatar: objectUrl });
      toast.success('Profile picture updated successfully!');
    }, 900);
  };

  const handleSave = async (e) => {
    if (e) e.preventDefault();
    if (!formData.name || !formData.email) {
      toast.error('Name and Email are required');
      return;
    }
    if (!formData.email.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }
    try {
      const updated = await profileService.updateProfile(user.id, formData);
      updateProfileState(updated);
      toast.success('Profile updated successfully!');
      setIsEditing(false);
    } catch (err) {
      toast.error('Failed to update profile. Please try again.');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    const { currentPassword, newPassword, confirmPassword } = passwordForm;

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error('All password fields are required');
      return;
    }
    if (newPassword.length < 8) {
      toast.error('New password must be at least 8 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('New password and confirm password do not match');
      return;
    }

    try {
      await profileService.updateProfile(user.id, { password: newPassword });
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setShowPasswordModal(false);
      toast.success('Password changed successfully!');
    } catch (err) {
      toast.error('Failed to change password. Please try again.');
    }
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">My Profile</h1>
          <p className="text-muted mt-1">Manage your personal information and account settings.</p>
        </div>
        <Button
          onClick={() => isEditing ? handleSave() : setIsEditing(true)}
          variant={isEditing ? 'primary' : 'secondary'}
          size="md"
          className="gap-2 min-w-[150px] justify-center"
        >
          {isEditing ? <CheckCircle2 className="w-4 h-4" /> : <User className="w-4 h-4" />}
          {isEditing ? 'Save Changes' : 'Edit Profile'}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <Card className="text-center">
            <div className="relative inline-block">
              <div className="relative">
                <img
                  src={avatarPreview}
                  alt={user?.name}
                  className="w-32 h-32 rounded-full border-4 border-primary-50 mx-auto object-cover shadow-lg"
                />
                {isUploading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm rounded-full">
                    <ProgressBar progress={uploadProgress} color="bg-white" className="h-1" />
                  </div>
                )}
              </div>
              <button
                type="button"
                aria-label="Upload profile avatar"
                onClick={() => document.getElementById('avatar-upload').click()}
                disabled={isUploading}
                className={`absolute bottom-1 right-1 p-2.5 rounded-full shadow-lg border border-border text-primary-600 hover:bg-primary-50 transition-all flex items-center justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${
                  isUploading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-primary-600 hover:text-white'
                }`}
              >
                <Camera className={`w-4 h-4 ${isUploading ? 'opacity-50' : ''}`} />
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </button>
            </div>
            <h3 className="text-xl font-bold text-ink mt-4">{user?.name}</h3>
            <p className="text-sm font-semibold text-primary-600">{user?.designation}</p>
            <p className="text-xs text-muted mt-1">Employee ID: {user?.id}</p>

            <div className="mt-8 pt-6 border-t border-border space-y-4 text-left">
              <div className="flex items-center gap-3 text-sm">
                <Mail className="w-4 h-4 text-muted" />
                <span className="text-ink truncate">{user?.email}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Building className="w-4 h-4 text-muted" />
                <span className="text-ink">{user?.department}</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Calendar className="w-4 h-4 text-muted" />
                <span className="text-ink text-xs">Joined {user?.joinedDate}</span>
              </div>
            </div>
          </Card>

          <Card title="Account Security">
            <div className="space-y-4">
              <p className="text-xs text-muted">Last password change: 3 months ago</p>
              <Button
                onClick={() => setShowPasswordModal(true)}
                variant="secondary"
                className="w-full gap-2 py-2"
              >
                <Lock className="w-4 h-4" /> Change Password
              </Button>
            </div>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSave}>
            <Card title="Personal Information">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Full Name"
                  value={formData.name}
                  disabled={!isEditing}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  error={!formData.name ? 'Name is required' : undefined}
                />
                <Input
                  label="Email Address"
                  value={formData.email}
                  disabled={!isEditing}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  error={!formData.email.includes('@') ? 'Invalid email format' : undefined}
                />
                <Input
                  label="Phone Number"
                  value={formData.phone}
                  disabled={!isEditing}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                />
                <Input
                  label="Office Location"
                  value={formData.location}
                  disabled={!isEditing}
                  onChange={(e) => setFormData({...formData, location: e.target.value})}
                />
              </div>
            </Card>

            <Card title="Work Details">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input label="Department" value={user?.department} disabled />
                <Input label="Reporting Manager" value={user?.manager} disabled />
                <Input label="Role" value={user?.role} disabled />
                <Input label="Joining Date" value={user?.joinedDate} disabled />
              </div>
              <p className="text-[10px] text-muted mt-6 italic">
                Note: Work details are managed by HR. Please contact support to request updates to these fields.
              </p>
            </Card>
          </form>
        </div>
      </div>

      {/* Change Password Modal */}
      <Modal
        isOpen={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
        title="Change Password"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleChangePassword} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-ink mb-1">Current Password</label>
            <div className="relative">
              <input
                type={showCurrentPassword ? 'text' : 'password'}
                className="w-full px-3.5 py-2 rounded-lg border text-sm text-ink bg-white border-border focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
                value={passwordForm.currentPassword}
                onChange={(e) => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
                placeholder="Enter current password"
              />
              <button
                type="button"
                aria-label={showCurrentPassword ? 'Hide current password' : 'Show current password'}
                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                className="absolute right-3 top-[10px] text-muted hover:text-ink rounded p-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
              >
                {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-ink mb-1">New Password</label>
            <div className="relative">
              <input
                type={showNewPassword ? 'text' : 'password'}
                className="w-full px-3.5 py-2 rounded-lg border text-sm text-ink bg-white border-border focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                placeholder="Enter new password (min 8 chars)"
              />
              <button
                type="button"
                aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="absolute right-3 top-[10px] text-muted hover:text-ink rounded p-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
              >
                {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-ink mb-1">Confirm New Password</label>
            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                className="w-full px-3.5 py-2 rounded-lg border text-sm text-ink bg-white border-border focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm({...passwordForm, confirmPassword: e.target.value})}
                placeholder="Confirm new password"
              />
              <button
                type="button"
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-[10px] text-muted hover:text-ink rounded p-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <p className="text-[10px] text-muted mt-2">
            Password must be at least 8 characters long and match exactly.
          </p>
          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <button
              type="button"
              onClick={() => setShowPasswordModal(false)}
              className="px-4 py-2 border border-border rounded-lg text-sm font-medium hover:bg-page transition-colors text-ink"
            >
              Cancel
            </button>
            <Button type="submit" variant="primary">
              Change Password
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Profile;
