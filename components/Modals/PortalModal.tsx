'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSchool } from '@/context/SchoolContext';
import { createClient } from '@/lib/supabase/client';

export default function PortalModal() {
  const { modal, closeModal, loginUser } = useSchool();
  const router = useRouter();

  const [role, setRole] = useState<'student' | 'teacher' | 'superadmin'>('superadmin');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  if (modal.type !== 'portal') return null;

  const handleRoleChange = (newRole: 'student' | 'teacher' | 'superadmin') => {
    setRole(newRole);
    setMessage('');
    if (newRole === 'superadmin') {
      setUsername('');
      setPassword('');
    } else if (newRole === 'teacher') {
      setUsername('teacher01');
      setPassword('123456');
    } else {
      setUsername('105699');
      setPassword('123456');
    }
  };

  const handleAutoFillDemo = () => {
    if (role === 'teacher') {
      setUsername('teacher01');
      setPassword('123456');
      setMessage('ডেমো ক্রেডেনশিয়াল পূরণ করা হয়েছে');
    } else if (role === 'student') {
      setUsername('105699');
      setPassword('123456');
      setMessage('ডেমো ক্রেডেনশিয়াল পূরণ করা হয়েছে');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (role === 'superadmin') {
      setLoading(true);
      setMessage('');
      try {
        const supabase = createClient();
        const { data, error } = await supabase.auth.signInWithPassword({
          email: username.trim(),
          password,
        });
        if (error || !data.user) {
          setMessage('ভুল অ্যাডমিন ইমেইল বা পাসওয়ার্ড!');
          setLoading(false);
          return;
        }
        if (data.user.app_metadata?.role !== 'admin') {
          await supabase.auth.signOut();
          setMessage('ভুল অ্যাডমিন অনুমতি! এই অ্যাকাউন্টের অ্যাডমিন অ্যাক্সেস নেই।');
          setLoading(false);
          return;
        }
        loginUser('superadmin', data.user.email || username.trim(), 'সুপার অ্যাডমিনিস্ট্রেটর');
        closeModal();
        router.push('/admin');
        router.refresh();
      } catch {
        setMessage('ভুল: লগইন করতে সমস্যা হয়েছে।');
      } finally {
        setLoading(false);
      }
    } else if (role === 'teacher') {
      loginUser('teacher', username, 'মো: খোরশেদ আলম (সহকারী শিক্ষক)');
      setMessage('শিক্ষক পোর্টাল লগইন সফল হয়েছে!');
      setTimeout(() => closeModal(), 1200);
    } else {
      loginUser('student', username, 'তানভীর আহমেদ (১০ম শ্রেণি)');
      setMessage('শিক্ষার্থী পোর্টাল লগইন সফল হয়েছে!');
      setTimeout(() => closeModal(), 1200);
    }
  };

  return (
    <div className="modal-backdrop active" onClick={closeModal}>
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
        <div className="modal-header">
          <div className="modal-title">
            <i className="fas fa-user-lock"></i> পোর্টাল লগইন প্যানেল
          </div>
          <button className="modal-close-btn" onClick={closeModal} aria-label="Close Modal">
            &times;
          </button>
        </div>

        <div className="modal-body">
          {/* Role Switching Tabs */}
          <div className="portal-role-tabs">
            <button
              type="button"
              className={`portal-role-tab ${role === 'superadmin' ? 'active' : ''}`}
              onClick={() => handleRoleChange('superadmin')}
            >
              <i className="fas fa-user-shield"></i> সুপার অ্যাডমিন
            </button>
            <button
              type="button"
              className={`portal-role-tab ${role === 'teacher' ? 'active' : ''}`}
              onClick={() => handleRoleChange('teacher')}
            >
              <i className="fas fa-chalkboard-teacher"></i> শিক্ষক
            </button>
            <button
              type="button"
              className={`portal-role-tab ${role === 'student' ? 'active' : ''}`}
              onClick={() => handleRoleChange('student')}
            >
              <i className="fas fa-user-graduate"></i> শিক্ষার্থী
            </button>
          </div>

          {/* Demo Credentials Quick Fill Box (teacher/student only) */}
          {role !== 'superadmin' && (
            <div className="demo-credentials-box">
              <div className="demo-title">
                <span>
                  <i className="fas fa-key" style={{ color: 'var(--accent-gold)' }}></i> পরীক্ষামূলক ডেমো লগইন:
                </span>
                <button type="button" className="btn-fill-demo" onClick={handleAutoFillDemo}>
                  <i className="fas fa-magic"></i> ডেমো পূরণ করুন
                </button>
              </div>
              <div id="demoHintText" style={{ color: 'var(--text-muted)' }}>
                আইডি:{' '}
                <strong style={{ color: 'var(--navy-slate)' }}>
                  {role === 'teacher' ? 'teacher01' : '105699'}
                </strong>{' '}
                | পাসওয়ার্ড:{' '}
                <strong style={{ color: 'var(--navy-slate)' }}>123456</strong>
              </div>
            </div>
          )}

          {message && (
            <div
              style={{
                padding: '10px 14px',
                borderRadius: '6px',
                fontSize: '0.85rem',
                marginBottom: '14px',
                background: message.includes('ভুল') ? '#fee2e2' : '#dcfce7',
                color: message.includes('ভুল') ? '#dc2626' : '#15803d',
              }}
            >
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">
                {role === 'superadmin' ? 'অ্যাডমিন ইমেইল' : role === 'teacher' ? 'শিক্ষক আইডি' : 'রোল নম্বর / স্টুডেন্ট আইডি'}
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={role === 'superadmin' ? 'email' : 'text'}
                  className="form-control"
                  placeholder={role === 'superadmin' ? 'admin@example.com' : 'যেমন: 105699'}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  style={{ paddingLeft: '36px' }}
                />
                <i
                  className="fas fa-user"
                  style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-light)' }}
                ></i>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">পাসওয়ার্ড</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-control"
                  placeholder="পাসওয়ার্ড লিখুন"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  style={{ paddingLeft: '36px', paddingRight: '36px' }}
                />
                <i
                  className="fas fa-lock"
                  style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-light)' }}
                ></i>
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
                    color: 'var(--text-muted)',
                  }}
                  title="Show/Hide Password"
                >
                  <i className={showPassword ? 'far fa-eye-slash' : 'far fa-eye'}></i>
                </button>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '0.82rem',
                marginBottom: '18px',
              }}
            >
              <label style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <input type="checkbox" defaultChecked /> মনে রাখুন
              </label>
              <span style={{ color: 'var(--primary-red)', fontSize: '0.8rem' }}>
                সহায়তা: +880 1712-345678
              </span>
            </div>

            <button
              type="submit"
              className="btn-primary-red"
              style={{ width: '100%', justifyContent: 'center', padding: '12px' }}
            >
              <i className="fas fa-sign-in-alt"></i>{' '}
              {role === 'superadmin' ? 'সুপার অ্যাডমিন ড্যাশবোর্ডে প্রবেশ করুন' : 'লগইন করুন'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
