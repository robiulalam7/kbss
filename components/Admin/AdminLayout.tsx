'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useSchool } from '@/context/SchoolContext';

interface AdminLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
}

export default function AdminLayout({ children, title, subtitle }: AdminLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    schoolInfo,
    admissions,
    messages,
    notices,
    currentUser,
    logoutUser,
    adminWritesEnabled,
    lastSyncError,
    clearSyncError,
  } = useSchool();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  // Server middleware (middleware.ts) enforces Supabase Auth for all /admin/* routes.
  // Do NOT redirect client-side on transient adminWritesEnabled state (causes login bounce).

  const pendingAdmissions = admissions.filter((a) => a.status === 'Pending').length;
  const unreadMessages = messages.filter((m) => !m.isRead).length;

  const navItems = [
    { href: '/admin', icon: 'fas fa-tachometer-alt', label: 'ড্যাশবোর্ড (Overview)' },
    { href: '/admin/notices', icon: 'fas fa-bullhorn', label: 'নোটিশ বোর্ড', badge: notices.length },
    { href: '/admin/teachers', icon: 'fas fa-chalkboard-teacher', label: 'শিক্ষক, SMC ও স্টাফ' },
    {
      href: '/admin/admissions',
      icon: 'fas fa-user-graduate',
      label: 'অনলাইন ভর্তি আবেদন',
      badge: pendingAdmissions > 0 ? pendingAdmissions : undefined,
    },
    { href: '/admin/fees', icon: 'fas fa-money-check-alt', label: 'ফি ও ভর্তি যোগ্যতা' },
    { href: '/admin/results', icon: 'fas fa-poll', label: 'ফলাফল ও মার্কশিট' },
    { href: '/admin/resources', icon: 'fas fa-book-open', label: 'স্টাডি রিসোর্স (PDF/DOC)' },
    { href: '/admin/slides', icon: 'fas fa-sliders-h', label: 'স্লাইডার ও জরুরি নোটিশ' },
    { href: '/admin/speeches', icon: 'fas fa-quote-left', label: 'সভাপতি ও প্রধান শিক্ষক বাণী' },
    { href: '/admin/gallery', icon: 'fas fa-images', label: 'ফটো গ্যালারি' },
    {
      href: '/admin/messages',
      icon: 'fas fa-envelope',
      label: 'ইনবক্স বার্তা',
      badge: unreadMessages > 0 ? unreadMessages : undefined,
    },
    { href: '/admin/settings', icon: 'fas fa-cogs', label: 'ওয়েবসাইট সেটিংস' },
    { href: '/admin/admins', icon: 'fas fa-user-shield', label: 'সুপার অ্যাডমিন' },
  ];

  const handleLogout = async () => {
    setIsLeaving(true);
    await logoutUser();
    router.push('/admin/login');
    router.refresh();
  };

  const handleVisitLiveSite = async (e: React.MouseEvent) => {
    e.preventDefault();
    setIsLeaving(true);
    await logoutUser();
    window.location.href = '/';
  };

  return (
    <div className="admin-wrapper">
      {sidebarOpen && (
        <div
          className="admin-sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}
      {/* Sidebar */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="admin-sidebar-header">
          <img src="/assets/images/kbss_logo.png" alt="Logo" className="admin-logo-img" />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="admin-brand-title">{schoolInfo.schoolNameBn}</div>
            <span className="admin-brand-sub">সুপার অ্যাডমিন প্যানেল</span>
          </div>
          <button
            type="button"
            className="admin-sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close Sidebar"
          >
            <i className="fas fa-times"></i>
          </button>
        </div>

        <nav className="admin-nav">
          <div className="admin-nav-group-title">ওয়েবসাইট কন্ট্রোল</div>
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`admin-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <i className={item.icon} style={{ width: '20px', textAlign: 'center' }}></i>
                <span>{item.label}</span>
                {item.badge !== undefined && <span className="admin-nav-badge">{item.badge}</span>}
              </Link>
            );
          })}

          <div className="admin-nav-group-title" style={{ marginTop: '16px' }}>
            দ্রুত লিঙ্ক
          </div>
          <a href="/" onClick={handleVisitLiveSite} className="admin-nav-item">
            <i className="fas fa-external-link-alt" style={{ width: '20px', textAlign: 'center' }}></i>
            <span>মূল ওয়েবসাইট দেখুন</span>
          </a>
        </nav>

        <div className="admin-sidebar-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <img
              src="/assets/images/kbss_logo.png"
              alt="KBSS Logo"
              style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'contain', background: '#ffffff', padding: '2px', border: '1px solid #ffc000' }}
            />
            <div>
              <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#fff' }}>Super Admin</div>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>EIIN: 105699</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            title="লগআউট"
            style={{
              background: 'none',
              border: 'none',
              color: '#ef4444',
              cursor: 'pointer',
              fontSize: '1.1rem',
            }}
          >
            <i className="fas fa-sign-out-alt"></i>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="admin-content-area">
        {/* Topbar */}
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="btn-action-icon"
              style={{ display: 'inline-flex' }}
              aria-label="Toggle Navigation"
            >
              <i className="fas fa-bars"></i>
            </button>
            <div style={{ minWidth: 0 }}>
              <h2 className="admin-topbar-title">{title}</h2>
              {subtitle && <p className="admin-topbar-subtitle">{subtitle}</p>}
            </div>
          </div>

          <div className="admin-topbar-right">
            <a
              href="/"
              onClick={handleVisitLiveSite}
              className="btn-admin-outline"
              style={{ padding: '7px 14px', fontSize: '0.82rem' }}
            >
              <i className="fas fa-globe"></i> লাইভ সাইট
            </a>

            <button
              type="button"
              onClick={handleLogout}
              className="btn-admin-outline"
              style={{ padding: '7px 14px', fontSize: '0.82rem', color: '#dc2626', borderColor: '#fca5a5' }}
            >
              <i className="fas fa-sign-out-alt"></i> লগআউট
            </button>
          </div>
        </header>

        {/* Page Container */}
        <div className="admin-main-container">
          {!isLeaving && adminWritesEnabled === false && (
            <div
              style={{
                background: '#fffbeb',
                border: '1px solid #f59e0b',
                color: '#92400e',
                padding: '12px 16px',
                borderRadius: '10px',
                marginBottom: '16px',
                fontSize: '0.86rem',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
              }}
            >
              <i className="fas fa-exclamation-triangle" style={{ color: '#d97706', fontSize: '1.1rem' }}></i>
              <div>
                সেশন মেয়াদোত্তীর্ণ হয়েছে। পুনরায়{' '}
                <Link href="/admin/login" style={{ color: '#b45309', textDecoration: 'underline', fontWeight: 600 }}>
                  লগইন
                </Link>{' '}
                করুন।
              </div>
            </div>
          )}

          {lastSyncError && (
            <div
              style={{
                background: '#fef2f2',
                border: '1px solid #ef4444',
                color: '#991b1b',
                padding: '10px 16px',
                borderRadius: '10px',
                marginBottom: '16px',
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
              }}
            >
              <div>
                <i className="fas fa-times-circle" style={{ marginRight: '8px' }}></i>
                {lastSyncError}
              </div>
              <button
                type="button"
                onClick={clearSyncError}
                style={{ background: 'none', border: 'none', color: '#991b1b', cursor: 'pointer', fontSize: '1rem' }}
                aria-label="Dismiss error"
              >
                &times;
              </button>
            </div>
          )}

          {children}
        </div>
      </div>
    </div>
  );
}
