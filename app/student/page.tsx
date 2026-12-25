'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSchool } from '@/context/SchoolContext';
import { createClient, clearActiveTabSession } from '@/lib/supabase/client';
import { StudentProfile, StudentResult, StudyResource } from '@/types/school';
import { ClassResultSheet, RESULT_CLASSES, normalizeClassName } from '@/lib/classUtils';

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

export default function StudentDashboardPage() {
  const router = useRouter();
  const { schoolInfo } = useSchool();

  const [activeTab, setActiveTab] = useState<'marksheet' | 'class_result' | 'resources' | 'profile'>('marksheet');
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [marksheet, setMarksheet] = useState<StudentResult | null>(null);
  const [classResultSheets, setClassResultSheets] = useState<ClassResultSheet[]>([]);
  const [resources, setResources] = useState<StudyResource[]>([]);

  // Resource filters
  const [resourceScope, setResourceScope] = useState<'my_class' | 'all'>('my_class');
  const [resourceSearch, setResourceSearch] = useState('');

  // Profile edit form
  const [profileForm, setProfileForm] = useState({
    fullName: '',
    roll: '',
    reg: '',
    className: '১০ম শ্রেণি',
    studentGroup: 'বিজ্ঞান',
    session: '2026',
    phone: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Update password form
  const [passwordForm, setPasswordForm] = useState({
    newPassword: '',
    confirmPassword: '',
  });
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadStudentData = async () => {
    setLoading(true);
    try {
      const [profRes, resRes, classResultRes] = await Promise.all([
        fetch('/api/student/profile', { cache: 'no-store' }),
        fetch('/api/resources', { cache: 'no-store' }),
        fetch('/api/class-results', { cache: 'no-store' }),
      ]);

      if (profRes.status === 401) {
        router.replace('/student/login');
        return;
      }

      const profJson = await profRes.json();
      if (profJson?.success && profJson.data) {
        const p: StudentProfile = profJson.data;
        setProfile(p);
        setProfileForm({
          fullName: p.fullName,
          roll: p.roll,
          reg: p.reg || '',
          className: p.className,
          studentGroup: p.studentGroup || 'সাধারণ',
          session: p.session || '2026',
          phone: p.phone || '',
        });

        const markRes = await fetch('/api/student/marksheet', { cache: 'no-store' });
        const markJson = await markRes.json();
        if (markJson?.success && markJson.data) {
          setMarksheet(markJson.data.marksheet || null);
        }
      } else {
        setActiveTab('profile');
      }

      const resJson = await resRes.json();
      if (resJson?.success && Array.isArray(resJson.data)) {
        setResources(resJson.data);
      }

      const classResultJson = await classResultRes.json().catch(() => null);
      if (classResultJson?.success && Array.isArray(classResultJson.data)) {
        setClassResultSheets(classResultJson.data);
      }
    } catch (err) {
      console.error('Failed to load student dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudentData();
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMessage(null);

    try {
      const res = await fetch('/api/student/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileForm),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setProfileMessage({ type: 'error', text: json?.error || 'প্রোফাইল সংরক্ষণ ব্যর্থ হয়েছে।' });
      } else {
        setProfile(json.data);
        setProfileMessage({ type: 'success', text: 'প্রোফাইল সফলভাবে সংরক্ষিত হয়েছে!' });

        // Refresh marksheet matching updated roll number
        const markRes = await fetch('/api/student/marksheet', { cache: 'no-store' });
        const markJson = await markRes.json();
        if (markJson?.success && markJson.data) {
          setMarksheet(markJson.data.marksheet || null);
        }
      }
    } catch (err: any) {
      setProfileMessage({ type: 'error', text: err?.message || 'নেটওয়ার্ক সমস্যা হয়েছে।' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMessage(null);

    if (passwordForm.newPassword.length < 6) {
      setPasswordMessage({ type: 'error', text: 'নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' });
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordMessage({ type: 'error', text: 'দুটি পাসওয়ার্ড এক নয়! অনুগ্রহ করে একই পাসওয়ার্ড লিখুন।' });
      return;
    }

    setSavingPassword(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({
        password: passwordForm.newPassword,
      });

      if (error) {
        setPasswordMessage({
          type: 'error',
          text: error.message || 'পাসওয়ার্ড পরিবর্তন ব্যর্থ হয়েছে।',
        });
      } else {
        setPasswordForm({ newPassword: '', confirmPassword: '' });
        setPasswordMessage({
          type: 'success',
          text: 'আপনার পাসওয়ার্ড সফলভাবে পরিবর্তন হয়েছে!',
        });
      }
    } catch (err: any) {
      setPasswordMessage({
        type: 'error',
        text: err?.message || 'নেটওয়ার্ক সমস্যা হয়েছে।',
      });
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = async () => {
    clearActiveTabSession();
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/student/login');
    router.refresh();
  };

  const filteredResources = resources.filter((item) => {
    if (resourceScope === 'my_class' && profile?.className) {
      const matchClass =
        item.className === 'সকল শ্রেণি' || item.className === profile.className;
      if (!matchClass) return false;
    }

    if (resourceSearch.trim()) {
      const q = resourceSearch.trim().toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.fileName.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const getFileBadge = (fileType: StudyResource['fileType']) => {
    if (fileType === 'pdf') {
      return { bg: '#fee2e2', color: '#dc2626', icon: 'fas fa-file-pdf', label: 'PDF' };
    }
    if (fileType === 'doc' || fileType === 'docx') {
      return { bg: '#dbeafe', color: '#1d4ed8', icon: 'fas fa-file-word', label: fileType.toUpperCase() };
    }
    return { bg: '#dcfce7', color: '#15803d', icon: 'fas fa-link', label: 'LINK' };
  };

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#f1f5f9',
          fontFamily: "'Hind Siliguri', 'Poppins', sans-serif",
        }}
      >
        <div style={{ textAlign: 'center', color: '#334155' }}>
          <i className="fas fa-spinner fa-spin" style={{ fontSize: '2rem', color: '#ea2027', marginBottom: '12px' }}></i>
          <div>শিক্ষার্থী পোর্টাল লোড হচ্ছে...</div>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#f1f5f9',
        fontFamily: "'Hind Siliguri', 'Poppins', sans-serif",
      }}
    >
      {/* Print styles so only marksheet prints cleanly */}
      <style jsx global>{`
        @media print {
          .no-print {
            display: none !important;
          }
          body {
            background: #ffffff !important;
          }
          .print-marksheet {
            box-shadow: none !important;
            border: 1px solid #cbd5e1 !important;
            margin: 0 !important;
          }
        }
      `}</style>

      {/* Top Header */}
      <header
        className="no-print"
        style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%)',
          color: '#ffffff',
          padding: '14px 16px',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
        }}
      >
        <div
          style={{
            maxWidth: '1120px',
            margin: '0 auto',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <img
              src="/assets/images/kbss_logo.png"
              alt="Logo"
              style={{ width: '44px', height: '44px', objectFit: 'contain' }}
            />
            <div>
              <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{schoolInfo.schoolNameBn}</div>
              <div style={{ fontSize: '0.78rem', color: '#cbd5e1' }}>
                শিক্ষার্থী পোর্টাল {profile ? `• ${profile.fullName} (রোল: ${profile.roll})` : ''}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            <Link
              href="/"
              style={{
                background: 'rgba(255,255,255,0.12)',
                color: '#ffffff',
                padding: '7px 14px',
                borderRadius: '8px',
                fontSize: '0.84rem',
                fontWeight: 600,
              }}
            >
              <i className="fas fa-home" style={{ marginRight: '6px' }}></i> মূল ওয়েবসাইট
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              style={{
                background: '#ea2027',
                color: '#ffffff',
                border: 'none',
                padding: '7px 14px',
                borderRadius: '8px',
                fontSize: '0.84rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <i className="fas fa-sign-out-alt" style={{ marginRight: '6px' }}></i> লগআউট
            </button>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: '1120px', margin: '0 auto', padding: '24px 16px' }}>
        {/* Student Summary Cards */}
        {profile && (
          <div
            className="no-print"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: '14px',
              marginBottom: '22px',
            }}
          >
            <div style={{ background: '#fff', padding: '16px 20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '0.78rem', color: '#64748b' }}>শিক্ষার্থীর নাম</div>
              <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a', marginTop: '2px' }}>
                {profile.fullName}
              </div>
            </div>
            <div style={{ background: '#fff', padding: '16px 20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '0.78rem', color: '#64748b' }}>রোল ও শ্রেণি</div>
              <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0284c7', marginTop: '2px' }}>
                রোল {profile.roll} • {profile.className}
              </div>
            </div>
            <div style={{ background: '#fff', padding: '16px 20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '0.78rem', color: '#64748b' }}>ফলাফল অবস্থা</div>
              <div style={{ fontSize: '1.05rem', fontWeight: 700, color: marksheet ? '#15803d' : '#d97706', marginTop: '2px' }}>
                {marksheet ? `GPA ${marksheet.gpa} (${marksheet.grade})` : 'প্রকাশিত হয়নি'}
              </div>
            </div>
            <div style={{ background: '#fff', padding: '16px 20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '0.78rem', color: '#64748b' }}>স্টাডি রিসোর্স</div>
              <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#ea2027', marginTop: '2px' }}>
                {resources.length} টি ফাইল
              </div>
            </div>
          </div>
        )}

        {/* Navigation Tabs */}
        <div
          className="no-print"
          style={{
            display: 'flex',
            gap: '8px',
            flexWrap: 'wrap',
            marginBottom: '20px',
            background: '#ffffff',
            padding: '8px',
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
          }}
        >
          {[
            { id: 'marksheet', label: 'আমার মার্কশিট', icon: 'fas fa-poll' },
            { id: 'class_result', label: 'শ্রেণিভিত্তিক রেজাল্ট (PDF)', icon: 'fas fa-file-pdf' },
            { id: 'resources', label: `স্টাডি রিসোর্স (${resources.length})`, icon: 'fas fa-book-open' },
            { id: 'profile', label: 'আমার প্রোফাইল', icon: 'fas fa-user-edit' },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                style={{
                  border: 'none',
                  padding: '10px 18px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  background: active ? '#ea2027' : 'transparent',
                  color: active ? '#ffffff' : '#334155',
                  transition: 'all 0.2s ease',
                }}
              >
                <i className={tab.icon} style={{ marginRight: '7px' }}></i>
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: INDIVIDUAL MARKSHEET */}
        {activeTab === 'marksheet' && (
          <div
            className="print-marksheet"
            style={{
              background: '#ffffff',
              borderRadius: '14px',
              padding: '28px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 6px 20px rgba(0,0,0,0.04)',
            }}
          >
            {marksheet ? (
              <div>
                {/* Marksheet Header */}
                <div
                  style={{
                    textAlign: 'center',
                    borderBottom: '2px solid #0f172a',
                    paddingBottom: '18px',
                    marginBottom: '22px',
                  }}
                >
                  <img
                    src="/assets/images/kbss_logo.png"
                    alt="KBSS Emblem"
                    style={{ width: '58px', height: '58px', objectFit: 'contain', margin: '0 auto 8px' }}
                  />
                  <h2 style={{ margin: 0, fontSize: '1.45rem', color: '#0f172a', fontWeight: 700 }}>
                    {schoolInfo.schoolNameBn}
                  </h2>
                  <p style={{ margin: '2px 0', fontSize: '0.9rem', color: '#475569' }}>
                    {schoolInfo.schoolNameEn} • EIIN: {schoolInfo.eiin}
                  </p>
                  <div
                    style={{
                      display: 'inline-block',
                      marginTop: '8px',
                      background: '#0f172a',
                      color: '#ffc000',
                      padding: '4px 16px',
                      borderRadius: '20px',
                      fontSize: '0.84rem',
                      fontWeight: 600,
                    }}
                  >
                    {marksheet.exam}
                  </div>
                </div>

                {/* Student Info Grid */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                    gap: '12px',
                    background: '#f8fafc',
                    padding: '16px 20px',
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                    marginBottom: '22px',
                    fontSize: '0.92rem',
                  }}
                >
                  <div>
                    <span style={{ color: '#64748b' }}>শিক্ষার্থীর নাম: </span>
                    <strong>{marksheet.name}</strong>
                  </div>
                  <div>
                    <span style={{ color: '#64748b' }}>রোল নম্বর: </span>
                    <strong>{marksheet.roll}</strong>
                  </div>
                  <div>
                    <span style={{ color: '#64748b' }}>রেজিস্ট্রেশন নম্বর: </span>
                    <strong>{marksheet.reg || '—'}</strong>
                  </div>
                  <div>
                    <span style={{ color: '#64748b' }}>শ্রেণি: </span>
                    <strong>{marksheet.class}</strong>
                  </div>
                  <div>
                    <span style={{ color: '#64748b' }}>বিভাগ: </span>
                    <strong>{marksheet.group || '—'}</strong>
                  </div>
                  <div>
                    <span style={{ color: '#64748b' }}>সেশন: </span>
                    <strong>{marksheet.session || '—'}</strong>
                  </div>
                  <div>
                    <span style={{ color: '#64748b' }}>GPA: </span>
                    <strong style={{ color: '#15803d', fontSize: '1.05rem' }}>{marksheet.gpa}</strong>
                  </div>
                  <div>
                    <span style={{ color: '#64748b' }}>ফলাফল: </span>
                    <span
                      style={{
                        background: marksheet.status === 'FAILED' ? '#fee2e2' : '#dcfce7',
                        color: marksheet.status === 'FAILED' ? '#dc2626' : '#15803d',
                        padding: '2px 10px',
                        borderRadius: '12px',
                        fontWeight: 700,
                        fontSize: '0.82rem',
                      }}
                    >
                      {marksheet.status} ({marksheet.grade})
                    </span>
                  </div>
                </div>

                {/* Subject Table */}
                <div className="admin-table-responsive">
                  <table className="admin-table" style={{ border: '1px solid #e2e8f0' }}>
                    <thead>
                      <tr>
                        <th style={{ width: '90px' }}>কোড</th>
                        <th>বিষয়ের নাম</th>
                        <th style={{ textAlign: 'center', width: '110px' }}>প্রাপ্ত নম্বর</th>
                        <th style={{ textAlign: 'center', width: '90px' }}>গ্রেড</th>
                        <th style={{ textAlign: 'center', width: '90px' }}>GPA</th>
                      </tr>
                    </thead>
                    <tbody>
                      {marksheet.subjects.map((sub, i) => (
                        <tr key={`${sub.code}-${i}`}>
                          <td style={{ fontWeight: 600 }}>{sub.code}</td>
                          <td style={{ fontWeight: 500, color: '#0f172a' }}>{sub.name}</td>
                          <td style={{ textAlign: 'center', fontWeight: 600 }}>{sub.marks}</td>
                          <td style={{ textAlign: 'center', fontWeight: 700, color: sub.grade === 'F' ? '#dc2626' : '#15803d' }}>
                            {sub.grade}
                          </td>
                          <td style={{ textAlign: 'center', fontWeight: 600 }}>{sub.gpa}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div
                  className="no-print"
                  style={{
                    marginTop: '22px',
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: '10px',
                  }}
                >
                  <button
                    type="button"
                    className="btn-primary-red"
                    onClick={() => window.print()}
                  >
                    <i className="fas fa-print"></i> প্রিন্ট / PDF সংরক্ষণ করুন
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '42px 20px', color: '#64748b' }}>
                <i className="fas fa-file-alt" style={{ fontSize: '2.8rem', color: '#cbd5e1', marginBottom: '12px' }}></i>
                <h3 style={{ color: '#0f172a', margin: '0 0 8px 0' }}>
                  আপনার রোল নম্বরের ({profile?.roll || '—'}) কোনো মার্কশিট এখনো প্রকাশিত হয়নি
                </h3>
                <p style={{ margin: '0 auto 18px', maxWidth: '480px', fontSize: '0.9rem' }}>
                  অনুগ্রহ করে আপনার প্রোফাইলে রোল নম্বর সঠিক আছে কিনা যাচাই করুন অথবা বিদ্যালয়ের ফলাফল প্রকাশের জন্য অপেক্ষা করুন।
                </p>
                <button
                  type="button"
                  className="btn-admin-outline"
                  onClick={() => setActiveTab('profile')}
                >
                  <i className="fas fa-user-edit"></i> প্রোফাইল ও রোল নম্বর যাচাই করুন
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: CLASS-WISE RESULT SHEET PDF (STRICTLY LOCKED TO REGISTERED CLASS) */}
        {activeTab === 'class_result' && (() => {
          const registeredClass = normalizeClassName(profile?.className);
          const mySheet = registeredClass
            ? classResultSheets.find((s) => s.className === registeredClass)
            : undefined;

          return (
            <div
              style={{
                background: '#ffffff',
                borderRadius: '14px',
                padding: '24px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 6px 20px rgba(0,0,0,0.04)',
              }}
            >
              <div style={{ marginBottom: '18px' }}>
                <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>
                  <i className="fas fa-file-pdf" style={{ color: '#ea2027', marginRight: '8px' }}></i>
                  শ্রেণিভিত্তিক রেজাল্ট শিট (PDF)
                </h3>
                <p style={{ margin: '4px 0 0 0', fontSize: '0.84rem', color: '#64748b' }}>
                  আপনার নিবন্ধিত শ্রেণি: <strong style={{ color: '#0284c7' }}>{registeredClass || profile?.className || 'নির্ধারিত নয়'}</strong>
                </p>
              </div>

              {/* Class selector showing own class active and other classes locked */}
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '22px' }}>
                {RESULT_CLASSES.map((cls) => {
                  const isMine = cls === registeredClass;
                  return (
                    <button
                      key={cls}
                      type="button"
                      disabled={!isMine}
                      style={{
                        padding: '8px 14px',
                        borderRadius: '8px',
                        fontSize: '0.84rem',
                        fontWeight: 600,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        border: isMine ? '2px solid #0284c7' : '1px solid #e2e8f0',
                        background: isMine ? '#0284c7' : '#f1f5f9',
                        color: isMine ? '#ffffff' : '#94a3b8',
                        cursor: isMine ? 'default' : 'not-allowed',
                        opacity: isMine ? 1 : 0.72,
                      }}
                    >
                      <i className={isMine ? 'fas fa-check-circle' : 'fas fa-lock'} style={{ fontSize: '0.78rem' }}></i>
                      {cls}
                    </button>
                  );
                })}
              </div>

              {!registeredClass ? (
                <div style={{ textAlign: 'center', padding: '36px 20px', color: '#64748b' }}>
                  <i className="fas fa-user-cog" style={{ fontSize: '2.4rem', color: '#cbd5e1', marginBottom: '10px' }}></i>
                  <div>অনুগ্রহ করে প্রথমে আপনার প্রোফাইলে শ্রেণি নির্ধারণ করুন।</div>
                </div>
              ) : !mySheet ? (
                <div
                  style={{
                    textAlign: 'center',
                    padding: '44px 20px',
                    background: '#f8fafc',
                    borderRadius: '12px',
                    border: '1px dashed #cbd5e1',
                    color: '#475569',
                  }}
                >
                  <i className="fas fa-file-excel" style={{ fontSize: '2.6rem', color: '#cbd5e1', marginBottom: '12px' }}></i>
                  <div style={{ fontWeight: 600, fontSize: '1rem', color: '#0f172a' }}>
                    {registeredClass}-এর রেজাল্ট শিট এখনো প্রকাশিত হয়নি
                  </div>
                </div>
              ) : (
                <div
                  style={{
                    border: '1px solid #bae6fd',
                    background: '#f0f9ff',
                    borderRadius: '12px',
                    padding: '22px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '16px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: '1 1 260px' }}>
                    <div
                      style={{
                        width: '54px',
                        height: '54px',
                        borderRadius: '12px',
                        background: '#fee2e2',
                        color: '#dc2626',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.8rem',
                        flexShrink: 0,
                      }}
                    >
                      <i className="fas fa-file-pdf"></i>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#0284c7', marginBottom: '2px' }}>
                        {mySheet.className} • {mySheet.year}
                      </div>
                      <h4 style={{ margin: 0, fontSize: '1.1rem', color: '#0f172a', fontWeight: 700 }}>
                        {mySheet.examName}
                      </h4>
                      <div style={{ fontSize: '0.82rem', color: '#475569', marginTop: '4px' }}>
                        {mySheet.fileName || 'result.pdf'}
                        {mySheet.fileSize ? ` • ${mySheet.fileSize}` : ''}
                        {mySheet.publishDate ? ` • প্রকাশ: ${mySheet.publishDate}` : ''}
                      </div>
                      {mySheet.description && (
                        <p style={{ margin: '6px 0 0 0', fontSize: '0.82rem', color: '#64748b' }}>
                          {mySheet.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <a
                      href={`/api/class-results/download?id=${encodeURIComponent(mySheet.id)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-admin-outline"
                      style={{ background: '#ffffff', padding: '9px 16px', fontSize: '0.88rem' }}
                    >
                      <i className="fas fa-eye"></i> দেখুন
                    </a>
                    <a
                      href={`/api/class-results/download?id=${encodeURIComponent(mySheet.id)}&download=1`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-admin-primary"
                      style={{ padding: '9px 18px', fontSize: '0.88rem' }}
                    >
                      <i className="fas fa-download"></i> ডাউনলোড (PDF)
                    </a>
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {/* TAB 3: STUDY RESOURCES */}
        {activeTab === 'resources' && (
          <div
            style={{
              background: '#ffffff',
              borderRadius: '14px',
              padding: '24px',
              border: '1px solid #e2e8f0',
              boxShadow: '0 6px 20px rgba(0,0,0,0.04)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px',
                marginBottom: '18px',
              }}
            >
              <div>
                <h3 style={{ margin: 0, color: '#0f172a', fontWeight: 700, fontSize: '1.15rem' }}>
                  <i className="fas fa-book-reader" style={{ color: '#ea2027', marginRight: '8px' }}></i>
                  স্টাডি রিসোর্স (PDF / DOC / নোটস)
                </h3>
                <p style={{ margin: '2px 0 0 0', fontSize: '0.84rem', color: '#64748b' }}>
                  প্রশাসন/শিক্ষকদের আপলোড করা সাজেশন, লেকচার শিট, অ্যাসাইনমেন্ট ও সিলেবাস
                </p>
              </div>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                <button
                  type="button"
                  onClick={() => setResourceScope('my_class')}
                  style={{
                    border: 'none',
                    padding: '6px 12px',
                    borderRadius: '6px',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    background: resourceScope === 'my_class' ? '#0f172a' : '#f1f5f9',
                    color: resourceScope === 'my_class' ? '#ffc000' : '#475569',
                  }}
                >
                  আমার শ্রেণি ({profile?.className || '—'})
                </button>
                <button
                  type="button"
                  onClick={() => setResourceScope('all')}
                  style={{
                    border: 'none',
                    padding: '6px 12px',
                    borderRadius: '6px',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    background: resourceScope === 'all' ? '#0f172a' : '#f1f5f9',
                    color: resourceScope === 'all' ? '#ffc000' : '#475569',
                  }}
                >
                  সকল শ্রেণি
                </button>
                <input
                  type="text"
                  className="form-control"
                  placeholder="বিষয় বা শিরোনাম খুঁজুন..."
                  value={resourceSearch}
                  onChange={(e) => setResourceSearch(e.target.value)}
                  style={{ width: '100%', maxWidth: '230px', fontSize: '0.84rem', padding: '7px 12px' }}
                />
              </div>
            </div>

            {filteredResources.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '42px 20px', color: '#64748b' }}>
                <i className="fas fa-folder-open" style={{ fontSize: '2.6rem', color: '#cbd5e1', marginBottom: '12px' }}></i>
                <div>এই ফিল্টারে এখনো কোনো স্টাডি রিসোর্স আপলোড করা হয়নি।</div>
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 270px), 1fr))',
                  gap: '16px',
                }}
              >
                {filteredResources.map((item) => {
                  const badge = getFileBadge(item.fileType);
                  return (
                    <div
                      key={item.id}
                      style={{
                        border: '1px solid #e2e8f0',
                        borderRadius: '12px',
                        padding: '18px',
                        background: '#f8fafc',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: '12px',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                          <span
                            style={{
                              background: badge.bg,
                              color: badge.color,
                              padding: '3px 10px',
                              borderRadius: '6px',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                            }}
                          >
                            <i className={badge.icon} style={{ marginRight: '5px' }}></i>
                            {badge.label}
                          </span>
                          <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                            {item.fileSize || 'ফাইল'}
                          </span>
                        </div>
                        <h4 style={{ margin: '0 0 6px 0', color: '#0f172a', fontSize: '1rem', fontWeight: 700 }}>
                          {item.title}
                        </h4>
                        <div style={{ fontSize: '0.8rem', color: '#475569', marginBottom: '6px' }}>
                          <span>{item.className}</span>
                          {item.subject && <span> • {item.subject}</span>}
                          {item.studentGroup && item.studentGroup !== 'সকল বিভাগ' && (
                            <span> • {item.studentGroup}</span>
                          )}
                        </div>
                        {item.description && (
                          <p style={{ margin: '6px 0 0 0', fontSize: '0.82rem', color: '#64748b', lineHeight: 1.45 }}>
                            {item.description}
                          </p>
                        )}
                      </div>

                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', paddingTop: '10px', borderTop: '1px solid #e2e8f0' }}>
                        <a
                          href={`/api/resources/download?id=${encodeURIComponent(item.id)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-admin-outline"
                          style={{ flex: 1, justifyContent: 'center', padding: '7px 10px', fontSize: '0.82rem' }}
                        >
                          <i className="fas fa-eye"></i> দেখুন
                        </a>
                        <a
                          href={`/api/resources/download?id=${encodeURIComponent(item.id)}&download=1`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-admin-primary"
                          style={{ flex: 1, justifyContent: 'center', padding: '7px 10px', fontSize: '0.82rem' }}
                        >
                          <i className="fas fa-download"></i> ডাউনলোড
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: STUDENT PROFILE */}
        {activeTab === 'profile' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '720px' }}>
            <div
              style={{
                background: '#ffffff',
                borderRadius: '14px',
                padding: '28px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 6px 20px rgba(0,0,0,0.04)',
              }}
            >
              <h3 style={{ margin: '0 0 18px 0', color: '#0f172a', fontWeight: 700 }}>
                <i className="fas fa-user-cog" style={{ color: '#ea2027', marginRight: '8px' }}></i>
                আমার শিক্ষার্থী প্রোফাইল
              </h3>

              {profileMessage && (
                <div
                  style={{
                    background: profileMessage.type === 'success' ? '#dcfce7' : '#fee2e2',
                    color: profileMessage.type === 'success' ? '#15803d' : '#dc2626',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    fontSize: '0.85rem',
                    marginBottom: '16px',
                  }}
                >
                  {profileMessage.text}
                </div>
              )}

              <form onSubmit={handleSaveProfile}>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">
                      পূর্ণ নাম <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      value={profileForm.fullName}
                      onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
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
                      value={profileForm.roll}
                      onChange={(e) => setProfileForm({ ...profileForm, roll: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">
                      শ্রেণি {profile ? '(পরিবর্তনযোগ্য নয়)' : ''}
                    </label>
                    <select
                      className="form-control"
                      value={profileForm.className}
                      disabled={Boolean(profile)}
                      onChange={(e) => setProfileForm({ ...profileForm, className: e.target.value })}
                      style={profile ? { background: '#f1f5f9', cursor: 'not-allowed', color: '#475569' } : undefined}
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
                      value={profileForm.studentGroup}
                      onChange={(e) => setProfileForm({ ...profileForm, studentGroup: e.target.value })}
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
                    <label className="form-label">রেজিস্ট্রেশন নম্বর</label>
                    <input
                      type="text"
                      className="form-control"
                      value={profileForm.reg}
                      onChange={(e) => setProfileForm({ ...profileForm, reg: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">সেশন / শিক্ষাবর্ষ</label>
                    <input
                      type="text"
                      className="form-control"
                      value={profileForm.session}
                      onChange={(e) => setProfileForm({ ...profileForm, session: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: '20px' }}>
                  <label className="form-label">মোবাইল নম্বর</label>
                  <input
                    type="tel"
                    className="form-control"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="btn-admin-primary"
                  style={{ opacity: savingProfile ? 0.75 : 1 }}
                >
                  {savingProfile ? (
                    <>
                      <i className="fas fa-spinner fa-spin"></i> সংরক্ষণ হচ্ছে...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-save"></i> প্রোফাইল আপডেট করুন
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Update Password Card */}
            <div
              style={{
                background: '#ffffff',
                borderRadius: '14px',
                padding: '28px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 6px 20px rgba(0,0,0,0.04)',
              }}
            >
              <h3 style={{ margin: '0 0 6px 0', color: '#0f172a', fontWeight: 700 }}>
                <i className="fas fa-key" style={{ color: '#0284c7', marginRight: '8px' }}></i>
                পাসওয়ার্ড পরিবর্তন (Update Password)
              </h3>
              <p style={{ margin: '0 0 18px 0', fontSize: '0.84rem', color: '#64748b' }}>
                আপনার শিক্ষার্থী অ্যাকাউন্টের নিরাপত্তার জন্য কমপক্ষে ৬ অক্ষরের একটি শক্তিশালী পাসওয়ার্ড ব্যবহার করুন।
              </p>

              {passwordMessage && (
                <div
                  style={{
                    background: passwordMessage.type === 'success' ? '#dcfce7' : '#fee2e2',
                    color: passwordMessage.type === 'success' ? '#15803d' : '#dc2626',
                    padding: '10px 14px',
                    borderRadius: '8px',
                    fontSize: '0.85rem',
                    marginBottom: '16px',
                  }}
                >
                  {passwordMessage.text}
                </div>
              )}

              <form onSubmit={handleUpdatePassword}>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">
                      নতুন পাসওয়ার্ড <span style={{ color: 'red' }}>*</span>
                    </label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type={showNewPassword ? 'text' : 'password'}
                        className="form-control"
                        placeholder="কমপক্ষে ৬ অক্ষর"
                        value={passwordForm.newPassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                        required
                        minLength={6}
                        autoComplete="new-password"
                        style={{ paddingRight: '36px' }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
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
                        <i className={showNewPassword ? 'far fa-eye-slash' : 'far fa-eye'}></i>
                      </button>
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">
                      নতুন পাসওয়ার্ড নিশ্চিত করুন <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      className="form-control"
                      placeholder="আবার একই পাসওয়ার্ড লিখুন"
                      value={passwordForm.confirmPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                      required
                      minLength={6}
                      autoComplete="new-password"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingPassword}
                  className="btn-admin-primary"
                  style={{ background: '#0284c7', borderColor: '#0284c7', opacity: savingPassword ? 0.75 : 1 }}
                >
                  {savingPassword ? (
                    <>
                      <i className="fas fa-spinner fa-spin"></i> পরিবর্তন হচ্ছে...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-lock"></i> পাসওয়ার্ড পরিবর্তন করুন
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

