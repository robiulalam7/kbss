'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useSchool } from '@/context/SchoolContext';
import { createClient } from '@/lib/supabase/client';

export default function AdminLoginPage() {
  const router = useRouter();
  const { loginUser, schoolInfo } = useSchool();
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
        email: email.trim(),
        password,
      });

      if (authError || !data.user) {
        setError(authError?.message || 'ভুল ইমেইল বা পাসওয়ার্ড!');
        setLoading(false);
        return;
      }

      if (data.user.app_metadata?.role !== 'admin') {
        await supabase.auth.signOut();
        setError('এই অ্যাকাউন্টের সুপার অ্যাডমিন অনুমতি নেই। অনুগ্রহ করে অ্যাডমিন ইমেইল দিয়ে লগইন করুন।');
        setLoading(false);
        return;
      }

      loginUser('superadmin', data.user.email || email.trim(), 'সুপার অ্যাডমিনিস্ট্রেটর');
      // Full navigation ensures fresh Supabase Auth cookies reach middleware & SchoolContext immediately
      window.location.href = '/admin';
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
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
        padding: '20px',
        fontFamily: "'Poppins', 'Hind Siliguri', sans-serif",
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '440px',
          background: '#ffffff',
          borderRadius: '16px',
          padding: '36px',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.3)',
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
          <p style={{ color: '#ea2027', fontSize: '0.85rem', fontWeight: 600, margin: '4px 0 0 0' }}>
            সুপার অ্যাডমিন কন্ট্রোল প্যানেল (Supabase Auth)
          </p>
        </div>

        <div
          style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            padding: '10px 14px',
            marginBottom: '20px',
            fontSize: '0.8rem',
            color: '#475569',
          }}
        >
          <i className="fas fa-shield-alt" style={{ color: '#16a34a', marginRight: '6px' }}></i>
          আপনার নিবন্ধিত Supabase অ্যাডমিন ইমেইল ও পাসওয়ার্ড দিয়ে প্রবেশ করুন।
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
            <i className="fas fa-exclamation-circle" style={{ marginRight: '6px' }}></i> {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '0.86rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
              অ্যাডমিন ইমেইল
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type="email"
                className="form-control"
                placeholder="admin@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                style={{ paddingLeft: '36px' }}
              />
              <i
                className="fas fa-envelope"
                style={{ position: 'absolute', left: '12px', top: '12px', color: '#94a3b8' }}
              ></i>
            </div>
          </div>

          <div style={{ marginBottom: '22px' }}>
            <label style={{ display: 'block', fontSize: '0.86rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
              পাসওয়ার্ড
            </label>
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
                <i className="fas fa-spinner fa-spin"></i> যাচাই করা হচ্ছে...
              </>
            ) : (
              <>
                <i className="fas fa-sign-in-alt"></i> ড্যাশবোর্ডে প্রবেশ করুন
              </>
            )}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '22px', borderTop: '1px solid #e2e8f0', paddingTop: '16px' }}>
          <Link href="/" style={{ color: '#0284c7', fontSize: '0.85rem', fontWeight: 500 }}>
            <i className="fas fa-arrow-left"></i> মূল ওয়েবসাইটে ফিরে যান
          </Link>
        </div>
      </div>
    </div>
  );
}
