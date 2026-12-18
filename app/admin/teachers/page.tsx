'use client';

import React, { useState } from 'react';
import AdminLayout from '@/components/Admin/AdminLayout';
import { useSchool } from '@/context/SchoolContext';
import { Teacher } from '@/types/school';
import ProfileImageUpload from '@/components/Admin/ProfileImageUpload';

const TEACHER_PRESETS = [
  { label: 'প্রধান শিক্ষক', path: '/assets/images/headmaster.jpg' },
  { label: 'সহকারী প্র.', path: '/assets/images/asst_headmaster.jpg' },
  { label: 'শিক্ষিকা', path: '/assets/images/senior_teacher.jpg' },
  { label: 'সিনিয়র শিক্ষক (ফজলুর)', path: '/assets/images/fazlur-rahman.jpg' },
  { label: 'সহকারী শিক্ষক (খায়ের)', path: '/assets/images/khair.jpg' },
  { label: 'সহকারী শিক্ষক (ফকরুল)', path: '/assets/images/fukrul.jpg' },
  { label: 'সহকারী শিক্ষক (সোলাইমান)', path: '/assets/images/solaiman.jpg' },
  { label: 'অফিস স্টাফ (সালাম)', path: '/assets/images/salam.jpg' },
  { label: 'আইসিটি শিক্ষক (রবিউল)', path: '/assets/images/robiul_alam.jpg' },
  { label: 'সভাপতি', path: '/assets/images/chairman.jpg' },
];

const QUICK_ROLES = [
  'প্রধান শিক্ষক',
  'সহকারী প্রধান শিক্ষক',
  'সিনিয়র শিক্ষক',
  'সহকারী শিক্ষক',
  'অফিস সহকারী ও হিসাবরক্ষক',
  'কম্পিউটার অপারেটর',
  'ল্যাব সহকারী',
  'অফিস সহায়ক',
  'নিরাপত্তাকর্মী / নৈশপ্রহরী',
];

