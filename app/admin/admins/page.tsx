'use client';

import React, { useEffect, useState } from 'react';
import AdminLayout from '@/components/Admin/AdminLayout';

interface AdminRecord {
  id: string;
  email: string;
  fullName: string;
  role: 'superadmin' | 'admin';
  phone: string;
  createdAt: string;
}

export default function AdminManagersPage() {
  const [admins, setAdmins] = useState<AdminRecord[]>([]);
  const [maxAdmins, setMaxAdmins] = useState<number>(3);
  const [currentAdminId, setCurrentAdminId] = useState<string | null>(null);
  const [serverKeyAvailable, setServerKeyAvailable] = useState<boolean>(true);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    role: 'superadmin' as 'superadmin' | 'admin',
  });

  const loadAdmins = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admins', { cache: 'no-store' });
      const json = await res.json();
      if (json?.success && Array.isArray(json.data)) {
        setAdmins(json.data);
        setCurrentAdminId(json.currentAdminId || null);
        setServerKeyAvailable(Boolean(json.serverKeyAvailable));
        if (typeof json.maxAdmins === 'number' && json.maxAdmins > 0) {
          setMaxAdmins(json.maxAdmins);
        }
      }
    } catch (err) {
      console.error('Failed to load admins:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdmins();
  }, []);

  const limitReached = admins.length >= maxAdmins;
  const remainingSlots = Math.max(0, maxAdmins - admins.length);
  const formDisabled = submitting || !serverKeyAvailable || limitReached;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (limitReached) {
      setMessage({
        type: 'error',
        text: `সর্বোচ্চ ${maxAdmins}টি সুপার অ্যাডমিন অ্যাকাউন্ট তৈরি করা যাবে। নতুন অ্যাডমিন যোগ করতে হলে আগে একটি পুরোনো অ্যাডমিন মুছে ফেলুন।`,
      });
      return;
    }

    if (form.password.length < 6) {
      setMessage({ type: 'error', text: 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/admins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const json = await res.json();

      if (!res.ok || !json?.success) {
        setMessage({ type: 'error', text: json?.error || 'সুপার অ্যাডমিন তৈরি ব্যর্থ হয়েছে।' });
        setSubmitting(false);
        return;
      }

      setAdmins((prev) => [...prev, json.data]);
      setMessage({
        type: 'success',
        text: `নতুন ${json.data.role === 'superadmin' ? 'সুপার অ্যাডমিন' : 'অ্যাডমিন'} (${json.data.email}) সফলভাবে তৈরি হয়েছে! এখন /admin/login থেকে লগইন করতে পারবেন।`,
      });
      setForm({
        fullName: '',
        email: '',
        password: '',
        phone: '',
        role: 'superadmin',
      });
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.message || 'নেটওয়ার্ক সমস্যা হয়েছে।' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (admin: AdminRecord) => {
    if (!confirm(`আপনি কি "${admin.fullName}" (${admin.email})-কে অ্যাডমিন তালিকা থেকে মুছে ফেলতে চান?`)) {
      return;
    }

    setMessage(null);
    try {
      const res = await fetch(`/api/admins?id=${encodeURIComponent(admin.id)}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setMessage({ type: 'error', text: json?.error || 'মুছতে সমস্যা হয়েছে।' });
        return;
      }
      setAdmins((prev) => prev.filter((a) => a.id !== admin.id));
      setMessage({ type: 'success', text: `"${admin.email}" সফলভাবে মুছে ফেলা হয়েছে।` });
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.message || 'নেটওয়ার্ক সমস্যা হয়েছে।' });
    }
  };

  return (
    <AdminLayout
      title="সুপার অ্যাডমিন ব্যবস্থাপনা"
      subtitle={`সর্বোচ্চ ${maxAdmins}টি সুপার অ্যাডমিন অ্যাকাউন্ট যুক্ত ও পরিচালনা করুন`}
    >
      {limitReached && (
        <div
          style={{
            background: '#fef2f2',
            border: '1px solid #ef4444',
            color: '#991b1b',
            padding: '12px 16px',
            borderRadius: '10px',
            marginBottom: '18px',
            fontSize: '0.88rem',
            fontWeight: 600,
          }}
        >
          <i className="fas fa-ban" style={{ marginRight: '8px', color: '#dc2626' }}></i>
          সর্বোচ্চ সীমা ({admins.length}/{maxAdmins}) পূর্ণ হয়েছে! নতুন অ্যাডমিন তৈরি করতে হলে নিচের তালিকা থেকে একটি পুরোনো অ্যাডমিন মুছে ফেলুন।
        </div>
      )}

      {!serverKeyAvailable && (
        <div
          style={{
            background: '#fffbeb',
            border: '1px solid #f59e0b',
            color: '#92400e',
            padding: '12px 16px',
            borderRadius: '10px',
            marginBottom: '18px',
            fontSize: '0.86rem',
          }}
        >
          <i className="fas fa-info-circle" style={{ marginRight: '8px', color: '#d97706' }}></i>
          স্থানীয় (localhost) পরিবেশে সার্ভার কি না থাকায় নতুন অ্যাডমিন তৈরির বাটনটি লাইভ{' '}
          <strong>Vercel ওয়েবসাইট (/admin/admins)</strong> থেকে ব্যবহার করুন — সেখানে এটি স্বয়ংক্রিয়ভাবে কাজ করবে।
        </div>
      )}

      {message && (
        <div
          style={{
            background: message.type === 'success' ? '#dcfce7' : '#fee2e2',
            color: message.type === 'success' ? '#15803d' : '#b91c1c',
            border: `1px solid ${message.type === 'success' ? '#86efac' : '#fca5a5'}`,
            padding: '12px 16px',
            borderRadius: '10px',
            marginBottom: '18px',
            fontSize: '0.88rem',
            fontWeight: 600,
          }}
        >
          <i
            className={message.type === 'success' ? 'fas fa-check-circle' : 'fas fa-exclamation-circle'}
            style={{ marginRight: '8px' }}
          ></i>
          {message.text}
        </div>
      )}

      {/* Add New Super Admin Form */}
      <div className="admin-card" style={{ marginBottom: '24px' }}>
        <div className="admin-card-header">
          <div className="admin-card-title">
            <i className="fas fa-user-shield" style={{ color: '#ea2027' }}></i> নতুন সুপার অ্যাডমিন যুক্ত করুন
          </div>
          <span
            className="admin-badge"
            style={{
              background: limitReached ? '#fee2e2' : '#dcfce7',
              color: limitReached ? '#b91c1c' : '#15803d',
              fontSize: '0.8rem',
              padding: '5px 12px',
            }}
          >
            {admins.length} / {maxAdmins} ব্যবহৃত ({limitReached ? 'পূর্ণ' : `${remainingSlots}টি খালি`})
          </span>
        </div>
        <div className="admin-card-body">
          <form onSubmit={handleSubmit}>
            <fieldset disabled={formDisabled} style={{ border: 'none', padding: 0, margin: 0, opacity: limitReached ? 0.6 : 1 }}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">
                  পূর্ণ নাম <span style={{ color: 'red' }}>*</span>
                </label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="যেমন: মো: আবুল বশার"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  ইমেইল ঠিকানা <span style={{ color: 'red' }}>*</span>
                </label>
                <input
                  type="email"
                  className="form-control"
                  placeholder="newadmin@gmail.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                  autoComplete="off"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">
                  পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর) <span style={{ color: 'red' }}>*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="form-control"
                    placeholder="শক্তিশালী পাসওয়ার্ড লিখুন"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    style={{ paddingRight: '36px' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute',
                      right: '10px',
                      top: '10px',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#64748b',
                    }}
                    aria-label="Toggle password visibility"
                  >
                    <i className={showPassword ? 'far fa-eye-slash' : 'far fa-eye'}></i>
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">মোবাইল নম্বর (ঐচ্ছিক)</label>
                <input
                  type="tel"
                  className="form-control"
                  placeholder="017XXXXXXXX"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group" style={{ width: '100%', maxWidth: '280px', marginBottom: '18px' }}>
              <label className="form-label">অ্যাডমিন ভূমিকা (Role)</label>
              <select
                className="form-control"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value as 'superadmin' | 'admin' })}
              >
                <option value="superadmin">সুপার অ্যাডমিন (Super Admin)</option>
                <option value="admin">অ্যাডমিন (Admin)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={formDisabled}
              className="btn-admin-primary"
              style={{ opacity: formDisabled ? 0.65 : 1, cursor: formDisabled ? 'not-allowed' : 'pointer' }}
            >
              {submitting ? (
                <>
                  <i className="fas fa-spinner fa-spin"></i> তৈরি হচ্ছে...
                </>
              ) : limitReached ? (
                <>
                  <i className="fas fa-lock"></i> সর্বোচ্চ সীমা পূর্ণ ({admins.length}/{maxAdmins})
                </>
              ) : (
                <>
                  <i className="fas fa-user-plus"></i> সুপার অ্যাডমিন তৈরি করুন
                </>
              )}
            </button>
            </fieldset>
          </form>
        </div>
      </div>

      {/* Existing Admins List */}
      <div className="admin-card">
        <div className="admin-card-header">
          <div className="admin-card-title">
            <i className="fas fa-users-cog" style={{ color: '#0284c7' }}></i> বর্তমান অ্যাডমিন তালিকা ({admins.length}/{maxAdmins})
          </div>
        </div>

        <div className="admin-table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>নাম</th>
                <th>ইমেইল</th>
                <th>ভূমিকা</th>
                <th>মোবাইল</th>
                <th style={{ width: '110px', textAlign: 'center' }}>অ্যাকশন</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                    <i className="fas fa-spinner fa-spin" style={{ marginRight: '8px' }}></i> লোড হচ্ছে...
                  </td>
                </tr>
              ) : admins.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                    কোনো অ্যাডমিন পাওয়া যায়নি।
                  </td>
                </tr>
              ) : (
                admins.map((admin) => {
                  const isSelf = currentAdminId === admin.id;
                  return (
                    <tr key={admin.id}>
                      <td>
                        <div style={{ fontWeight: 600, color: '#0f172a' }}>
                          {admin.fullName}{' '}
                          {isSelf && (
                            <span
                              style={{
                                marginLeft: '6px',
                                background: '#dcfce7',
                                color: '#15803d',
                                fontSize: '0.7rem',
                                padding: '2px 7px',
                                borderRadius: '10px',
                                fontWeight: 700,
                              }}
                            >
                              আপনি
                            </span>
                          )}
                        </div>
                      </td>
                      <td style={{ color: '#334155' }}>{admin.email}</td>
                      <td>
                        <span
                          className="admin-badge"
                          style={{
                            background: admin.role === 'superadmin' ? '#fee2e2' : '#dbeafe',
                            color: admin.role === 'superadmin' ? '#dc2626' : '#1d4ed8',
                          }}
                        >
                          {admin.role === 'superadmin' ? 'SUPER ADMIN' : 'ADMIN'}
                        </span>
                      </td>
                      <td style={{ color: '#475569' }}>{admin.phone || '—'}</td>
                      <td style={{ textAlign: 'center' }}>
                        <button
                          type="button"
                          onClick={() => handleDelete(admin)}
                          disabled={isSelf || !serverKeyAvailable}
                          className="btn-action-icon btn-action-delete"
                          title={isSelf ? 'নিজের অ্যাকাউন্ট মুছা যাবে না' : 'মুছে ফেলুন'}
                          style={{ opacity: isSelf || !serverKeyAvailable ? 0.4 : 1 }}
                        >
                          <i className="fas fa-trash-alt"></i>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}

