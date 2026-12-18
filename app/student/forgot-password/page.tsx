'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useSchool } from '@/context/SchoolContext';
import { createClient } from '@/lib/supabase/client';

function ForgotPasswordForm() {
  const searchParams = useSearchParams();
  const { schoolInfo } = useSchool();

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (searchParams.get('error') === 'invalid_link') {
      setError('রিসেট লিঙ্কটি মেয়াদোত্তীর্ণ বা অবৈধ। অনুগ্রহ করে নতুন রিসেট লিঙ্ক নিন।');
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const supabase = createClient();
      const redirectTo = `${window.location.origin}/auth/callback?next=/student/reset-password`;
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        email.trim().toLowerCase(),
        { redirectTo }
      );

      if (resetError) {
        const raw = (resetError.message || '').toLowerCase();
        if (raw.includes('rate limit') || raw.includes('too many')) {
          setError(
            'ইমেইল পাঠানোর সীমা অতিক্রম হয়েছে (Supabase Free Tier limit)। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।'
          );
        } else {
          setError(resetError.message || 'রিসেট লিঙ্ক পাঠাতে সমস্যা হয়েছে।');
        }
        setLoading(false);
        return;
      }

      setSuccessMsg(
        'আপনার ইমেইলে পাসওয়ার্ড রিসেট লিঙ্ক পাঠানো হয়েছে! ইনবক্স (এবং Spam ফোল্ডার) চেক করে লিঙ্কে ক্লিক করুন।'
      );
      setLoading(false);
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
          <p style={{ color: '#ea2027', fontSize: '0.9rem', fontWeight: 600, margin: '4px 0 0 0' }}>
            <i className="fas fa-key" style={{ marginRight: '6px' }}></i>
            পাসওয়ার্ড রিসেট (Forgot Password)
          </p>
        </div>

        <div
          style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            padding: '10px 14px',
            marginBottom: '18px',
            fontSize: '0.82rem',
            color: '#475569',
          }}
        >
          আপনার নিবন্ধিত শিক্ষার্থী ইমেইল ঠিকানা লিখুন। আমরা পাসওয়ার্ড পরিবর্তনের একটি নিরাপদ লিঙ্ক পাঠাবো।
        </div>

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
              fontSize: '0.85rem',
              marginBottom: '16px',
              lineHeight: 1.5,
            }}
          >
            <i className="fas fa-check-circle" style={{ marginRight: '6px' }}></i>
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '0.86rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
              নিবন্ধিত ইমেইল ঠিকানা
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type="email"
                className="form-control"
                placeholder="student@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                style={{ paddingLeft: '36px' }}
              />
              <i className="fas fa-envelope" style={{ position: 'absolute', left: '12px', top: '12px', color: '#94a3b8' }}></i>
            </div>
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
                <i className="fas fa-spinner fa-spin"></i> পাঠানো হচ্ছে...
              </>
            ) : (
              <>
                <i className="fas fa-paper-plane"></i> রিসেট লিঙ্ক পাঠান
              </>
            )}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '20px', borderTop: '1px solid #e2e8f0', paddingTop: '14px' }}>
          <Link href="/student/login" style={{ color: '#0284c7', fontSize: '0.86rem', fontWeight: 600 }}>
            <i className="fas fa-arrow-left"></i> লগইন পেজে ফিরে যান
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <Suspense
      fallback={
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f172a', color: '#fff' }}>
          লোড হচ্ছে...
        </div>
      }
    >
      <ForgotPasswordForm />
    </Suspense>
  );
}

