'use client';

import React, { useState } from 'react';
import AdminLayout from '@/components/Admin/AdminLayout';
import { useSchool } from '@/context/SchoolContext';
import { SchoolInfo } from '@/types/school';
import ProfileImageUpload from '@/components/Admin/ProfileImageUpload';

export default function AdminSettingsPage() {
  const { schoolInfo, updateSchoolInfo, resetAllData } = useSchool();
  const [savedSuccess, setSavedSuccess] = useState(false);

  const [form, setForm] = useState<SchoolInfo>({ ...schoolInfo });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSchoolInfo(form);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleExportData = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(form, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `kbss_settings_backup_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleReset = () => {
    if (confirm('আপনি কি নিশ্চিত যে সকল সেটিংস ও ডাটা ফ্যাক্টরি ডিফল্টে ফিরিয়ে নিতে চান? এতে আপনার করা সকল সাম্প্রতিক পরিবর্তন রিসেট হয়ে যাবে।')) {
      resetAllData();
      alert('সকল ডাটা সফলভাবে প্রাথমিক অবস্থায় রিসেট করা হয়েছে!');
      window.location.reload();
    }
  };

  return (
    <AdminLayout
      title="ওয়েবসাইট ও প্রাতিষ্ঠানিক সেটিংস"
      subtitle="বিদ্যালয়ের মূল পরিচিতি, EIIN, যোগাযোগের নম্বর, পরিসংখ্যান ও ডেভেলপার প্রোফাইল নিয়ন্ত্রণ করুন"
    >
      {savedSuccess && (
        <div
          style={{
            background: '#dcfce7',
            color: '#15803d',
            padding: '12px 18px',
            borderRadius: '8px',
            marginBottom: '20px',
            fontWeight: 600,
          }}
        >
          <i className="fas fa-check-circle" style={{ marginRight: '8px' }}></i> সকল তথ্য সফলভাবে সংরক্ষিত হয়েছে এবং লাইভ
          ওয়েবসাইটে তাৎক্ষণিকভাবে হালনাগাদ হয়েছে!
        </div>
      )}

      <form onSubmit={handleSave}>
        {/* Section 1: Basic Identity */}
        <div className="admin-card">
          <div className="admin-card-header">
            <div className="admin-card-title">
              <i className="fas fa-school" style={{ color: '#ea2027' }}></i> বিদ্যালয়ের মূল পরিচয় ও সরকারি অনুমোদন
            </div>
          </div>
          <div className="admin-card-body">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">বিদ্যালয়ের নাম (বাংলায়)</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.schoolNameBn}
                  onChange={(e) => setForm({ ...form, schoolNameBn: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">বিদ্যালয়ের নাম (ইংরেজিতে)</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.schoolNameEn}
                  onChange={(e) => setForm({ ...form, schoolNameEn: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">EIIN নম্বর</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.eiin}
                  onChange={(e) => setForm({ ...form, eiin: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">বিদ্যালয় কোড</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.schoolCode}
                  onChange={(e) => setForm({ ...form, schoolCode: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">প্রতিষ্ঠা সাল</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.estYear}
                  onChange={(e) => setForm({ ...form, estYear: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">শিক্ষা বোর্ড</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.board}
                  onChange={(e) => setForm({ ...form, board: e.target.value })}
                  required
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Campus Address & Contact */}
        <div className="admin-card">
          <div className="admin-card-header">
            <div className="admin-card-title">
              <i className="fas fa-map-marker-alt" style={{ color: '#0284c7' }}></i> ক্যাম্পাস ঠিকানা ও যোগাযোগ ব্যবস্থা
            </div>
          </div>
          <div className="admin-card-body">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">গ্রাম / এলাকা</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.village}
                  onChange={(e) => setForm({ ...form, village: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">ডাকঘর</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.postOffice}
                  onChange={(e) => setForm({ ...form, postOffice: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">উপজেলা</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.upazila}
                  onChange={(e) => setForm({ ...form, upazila: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">জেলা</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.district}
                  onChange={(e) => setForm({ ...form, district: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">অফিস মোবাইল ১</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.phone1}
                  onChange={(e) => setForm({ ...form, phone1: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">প্রধান শিক্ষক মোবাইল ২</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.phone2}
                  onChange={(e) => setForm({ ...form, phone2: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">অফিসিয়াল ইমেইল</label>
                <input
                  type="email"
                  className="form-control"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <div style={{ marginBottom: '14px' }}>
              <label className="form-label">অফিস কার্যসময়</label>
              <input
                type="text"
                className="form-control"
                value={form.officeHours}
                onChange={(e) => setForm({ ...form, officeHours: e.target.value })}
                required
              />
            </div>

            <div style={{ marginBottom: '18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', flexWrap: 'wrap', gap: '8px' }}>
                <label className="form-label" style={{ margin: 0 }}>গুগল ম্যাপ এমবেড আইফ্রেম URL</label>
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      mapEmbedUrl:
                        'https://maps.google.com/maps?q=Kali+Bazar+Secondary+School,+Monipur,+Kalir+Bazar,+Cumilla&t=&z=16&ie=UTF8&iwloc=&output=embed',
                    })
                  }
                  style={{
                    background: '#0284c7',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '4px',
                    padding: '3px 10px',
                    fontSize: '0.76rem',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <i className="fas fa-crosshairs"></i> বিদ্যালয়ের সঠিক লোকেশন প্রিসেট দিন
                </button>
              </div>
              <input
                type="text"
                className="form-control"
                value={form.mapEmbedUrl}
                onChange={(e) => setForm({ ...form, mapEmbedUrl: e.target.value })}
                placeholder="https://maps.google.com/maps?q=...&output=embed"
              />
              <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '4px' }}>
                * কালী বাজার মাধ্যমিক বিদ্যালয় (মণিপুর, কালীবাজার, কুমিল্লা সদর দক্ষিণ) এর গুগল ম্যাপ লোকেশন।
              </p>

              {form.mapEmbedUrl && (
                <div style={{ marginTop: '10px', borderRadius: '8px', overflow: 'hidden', border: '1px solid #cbd5e1', height: '160px' }}>
                  <iframe
                    src={form.mapEmbedUrl}
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    loading="lazy"
                    title="Google Map Preview"
                  ></iframe>
                </div>
              )}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">ফেসবুক পেজ লিঙ্ক</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.facebookUrl}
                  onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">ইউটিউব চ্যানেল লিঙ্ক</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.youtubeUrl}
                  onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Live Stats Counters */}
        <div className="admin-card">
          <div className="admin-card-header">
            <div className="admin-card-title">
              <i className="fas fa-chart-line" style={{ color: '#ffc000' }}></i> হোমপেজ পরিসংখ্যান কাউন্টার
            </div>
          </div>
          <div className="admin-card-body">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">প্রতিষ্ঠা সাল কাউন্টার</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.stats.est}
                  onChange={(e) =>
                    setForm({ ...form, stats: { ...form.stats, est: e.target.value } })
                  }
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">বর্তমান শিক্ষার্থী</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.stats.students}
                  onChange={(e) =>
                    setForm({ ...form, stats: { ...form.stats, students: e.target.value } })
                  }
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">শিক্ষক ও স্টাফ</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.stats.teachers}
                  onChange={(e) =>
                    setForm({ ...form, stats: { ...form.stats, teachers: e.target.value } })
                  }
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">এসএসসি গড় পাসের হার</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.stats.passRate}
                  onChange={(e) =>
                    setForm({ ...form, stats: { ...form.stats, passRate: e.target.value } })
                  }
                  required
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 4: Developer Profile */}
        <div className="admin-card">
          <div className="admin-card-header">
            <div className="admin-card-title">
              <i className="fas fa-laptop-code" style={{ color: '#10b981' }}></i> ফুটার ডেভেলপার প্রোফাইল কার্ড
            </div>
          </div>
          <div className="admin-card-body">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">ডেভেলপারের নাম</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.developer.name}
                  onChange={(e) =>
                    setForm({ ...form, developer: { ...form.developer, name: e.target.value } })
                  }
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">পদবি / Role</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.developer.role}
                  onChange={(e) =>
                    setForm({ ...form, developer: { ...form.developer, role: e.target.value } })
                  }
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">কোম্পানি / Agency</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.developer.company}
                  onChange={(e) =>
                    setForm({ ...form, developer: { ...form.developer, company: e.target.value } })
                  }
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">ডেভেলপার ফোন</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.developer.phone}
                  onChange={(e) =>
                    setForm({ ...form, developer: { ...form.developer, phone: e.target.value } })
                  }
                />
              </div>
              <div className="form-group">
                <label className="form-label">ডেভেলপার ইমেইল</label>
                <input
                  type="email"
                  className="form-control"
                  value={form.developer.email}
                  onChange={(e) =>
                    setForm({ ...form, developer: { ...form.developer, email: e.target.value } })
                  }
                />
              </div>
            </div>

            <div style={{ marginTop: '16px' }}>
              <ProfileImageUpload
                label="ডেভেলপার প্রোফাইল কার্ডের ছবি"
                currentImage={form.developer.avatar}
                onImageChange={(newAvatar) =>
                  setForm({ ...form, developer: { ...form.developer, avatar: newAvatar } })
                }
                defaultPresetImage="/assets/images/dev_profile.jpg"
                presets={[
                  { label: 'ডিফল্ট ডেভেলপার ছবি', path: '/assets/images/dev_profile.jpg' },
                ]}
                aspectRatio="square"
                helpText="ডিভাইস থেকে ডেভেলপার প্রোফাইলের ছবি আপলোড করতে পারেন。"
              />
            </div>
          </div>
        </div>

        {/* Submit Actions */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '24px 0' }}>
          <button type="submit" className="btn-admin-primary" style={{ padding: '12px 28px', fontSize: '1rem' }}>
            <i className="fas fa-save"></i> সকল সেটিংস সংরক্ষণ করুন
          </button>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="button" className="btn-admin-outline" onClick={handleExportData}>
              <i className="fas fa-download"></i> ডাটা ব্যাকআপ ডাউনলোড (JSON)
            </button>
            <button
              type="button"
              className="btn-admin-outline"
              style={{ color: '#dc2626', borderColor: '#fca5a5' }}
              onClick={handleReset}
            >
              <i className="fas fa-undo"></i> ফ্যাক্টরি রিসেট
            </button>
          </div>
        </div>
      </form>
    </AdminLayout>
  );
}
