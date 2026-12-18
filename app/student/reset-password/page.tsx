'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSchool } from '@/context/SchoolContext';
import { createClient } from '@/lib/supabase/client';

export default function ResetPasswordPage() {
  const router = useRouter();
  const { schoolInfo } = useSchool();

  const [checkingSession, setCheckingSession] = useState(true);
  const [hasValidSession, setHasValidSession] = useState(false);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    const supabase = createClient();

    // Listen for hash-based PASSWORD_RECOVERY event as well as cookie-based PKCE session
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' || session?.user) {
        setHasValidSession(true);
        setCheckingSession(false);
      }
    });

    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        setHasValidSession(true);
      }
      setCheckingSession(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (newPassword.length < 6) {
      setError('নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('দুটি পাসওয়ার্ড এক নয়! অনুগ্রহ করে একই পাসওয়ার্ড লিখুন।');
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) {
        setError(updateError.message || 'পাসওয়ার্ড পরিবর্তন ব্যর্থ হয়েছে।');
        setLoading(false);
        return;
      }

      setSuccessMsg('পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে! ড্যাশবোর্ডে নিয়ে যাওয়া হচ্ছে...');
      setTimeout(() => {
        router.push('/student');
        router.refresh();
      }, 1400);
    } catch (err: any) {
      setError(err?.message || 'নেটওয়ার্ক সমস্যা হয়েছে।');
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%)',
        padding: '20px',
        fontFamily: "'Hind Siliguri', 'Poppins', sans-serif",
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '440px',
          background: '#ffffff',
          borderRadius: '16px',
          padding: '36px',
          boxShadow: '0 20px 45px rgba(0, 0, 0, 0.28)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '22px' }}>
          <img
            src="/assets/images/kbss_logo.png"
            alt="KBSS Logo"
            style={{ width: '60px', height: '60px', margin: '0 auto 10px', objectFit: 'contain' }}
          />
          <h2 style={{ fontSize: '1.25rem', color: '#0f172a', margin: 0, fontWeight: 700 }}>
            {schoolInfo.schoolNameBn}
          </h2>
          <p style={{ color: '#0284c7', fontSize: '0.9rem', fontWeight: 600, margin: '4px 0 0 0' }}>
            <i className="fas fa-lock" style={{ marginRight: '6px' }}></i>
            নতুন পাসওয়ার্ড সেট করুন
          </p>
        </div>

        {checkingSession ? (
          <div style={{ textAlign: 'center', padding: '24px', color: '#475569' }}>
            <i className="fas fa-spinner fa-spin" style={{ fontSize: '1.6rem', color: '#ea2027', marginBottom: '8px' }}></i>
            <div>লিঙ্ক যাচাই করা হচ্ছে...</div>
          </div>
        ) : !hasValidSession ? (
          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                background: '#fee2e2',
                color: '#dc2626',
                padding: '12px 14px',
                borderRadius: '8px',
                fontSize: '0.86rem',
                marginBottom: '18px',
              }}
            >
              রিসেট লিঙ্কটি মেয়াদোত্তীর্ণ বা অবৈধ। অনুগ্রহ করে আবার নতুন রিসেট লিঙ্ক নিন।
            </div>
            <Link href="/student/forgot-password" className="btn-primary-red" style={{ width: '100%', justifyContent: 'center' }}>
              নতুন রিসেট লিঙ্ক নিন
            </Link>
          </div>
        ) : (
          <>
            {error && (
              <div
                style={{
                  background: '#fee2e2',
                  color: '#dc2626',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  fontSize: '0.84rem',
                  marginBottom: '16px',
                }}
              >
                <i className="fas fa-exclamation-circle" style={{ marginRight: '6px' }}></i>
                {error}
              </div>
            )}

            {successMsg && (
              <div
                style={{
                  background: '#dcfce7',
                  color: '#15803d',
                  padding: '12px 14px',
                  borderRadius: '8px',
                  fontSize: '0.86rem',
                  marginBottom: '16px',
                }}
              >
                <i className="fas fa-check-circle" style={{ marginRight: '6px' }}></i>
                {successMsg}
              </div>
            )}

            <form onSubmit={handleUpdatePassword}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '0.86rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="form-control"
                    placeholder="নতুন পাসওয়ার্ড লিখুন"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    style={{ paddingLeft: '36px', paddingRight: '36px' }}
                  />
                  <i className="fas fa-lock" style={{ position: 'absolute', left: '12px', top: '12px', color: '#94a3b8' }}></i>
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
                  >
                    <i className={showPassword ? 'far fa-eye-slash' : 'far fa-eye'}></i>
                  </button>
                </div>
              </div>

              <div style={{ marginBottom: '22px' }}>
                <label style={{ display: 'block', fontSize: '0.86rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                  নতুন পাসওয়ার্ড নিশ্চিত করুন
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-control"
                  placeholder="আবার একই পাসওয়ার্ড লিখুন"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={6}
                  autoComplete="new-password"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary-red"
                style={{
                  width: '100%',
                  justifyContent: 'center',
                  padding: '12px',
                  fontSize: '0.95rem',
                  opacity: loading ? 0.75 : 1,
                }}
              >
                {loading ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i> পরিবর্তন হচ্ছে...
                  </>
                ) : (
                  <>
                    <i className="fas fa-check"></i> পাসওয়ার্ড সংরক্ষণ করুন
                  </>
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

