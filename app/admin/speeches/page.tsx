'use client';

import React, { useState, useEffect } from 'react';
import AdminLayout from '@/components/Admin/AdminLayout';
import { useSchool } from '@/context/SchoolContext';

import ProfileImageUpload from '@/components/Admin/ProfileImageUpload';

export default function AdminSpeechesPage() {
  const { schoolInfo, updateSchoolInfo } = useSchool();
  const [activeTab, setActiveTab] = useState<'chairman' | 'headmaster'>('chairman');
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Chairman state
  const [chairmanForm, setChairmanForm] = useState({
    name: schoolInfo.chairman.name,
    title: schoolInfo.chairman.title,
    photo: schoolInfo.chairman.photo,
    summary: schoolInfo.chairman.summary,
    speechText: schoolInfo.chairman.speech.join('\n\n'),
  });

  // Headmaster state
  const [headmasterForm, setHeadmasterForm] = useState({
    name: schoolInfo.headmaster.name,
    title: schoolInfo.headmaster.title,
    photo: schoolInfo.headmaster.photo,
    summary: schoolInfo.headmaster.summary,
    speechText: schoolInfo.headmaster.speech.join('\n\n'),
  });

  useEffect(() => {
    setChairmanForm({
      name: schoolInfo.chairman.name,
      title: schoolInfo.chairman.title,
      photo: schoolInfo.chairman.photo,
      summary: schoolInfo.chairman.summary,
      speechText: schoolInfo.chairman.speech.join('\n\n'),
    });
    setHeadmasterForm({
      name: schoolInfo.headmaster.name,
      title: schoolInfo.headmaster.title,
      photo: schoolInfo.headmaster.photo,
      summary: schoolInfo.headmaster.summary,
      speechText: schoolInfo.headmaster.speech.join('\n\n'),
    });
  }, [schoolInfo.chairman, schoolInfo.headmaster]);

  const handleSaveChairman = (e: React.FormEvent) => {
    e.preventDefault();
    updateSchoolInfo({
      chairman: {
        ...schoolInfo.chairman,
        name: chairmanForm.name,
        title: chairmanForm.title,
        photo: chairmanForm.photo,
        summary: chairmanForm.summary,
        speech: chairmanForm.speechText.split('\n\n').filter((p) => p.trim() !== ''),
      },
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleSaveHeadmaster = (e: React.FormEvent) => {
    e.preventDefault();
    updateSchoolInfo({
      headmaster: {
        ...schoolInfo.headmaster,
        name: headmasterForm.name,
        title: headmasterForm.title,
        photo: headmasterForm.photo,
        summary: headmasterForm.summary,
        speech: headmasterForm.speechText.split('\n\n').filter((p) => p.trim() !== ''),
      },
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <AdminLayout
      title="সভাপতি ও প্রধান শিক্ষকের বাণী নিয়ন্ত্রণ"
      subtitle="বিদ্যালয়ের শীর্ষ নেতৃত্বের ছবি, বার্তা, সংক্ষিপ্ত উদ্ধৃতি ও বিস্তারিত ভাষণ সম্পাদনা করুন"
    >
      {savedSuccess && (
        <div
          style={{
            background: '#dcfce7',
            color: '#15803d',
            padding: '12px 18px',
            borderRadius: '8px',
            marginBottom: '20px',
            fontSize: '0.9rem',
            fontWeight: 600,
          }}
        >
          <i className="fas fa-check-circle" style={{ marginRight: '8px' }}></i> বাণী সফলভাবে সংরক্ষিত হয়েছে এবং লাইভ
          সাইটে আপডেট হয়েছে!
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        <button
          type="button"
          className={`btn-admin-primary ${activeTab === 'chairman' ? '' : 'btn-admin-outline'}`}
          onClick={() => setActiveTab('chairman')}
          style={activeTab !== 'chairman' ? { background: '#ffffff' } : {}}
        >
          <i className="fas fa-award"></i> সভাপতির বাণী ও প্রোফাইল
        </button>
        <button
          type="button"
          className={`btn-admin-primary ${activeTab === 'headmaster' ? '' : 'btn-admin-outline'}`}
          onClick={() => setActiveTab('headmaster')}
          style={activeTab !== 'headmaster' ? { background: '#ffffff' } : {}}
        >
          <i className="fas fa-graduation-cap"></i> প্রধান শিক্ষকের বক্তব্য ও প্রোফাইল
        </button>
      </div>

      {activeTab === 'chairman' ? (
        <div className="admin-card">
          <div className="admin-card-header">
            <div className="admin-card-title">
              <i className="fas fa-user-tie" style={{ color: '#ffc000' }}></i> ম্যানেজিং কমিটি সভাপতির বাণী সম্পাদনা
            </div>
          </div>
          <div className="admin-card-body">
            <form onSubmit={handleSaveChairman}>
              {/* Chairman Profile Image with Device Upload */}
              <ProfileImageUpload
                label="ম্যানেজিং কমিটি সভাপতির অফিসিয়াল প্রোফাইল ছবি"
                currentImage={chairmanForm.photo}
                onImageChange={(newPhoto) => setChairmanForm((prev) => ({ ...prev, photo: newPhoto }))}
                defaultPresetImage="/assets/images/kbss_logo.png"
                presets={[{ label: 'বিদ্যালয় লোগো', path: '/assets/images/kbss_logo.png' }]}
                helpText="ডিভাইস (কম্পিউটার বা মোবাইল) থেকে সভাপতির ছবি আপলোড করুন। ফাইলটি স্বয়ংক্রিয়ভাবে কম্প্রেস হয়ে স্থায়ীভাবে সংরক্ষিত হবে।"
              />

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">সভাপতির পূর্ণ নাম</label>
                  <input
                    type="text"
                    className="form-control"
                    value={chairmanForm.name}
                    onChange={(e) => setChairmanForm({ ...chairmanForm, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">পদবি ও পরিচিতি</label>
                  <input
                    type="text"
                    className="form-control"
                    value={chairmanForm.title}
                    onChange={(e) => setChairmanForm({ ...chairmanForm, title: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label className="form-label">হোমপেজ কার্ডের সংক্ষিপ্ত কোট (Summary Quote)</label>
                <textarea
                  className="form-control"
                  rows={3}
                  value={chairmanForm.summary}
                  onChange={(e) => setChairmanForm({ ...chairmanForm, summary: e.target.value })}
                  required
                ></textarea>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label className="form-label">সম্পূর্ণ বাণী / ভাষণ (প্যারাগ্রাফ আলাদা করতে ডাবল এন্টার দিন)</label>
                <textarea
                  className="form-control"
                  rows={8}
                  value={chairmanForm.speechText}
                  onChange={(e) => setChairmanForm({ ...chairmanForm, speechText: e.target.value })}
                  required
                ></textarea>
              </div>

              <button type="submit" className="btn-admin-primary">
                <i className="fas fa-save"></i> সভাপতির বাণী ও প্রোফাইল সংরক্ষণ করুন
              </button>
            </form>
          </div>
        </div>
      ) : (
        <div className="admin-card">
          <div className="admin-card-header">
            <div className="admin-card-title">
              <i className="fas fa-user-graduate" style={{ color: '#ea2027' }}></i> প্রধান শিক্ষকের বক্তব্য সম্পাদনা
            </div>
          </div>
          <div className="admin-card-body">
            <form onSubmit={handleSaveHeadmaster}>
              {/* Headmaster Profile Image with Device Upload */}
              <ProfileImageUpload
                label="প্রধান শিক্ষকের অফিসিয়াল প্রোফাইল ছবি"
                currentImage={headmasterForm.photo}
                onImageChange={(newPhoto) => setHeadmasterForm((prev) => ({ ...prev, photo: newPhoto }))}
                defaultPresetImage="/assets/images/headmaster.jpg"
                presets={[
                  { label: 'প্রধান শিক্ষক', path: '/assets/images/headmaster.jpg' },
                  { label: 'সহকারী প্রধান শিক্ষক', path: '/assets/images/asst_headmaster.jpg' },
                  { label: 'শিক্ষিকা', path: '/assets/images/senior_teacher.jpg' },
                ]}
                helpText="ডিভাইস থেকে প্রধান শিক্ষকের ছবি আপলোড করুন। এটি স্বয়ংক্রিয়ভাবে অপ্টিমাইজ হবে এবং হোমপেজে দৃশ্যমান হবে।"
              />

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">প্রধান শিক্ষকের পূর্ণ নাম</label>
                  <input
                    type="text"
                    className="form-control"
                    value={headmasterForm.name}
                    onChange={(e) => setHeadmasterForm({ ...headmasterForm, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">পদবি ও শিক্ষাগত ডিগ্রি</label>
                  <input
                    type="text"
                    className="form-control"
                    value={headmasterForm.title}
                    onChange={(e) => setHeadmasterForm({ ...headmasterForm, title: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label className="form-label">হোমপেজ কার্ডের সংক্ষিপ্ত কোট (Summary Quote)</label>
                <textarea
                  className="form-control"
                  rows={3}
                  value={headmasterForm.summary}
                  onChange={(e) => setHeadmasterForm({ ...headmasterForm, summary: e.target.value })}
                  required
                ></textarea>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label className="form-label">সম্পূর্ণ বক্তব্য (প্যারাগ্রাফ আলাদা করতে ডাবল এন্টার দিন)</label>
                <textarea
                  className="form-control"
                  rows={8}
                  value={headmasterForm.speechText}
                  onChange={(e) => setHeadmasterForm({ ...headmasterForm, speechText: e.target.value })}
                  required
                ></textarea>
              </div>

              <button type="submit" className="btn-admin-primary">
                <i className="fas fa-save"></i> প্রধান শিক্ষকের বক্তব্য সংরক্ষণ করুন
              </button>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