export default function AdminTeachersPage() {
  const { teachers, addTeacher, updateTeacher, deleteTeacher } = useSchool();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'teachers' | 'staff'>('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);

  const [form, setForm] = useState({
    name: '',
    role: '',
    subject: '',
    phone: '',
    edu: '',
    photo: '/assets/images/headmaster.jpg',
  });

  const isStaffRole = (role: string) => {
    const r = role.toLowerCase();
    return (
      r.includes('কর্মকর্তা') ||
      r.includes('কর্মচারী') ||
      r.includes('হিসাব') ||
      r.includes('অফিস') ||
      r.includes('কম্পিউটার') ||
      r.includes('সহায়ক') ||
      r.includes('এমএলএসএস') ||
      r.includes('প্রহরী') ||
      r.includes('গার্ড') ||
      r.includes('দপ্তরি') ||
      r.includes('স্টাফ') ||
      (r.includes('সহকারী') && !r.includes('শিক্ষক') && !r.includes('প্রধান'))
    );
  };

  const openAddModal = () => {
    setEditingTeacher(null);
    setForm({
      name: '',
      role: '',
      subject: '',
      phone: '',
      edu: '',
      photo: '/assets/images/headmaster.jpg',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (teacher: Teacher) => {
    setEditingTeacher(teacher);
    setForm({
      name: teacher.name,
      role: teacher.role,
      subject: teacher.subject,
      phone: teacher.phone,
      edu: teacher.edu,
      photo: teacher.photo || '/assets/images/headmaster.jpg',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.role.trim()) return;

    if (editingTeacher) {
      updateTeacher(editingTeacher.id, form);
    } else {
      addTeacher(form);
    }
    setIsModalOpen(false);
  };

  const staffCount = teachers.filter((t) => isStaffRole(t.role)).length;
  const facultyCount = teachers.length - staffCount;

  const filteredTeachers = teachers.filter((t) => {
    const matchesSearch =
      t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.phone && t.phone.includes(searchTerm));

    if (!matchesSearch) return false;

    if (categoryFilter === 'teachers') {
      return !isStaffRole(t.role);
    }
    if (categoryFilter === 'staff') {
      return isStaffRole(t.role);
    }
    return true;
  });

  return (
    <AdminLayout
      title="শিক্ষক ও কর্মকর্তা ডিরেক্টরি"
      subtitle="বিদ্যালয়ের সম্মানিত শিক্ষক ও কর্মচারীদের তথ্য, পদবি এবং প্রোফাইল ছবি নিয়ন্ত্রণ করুন"
    >
      <div className="admin-card">
        {/* Card Header with Category Filters and Search */}
        <div className="admin-card-header">
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
            <button type="button" className="btn-admin-primary" onClick={openAddModal}>
              <i className="fas fa-user-plus"></i> নতুন শিক্ষক / স্টাফ যুক্ত করুন
            </button>

            {/* Category Tabs */}
            <div style={{ display: 'flex', gap: '6px', background: '#f1f5f9', padding: '4px', borderRadius: '8px' }}>
              <button
                type="button"
                className={`btn-admin-outline ${categoryFilter === 'all' ? 'btn-admin-primary' : ''}`}
                onClick={() => setCategoryFilter('all')}
                style={{
                  border: 'none',
                  padding: '6px 12px',
                  fontSize: '0.8rem',
                  borderRadius: '6px',
                  background: categoryFilter === 'all' ? '#ea2027' : 'transparent',
                  color: categoryFilter === 'all' ? '#ffffff' : '#475569',
                  fontWeight: categoryFilter === 'all' ? 600 : 500,
                }}
              >
                সকল ({teachers.length})
              </button>
              <button
                type="button"
                className={`btn-admin-outline ${categoryFilter === 'teachers' ? 'btn-admin-primary' : ''}`}
                onClick={() => setCategoryFilter('teachers')}
                style={{
                  border: 'none',
                  padding: '6px 12px',
                  fontSize: '0.8rem',
                  borderRadius: '6px',
                  background: categoryFilter === 'teachers' ? '#ea2027' : 'transparent',
                  color: categoryFilter === 'teachers' ? '#ffffff' : '#475569',
                  fontWeight: categoryFilter === 'teachers' ? 600 : 500,
                }}
              >
                🎓 শিক্ষকমণ্ডলী ({facultyCount})
              </button>
              <button
                type="button"
                className={`btn-admin-outline ${categoryFilter === 'staff' ? 'btn-admin-primary' : ''}`}
                onClick={() => setCategoryFilter('staff')}
                style={{
                  border: 'none',
                  padding: '6px 12px',
                  fontSize: '0.8rem',
                  borderRadius: '6px',
                  background: categoryFilter === 'staff' ? '#ea2027' : 'transparent',
                  color: categoryFilter === 'staff' ? '#ffffff' : '#475569',
                  fontWeight: categoryFilter === 'staff' ? 600 : 500,
                }}
              >
                👔 কর্মকর্তা ও কর্মচারী ({staffCount})
              </button>
            </div>

            {/* Search Input */}
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                placeholder="নাম, বিষয় বা পদবি খুঁজুন..."
                className="form-control"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ width: '220px', paddingLeft: '32px', fontSize: '0.84rem' }}
              />
              <i
                className="fas fa-search"
                style={{ position: 'absolute', left: '10px', top: '10px', color: '#94a3b8' }}
              ></i>
            </div>
          </div>

          <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
            প্রদর্শিত: <strong>{filteredTeachers.length}</strong> জন
          </span>
        </div>

        {/* Teachers and Staff Table */}
        <div className="admin-table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th style={{ width: '70px' }}>ছবি</th>
                <th>নাম ও পদবি</th>
                <th>বিভাগ / বিষয়</th>
                <th>মোবাইল নম্বর</th>
                <th>শিক্ষাগত যোগ্যতা ও অভিজ্ঞতা</th>
                <th style={{ width: '100px', textAlign: 'center' }}>অ্যাকশন</th>
              </tr>
            </thead>
            <tbody>
              {filteredTeachers.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>
                    <i className="fas fa-users-slash" style={{ fontSize: '1.8rem', marginBottom: '8px', color: '#cbd5e1' }}></i>
                    <div>কোনো শিক্ষক বা কর্মচারীর তথ্য পাওয়া যায়নি</div>
                  </td>
                </tr>
              ) : (
                filteredTeachers.map((teacher) => {
                  const isStaff = isStaffRole(teacher.role);
                  return (
                    <tr key={teacher.id}>
                      <td>
                        <img
                          src={teacher.photo || '/assets/images/headmaster.jpg'}
                          alt={teacher.name}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = '/assets/images/headmaster.jpg';
                          }}
                          style={{
                            width: '48px',
                            height: '56px',
                            objectFit: 'cover',
                            borderRadius: '6px',
                            border: '1px solid #cbd5e1',
                            display: 'block',
                          }}
                        />
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, color: '#0f172a', fontSize: '0.95rem' }}>{teacher.name}</div>
                        <span
                          className={`admin-badge ${isStaff ? 'admin-badge-info' : 'admin-badge-warning'}`}
                          style={{ marginTop: '3px' }}
                        >
                          {isStaff ? '👔 ' : '🎓 '}
                          {teacher.role}
                        </span>
                      </td>
                      <td>
                        <span style={{ fontWeight: 500, color: '#334155' }}>{teacher.subject || '—'}</span>
                      </td>
                      <td>
                        <span style={{ color: '#0284c7', fontSize: '0.85rem' }}>
                          <i className="fas fa-phone-alt" style={{ marginRight: '5px' }}></i>
                          {teacher.phone || 'অফিস'}
                        </span>
                      </td>
                      <td>
                        <span style={{ fontSize: '0.82rem', color: '#64748b' }}>{teacher.edu || '—'}</span>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                          <button
                            type="button"
                            onClick={() => openEditModal(teacher)}
                            className="btn-action-icon btn-action-edit"
                            title="সম্পাদনা করুন"
                          >
                            <i className="fas fa-edit"></i>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (confirm(`আপনি কি "${teacher.name}"-কে তালিকা থেকে মুছে ফেলতে চান?`)) {
                                deleteTeacher(teacher.id);
                              }
                            }}
                            className="btn-action-icon btn-action-delete"
                            title="মুছে ফেলুন"
                          >
                            <i className="fas fa-trash-alt"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Teacher & Staff Modal */}
      {isModalOpen && (
        <div className="admin-modal-backdrop" onClick={() => setIsModalOpen(false)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '680px' }}>
            <div className="admin-card-header">
              <div className="admin-card-title">
                <i className="fas fa-user-edit" style={{ color: '#ea2027' }}></i>{' '}
                {editingTeacher ? 'শিক্ষক / কর্মকর্তার তথ্য সম্পাদনা' : 'নতুন শিক্ষক ও কর্মচারী নিবন্ধন'}
              </div>
              <button
                type="button"
                className="btn-action-icon"
                onClick={() => setIsModalOpen(false)}
                style={{ border: 'none' }}
              >
                &times;
              </button>
            </div>
            <div className="admin-card-body">
              <form onSubmit={handleSubmit}>
                {/* Profile Photo Uploader Component with Device Upload & Auto-Compression */}
                <ProfileImageUpload
                  label="শিক্ষক / কর্মচারীর প্রোফাইল ছবি"
                  currentImage={form.photo}
                  onImageChange={(newPhoto) => setForm((prev) => ({ ...prev, photo: newPhoto }))}
                  defaultPresetImage="/assets/images/headmaster.jpg"
                  presets={TEACHER_PRESETS}
                  helpText="আপনার ডিভাইস (মোবাইল বা পিসি) থেকে ছবি আপলোড করুন। ক্যামেরা ফটো স্বয়ংক্রিয়ভাবে অপ্টিমাইজ হয়ে দ্রুত লোড হবে।"
                />

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">
                      পূর্ণ নাম <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="যেমন: মো: আবুল বশার / ফজলুর রহমান"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">
                      পদবি / দায়িত্ব <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="যেমন: সিনিয়র শিক্ষক / অফিস সহকারী"
                      value={form.role}
                      onChange={(e) => setForm({ ...form, role: e.target.value })}
                      required
                    />
                  </div>
                </div>

                {/* Quick Role Suggestions */}
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ fontSize: '0.74rem', color: '#64748b', fontWeight: 600, marginBottom: '6px' }}>
                    পদবির দ্রুত নির্বাচন:
                  </div>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {QUICK_ROLES.map((roleName, idx) => (
                      <button
                        key={idx}
                        type="button"
                        className="btn-admin-outline"
                        style={{
                          padding: '2px 8px',
                          fontSize: '0.72rem',
                          background: form.role === roleName ? '#fee2e2' : '#ffffff',
                          borderColor: form.role === roleName ? '#ea2027' : '#cbd5e1',
                          color: form.role === roleName ? '#ea2027' : '#334155',
                        }}
                        onClick={() => setForm({ ...form, role: roleName })}
                      >
                        {roleName}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">বিষয় / বিভাগ / শাখা</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="যেমন: গণিত / বিজ্ঞান / সাধারণ প্রশাসন / আইসিটি"
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">মোবাইল নম্বর</label>
                    <input
                      type="tel"
                      className="form-control"
                      placeholder="০১৭১xxxxxxx"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </div>
                </div>

                <div style={{ marginBottom: '20px' }}>
                  <label className="form-label">শিক্ষাগত যোগ্যতা ও অভিজ্ঞতা</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="যেমন: এম.এ, বি.এড (১ম শ্রেণি) | অভিজ্ঞতা: ১৫ বছর"
                    value={form.edu}
                    onChange={(e) => setForm({ ...form, edu: e.target.value })}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                  <button
                    type="button"
                    className="btn-admin-outline"
                    onClick={() => setIsModalOpen(false)}
                  >
                    বাতিল
                  </button>
                  <button type="submit" className="btn-admin-primary">
                    <i className="fas fa-save"></i> সংরক্ষণ করুন
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
