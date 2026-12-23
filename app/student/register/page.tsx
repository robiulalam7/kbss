'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useSchool } from '@/context/SchoolContext';
import { createClient, markActiveTabSession } from '@/lib/supabase/client';

const CLASS_OPTIONS = [
  '৬ষ্ঠ শ্রেণি',
  '৭ম শ্রেণি',
  '৮ম শ্রেণি',
  '৯ম শ্রেণি',
  '১০ম শ্রেণি',
];

const GROUP_OPTIONS = [
  'সাধারণ',
  'বিজ্ঞান',
  'ব্যবসায় শিক্ষা',
  'মানবিক',
];

export default function StudentRegisterPage() {
  const router = useRouter();
  const { schoolInfo } = useSchool();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    roll: '',
    reg: '',
    className: '১০ম শ্রেণি',
    studentGroup: 'বিজ্ঞান',
    session: '2026',
    phone: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (form.password.length < 6) {
      setError('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');
      return;
    }

    setLoading(true);
    try {
      const normalizedEmail = form.email.trim().toLowerCase();
      const supabase = createClient();

      // 1. Primary path: server-side instant registration (no confirmation email -> zero rate limit errors!)
      const apiRes = await fetch('/api/student/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: normalizedEmail,
          password: form.password,
          fullName: form.fullName.trim(),
          roll: form.roll.trim(),
          reg: form.reg.trim(),
          className: form.className,
          studentGroup: form.studentGroup,
          session: form.session.trim(),
          phone: form.phone.trim(),
        }),
      });
      const apiJson = await apiRes.json().catch(() => null);

      if (apiRes.ok && apiJson?.success) {
        const { error: loginError } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password: form.password,
        });

        if (loginError) {
          setSuccessMsg(
            'অ্যাকাউন্ট ও প্রোফাইল সফলভাবে তৈরি হয়েছে! এখন লগইন পেজ থেকে প্রবেশ করুন।'
          );
          setLoading(false);
          return;
        }

        markActiveTabSession();
        router.push('/student');
        router.refresh();
        return;
      }

      // If server returned a real validation/duplicate error, show it immediately
      if (!apiJson?.fallback) {
        setError(apiJson?.error || 'অ্যাকাউন্ট তৈরি করতে সমস্যা হয়েছে।');
        setLoading(false);
        return;
      }

      // 2. Fallback path (local dev without server key): standard Supabase Auth signup
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: normalizedEmail,
        password: form.password,
        options: {
          data: {
            full_name: form.fullName.trim(),
            roll: form.roll.trim(),
            reg: form.reg.trim(),
            class_name: form.className,
            student_group: form.studentGroup,
            session: form.session.trim(),
            phone: form.phone.trim(),
          },
        },
      });

      if (signUpError || !data.user) {
        const raw = (signUpError?.message || '').toLowerCase();
        if (raw.includes('rate limit') || raw.includes('too many')) {
          setError(
            'ইমেইল পাঠানোর সীমা অতিক্রম হয়েছে (Supabase Free Tier limit)। সমাধান: Supabase Dashboard → Authentication → Sign In / Providers → Email → "Confirm email" বন্ধ (OFF) করে Save করুন, তারপর আবার চেষ্টা করুন।'
          );
        } else if (raw.includes('already registered') || raw.includes('already exists')) {
          setError(
            'এই ইমেইলটি দিয়ে ইতিমধ্যে একটি অ্যাকাউন্ট তৈরি করা আছে। অনুগ্রহ করে লগইন পেজ থেকে প্রবেশ করুন।'
          );
        } else if (raw.includes('invalid') && raw.includes('email')) {
          setError('অনুগ্রহ করে একটি সঠিক ইমেইল ঠিকানা লিখুন (যেমন: student@gmail.com)।');
        } else {
          setError(signUpError?.message || 'অ্যাকাউন্ট তৈরি করতে সমস্যা হয়েছে।');
        }
        setLoading(false);
        return;
      }

      // Supabase returns an obfuscated user with empty identities[] when the email is already registered
      if (Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        setError(
          'এই ইমেইলটি দিয়ে ইতিমধ্যে একটি অ্যাকাউন্ট আছে (যেমন: আপনার অ্যাডমিন অ্যাকাউন্ট)। অনুগ্রহ করে শিক্ষার্থীর জন্য নতুন একটি আলাদা ইমেইল ব্যবহার করুন অথবা লগইন করুন।'
        );
        setLoading(false);
        return;
      }

      // If email auto-confirmation is ON, save profile immediately and enter dashboard
      if (data.session) {
        const res = await fetch('/api/student/profile', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullName: form.fullName.trim(),
            roll: form.roll.trim(),
            reg: form.reg.trim(),
            className: form.className,
            studentGroup: form.studentGroup,
            session: form.session.trim(),
            phone: form.phone.trim(),
          }),
        });

        if (!res.ok) {
          const json = await res.json().catch(() => null);
          setError(json?.error || 'প্রোফাইল সংরক্ষণ ব্যর্থ হয়েছে।');
          setLoading(false);
          return;
        }

        router.push('/student');
        router.refresh();
        return;
      }

      // If Supabase requires email verification first, profile auto-creates on first login from user_metadata
      setSuccessMsg(
        'অ্যাকাউন্ট তৈরি হয়েছে! অনুগ্রহ করে আপনার ইমেইলে পাঠানো নিশ্চিতকরণ (Confirmation) লিঙ্কে ক্লিক করুন এবং তারপর লগইন করুন।'
      );
      setLoading(false);
    } catch (err: any) {
      setError(err?.message || 'অ্যাকাউন্ট তৈরি ব্যর্থ হয়েছে।');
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
        padding: '28px 16px',
        fontFamily: "'Hind Siliguri', 'Poppins', sans-serif",
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '620px',
          background: '#ffffff',
          borderRadius: '16px',
          padding: '34px',
          boxShadow: '0 20px 45px rgba(0, 0, 0, 0.28)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '22px' }}>
          <img
            src="/assets/images/kbss_logo.png"
            alt="KBSS Logo"
            style={{ width: '58px', height: '58px', margin: '0 auto 10px', objectFit: 'contain' }}
          />
          <h2 style={{ fontSize: '1.25rem', color: '#0f172a', margin: 0, fontWeight: 700 }}>
            {schoolInfo.schoolNameBn}
          </h2>
          <p style={{ color: '#ea2027', fontSize: '0.9rem', fontWeight: 600, margin: '4px 0 0 0' }}>
            <i className="fas fa-user-plus" style={{ marginRight: '6px' }}></i>
            শিক্ষার্থী অ্যাকাউন্ট ও প্রোফাইল তৈরি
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
              padding: '12px 16px',
              borderRadius: '8px',
              fontSize: '0.88rem',
              marginBottom: '16px',
              lineHeight: 1.5,
            }}
          >
            <i className="fas fa-check-circle" style={{ marginRight: '6px' }}></i>
            {successMsg}
            <div style={{ marginTop: '10px' }}>
              <Link href="/student/login" style={{ color: '#0f172a', fontWeight: 700, textDecoration: 'underline' }}>
                লগইন পেজে যান →
              </Link>
            </div>
          </div>
        )}

        <form onSubmit={handleRegister}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">
                পূর্ণ নাম <span style={{ color: 'red' }}>*</span>
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="যেমন: তানভীর আহমেদ"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                রোল নম্বর <span style={{ color: 'red' }}>*</span>
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="যেমন: 105699"
                value={form.roll}
                onChange={(e) => setForm({ ...form, roll: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">
                ইমেইল ঠিকানা <span style={{ color: 'red' }}>*</span>
              </label>
              <input
                type="email"
                className="form-control"
                placeholder="student@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর) <span style={{ color: 'red' }}>*</span>
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-control"
                  placeholder="শক্তিশালী পাসওয়ার্ড"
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
                >
                  <i className={showPassword ? 'far fa-eye-slash' : 'far fa-eye'}></i>
                </button>
              </div>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">
                শ্রেণি <span style={{ color: 'red' }}>*</span>
              </label>
              <select
                className="form-control"
                value={form.className}
                onChange={(e) => setForm({ ...form, className: e.target.value })}
              >
                {CLASS_OPTIONS.map((cls) => (
                  <option key={cls} value={cls}>
                    {cls}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">বিভাগ (Group)</label>
              <select
                className="form-control"
                value={form.studentGroup}
                onChange={(e) => setForm({ ...form, studentGroup: e.target.value })}
              >
                {GROUP_OPTIONS.map((grp) => (
                  <option key={grp} value={grp}>
                    {grp}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">রেজিস্ট্রেশন নম্বর (ঐচ্ছিক)</label>
              <input
                type="text"
                className="form-control"
                placeholder="যেমন: 1910248812"
                value={form.reg}
                onChange={(e) => setForm({ ...form, reg: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label className="form-label">সেশন / শিক্ষাবর্ষ</label>
              <input
                type="text"
                className="form-control"
                placeholder="2026"
                value={form.session}
                onChange={(e) => setForm({ ...form, session: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '20px' }}>
            <label className="form-label">মোবাইল নম্বর (ঐচ্ছিক)</label>
            <input
              type="tel"
              className="form-control"
              placeholder="017XXXXXXXX"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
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
                <i className="fas fa-spinner fa-spin"></i> প্রোফাইল তৈরি হচ্ছে...
              </>
            ) : (
              <>
                <i className="fas fa-user-check"></i> অ্যাকাউন্ট ও প্রোফাইল তৈরি করুন
              </>
            )}
          </button>
        </form>

        <div style={{ marginTop: '18px', textAlign: 'center', fontSize: '0.88rem', color: '#475569' }}>
          ইতিমধ্যে অ্যাকাউন্ট আছে?{' '}
          <Link href="/student/login" style={{ color: '#0284c7', fontWeight: 700 }}>
            লগইন করুন
          </Link>
        </div>

        <div style={{ textAlign: 'center', marginTop: '16px', borderTop: '1px solid #e2e8f0', paddingTop: '14px' }}>
          <Link href="/" style={{ color: '#64748b', fontSize: '0.84rem' }}>
            <i className="fas fa-arrow-left"></i> মূল ওয়েবসাইটে ফিরে যান
          </Link>
        </div>
      </div>
    </div>
  );
}

