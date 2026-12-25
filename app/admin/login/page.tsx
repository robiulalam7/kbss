'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSchool } from '@/context/SchoolContext';
import { createClient, markActiveTabSession } from '@/lib/supabase/client';

export default function AdminLoginPage() {
  const router = useRouter();
  const { loginUser, schoolInfo } = useSchool();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    router.prefetch('/admin');
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const supabase = createClient();
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError || !data.user) {
        setError('ভুল ইমেইল বা পাসওয়ার্ড!');
        setLoading(false);
        return;
      }

      if (data.user.app_metadata?.role !== 'admin') {
        await supabase.auth.signOut();
        setError('অনুমতি নেই!');
        setLoading(false);
        return;
      }

      markActiveTabSession();
      loginUser('superadmin', data.user.email || email.trim(), 'সুপার অ্যাডমিনিস্ট্রেটর');
      router.replace('/admin');
    } catch {
      setError('লগইন করতে সমস্যা হয়েছে।');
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
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
        padding: '20px',
        fontFamily: "'Poppins', 'Hind Siliguri', sans-serif",
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '420px',
          background: '#ffffff',
          borderRadius: '16px',
          padding: '36px',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.3)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '26px' }}>
          <img
            src="/assets/images/kbss_logo.png"
            alt="KBSS Logo"
            style={{ width: '68px', height: '68px', margin: '0 auto 12px', objectFit: 'contain' }}
          />
          <h2 style={{ fontSize: '1.25rem', color: '#0f172a', margin: 0, fontWeight: 700 }}>
            {schoolInfo.schoolNameBn}
          </h2>
          <p style={{ color: '#ea2027', fontSize: '0.95rem', fontWeight: 700, margin: '6px 0 0 0' }}>
            অ্যাডমিন লগইন
          </p>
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
              textAlign: 'center',
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '0.86rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
              ইমেইল
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                style={{ paddingLeft: '36px' }}
              />
              <i
                className="fas fa-user-shield"
                style={{ position: 'absolute', left: '12px', top: '12px', color: '#94a3b8' }}
              ></i>
            </div>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontSize: '0.86rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
              পাসওয়ার্ড
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPassword ? 'text' : 'password'}
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                style={{ paddingLeft: '36px', paddingRight: '36px' }}
              />
              <i
                className="fas fa-lock"
                style={{ position: 'absolute', left: '12px', top: '12px', color: '#94a3b8' }}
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
            style={{ width: '100%', justifyContent: 'center', padding: '12px', fontSize: '0.95rem', opacity: loading ? 0.75 : 1 }}
          >
            {loading ? (
              <>
                <i className="fas fa-spinner fa-spin"></i> লগইন হচ্ছে...
              </>
            ) : (
              <>
                <i className="fas fa-sign-in-alt"></i> অ্যাডমিন লগইন
              </>
            )}
          </button>
        </form>

        <div style={{ marginTop: '18px', borderTop: '1px solid #e2e8f0', paddingTop: '16px' }}>
          <Link
            href="/"
            style={{
              width: '100%',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: '10px 14px',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              background: '#f8fafc',
              color: '#0f172a',
              fontSize: '0.9rem',
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            <i className="fas fa-arrow-left"></i> মূল ওয়েবসাইটে ফিরে যান
          </Link>
        </div>
      </div>
    </div>
  );
}
