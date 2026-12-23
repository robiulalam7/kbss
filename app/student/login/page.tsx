'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useSchool } from '@/context/SchoolContext';
import { createClient, markActiveTabSession } from '@/lib/supabase/client';

export default function StudentLoginPage() {
  const router = useRouter();
  const { schoolInfo } = useSchool();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const supabase = createClient();
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (authError || !data.user) {
        const raw = (authError?.message || '').toLowerCase();
        if (raw.includes('email not confirmed')) {
          setError(
            'আপনার ইমেইল এখনো নিশ্চিত (Confirm) করা হয়নি। ইমেইলের লিঙ্কে ক্লিক করুন অথবা Supabase Dashboard-এ "Confirm email" বন্ধ করে নিন।'
          );
        } else if (raw.includes('invalid login credentials')) {
          setError('ভুল ইমেইল বা পাসওয়ার্ড! অনুগ্রহ করে সঠিক তথ্য দিন।');
        } else {
          setError(authError?.message || 'ভুল ইমেইল বা পাসওয়ার্ড!');
        }
        setLoading(false);
        return;
      }

      // Keep admin and student logins separated
      if (data.user.app_metadata?.role === 'admin') {
        await supabase.auth.signOut();
        setError('এটি একটি সুপার অ্যাডমিন অ্যাকাউন্ট! অনুগ্রহ করে /admin/login থেকে অ্যাডমিন প্যানেলে প্রবেশ করুন।');
        setLoading(false);
        return;
      }

      markActiveTabSession();
      router.push('/student');
      router.refresh();
    } catch (err: any) {
      setError(err?.message || 'লগইন করতে সমস্যা হয়েছে।');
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
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <img
            src="/assets/images/kbss_logo.png"
            alt="KBSS Logo"
            style={{ width: '64px', height: '64px', margin: '0 auto 12px', objectFit: 'contain' }}
          />
          <h2 style={{ fontSize: '1.25rem', color: '#0f172a', margin: 0, fontWeight: 700 }}>
            {schoolInfo.schoolNameBn}
          </h2>
          <p style={{ color: '#0284c7', fontSize: '0.9rem', fontWeight: 600, margin: '4px 0 0 0' }}>
            <i className="fas fa-user-graduate" style={{ marginRight: '6px' }}></i>
            শিক্ষার্থী পোর্টাল লগইন
          </p>
        </div>

        <div
          style={{
            background: '#f0f9ff',
            border: '1px solid #bae6fd',
            borderRadius: '8px',
            padding: '10px 14px',
            marginBottom: '20px',
            fontSize: '0.82rem',
            color: '#0369a1',
          }}
        >
          লগইন করে আপনার <strong>ব্যক্তিগত মার্কশিট</strong> দেখুন এবং শিক্ষকদের দেওয়া{' '}
          <strong>স্টাডি রিসোর্স (PDF/DOC)</strong> ডাউনলোড করুন।
        </div>

        {error && (
          <div
            style={{
              background: '#fee2e2',
              color: '#dc2626',
              padding: '10px 14px',
              borderRadius: '8px',
              fontSize: '0.84rem',
              marginBottom: '18px',
            }}
          >
            <i className="fas fa-exclamation-circle" style={{ marginRight: '6px' }}></i>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '0.86rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
              ইমেইল ঠিকানা
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type="email"
                className="form-control"
                placeholder="student@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                style={{ paddingLeft: '36px' }}
              />
              <i className="fas fa-envelope" style={{ position: 'absolute', left: '12px', top: '12px', color: '#94a3b8' }}></i>
            </div>
          </div>

          <div style={{ marginBottom: '22px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <label style={{ fontSize: '0.86rem', fontWeight: 600, color: '#334155', margin: 0 }}>
                পাসওয়ার্ড
              </label>
              <Link
                href="/student/forgot-password"
                style={{ fontSize: '0.8rem', color: '#ea2027', fontWeight: 600 }}
              >
                পাসওয়ার্ড ভুলে গেছেন?
              </Link>
            </div>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                className="form-control"
                placeholder="আপনার পাসওয়ার্ড লিখুন"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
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
                aria-label="Toggle password visibility"
              >
                <i className={showPassword ? 'far fa-eye-slash' : 'far fa-eye'}></i>
              </button>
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
                <i className="fas fa-spinner fa-spin"></i> লগইন হচ্ছে...
              </>
            ) : (
              <>
                <i className="fas fa-sign-in-alt"></i> লগইন করুন
              </>
            )}
          </button>
        </form>

        <div
          style={{
            marginTop: '18px',
            textAlign: 'center',
            fontSize: '0.88rem',
            color: '#475569',
          }}
        >
          নতুন শিক্ষার্থী?{' '}
          <Link href="/student/register" style={{ color: '#ea2027', fontWeight: 700 }}>
            নতুন প্রোফাইল তৈরি করুন
          </Link>
        </div>

        <div style={{ textAlign: 'center', marginTop: '18px', borderTop: '1px solid #e2e8f0', paddingTop: '14px' }}>
          <Link href="/" style={{ color: '#0284c7', fontSize: '0.85rem', fontWeight: 500 }}>
            <i className="fas fa-arrow-left"></i> মূল ওয়েবসাইটে ফিরে যান
          </Link>
        </div>
      </div>
    </div>
  );
}

