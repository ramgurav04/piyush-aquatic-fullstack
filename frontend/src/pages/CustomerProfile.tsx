import React, { useState } from 'react';
import { Save, UserRound } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export const CustomerProfile: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [businessName, setBusinessName] = useState(user?.businessName ?? '');
  const [businessDetails, setBusinessDetails] = useState(user?.businessDetails ?? '');
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      await updateProfile({ name: name.trim(), phone: phone.trim(), ...(user?.accountType === 'BUSINESS' ? { businessName: businessName.trim(), businessDetails: businessDetails.trim() } : {}) });
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2200);
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'Unable to save your profile.');
    } finally {
      setSaving(false);
    }
  };
  return <div className="portal-page"><div className="portal-page-title"><span className="eyebrow">YOUR ACCOUNT</span><h1>Profile settings</h1><p>Update your customer contact details.</p></div><form className="profile-card form-stack" onSubmit={handleSubmit}><div className="profile-heading"><span className="profile-avatar"><UserRound /></span><div><h2>{user?.accountType === 'BUSINESS' ? 'Business customer' : 'Individual customer'}</h2><p>{user?.email}</p></div></div><label className="field-label">Full name<input required maxLength={120} value={name} onChange={(event) => setName(event.target.value)} /></label><label className="field-label">Email address<input disabled value={user?.email ?? ''} /></label><label className="field-label">Phone number<input required type="tel" maxLength={40} value={phone} onChange={(event) => setPhone(event.target.value)} /></label>{user?.accountType === 'BUSINESS' && <><label className="field-label">Business name<input required maxLength={160} value={businessName} onChange={(event) => setBusinessName(event.target.value)} /></label><label className="field-label">Business details<textarea rows={3} maxLength={1000} value={businessDetails} onChange={(event) => setBusinessDetails(event.target.value)} /></label></>}{error && <p className="form-error" role="alert">{error}</p>}<button className="button button-primary profile-save" type="submit" disabled={saving}><Save size={16} />{saving ? 'Saving…' : saved ? 'Changes saved' : 'Save changes'}</button></form></div>;
};
