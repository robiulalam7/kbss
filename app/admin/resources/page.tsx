'use client';

import React, { useEffect, useState, useRef } from 'react';
import AdminLayout from '@/components/Admin/AdminLayout';
import { StudyResource } from '@/types/school';

const CLASS_OPTIONS = [
  'সকল শ্রেণি',
  '৬ষ্ঠ শ্রেণি',
  '৭ম শ্রেণি',
  '৮ম শ্রেণি',
  '৯ম শ্রেণি',
  '১০ম শ্রেণি',
];

const GROUP_OPTIONS = [
  'সকল বিভাগ',
  'সাধারণ',
  'বিজ্ঞান',
  'ব্যবসায় শিক্ষা',
  'মানবিক',
];

export default function AdminStudyResourcesPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [resources, setResources] = useState<StudyResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [filterClass, setFilterClass] = useState('সকল শ্রেণি');
  const [uploadMode, setUploadMode] = useState<'file' | 'link'>('file');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [form, setForm] = useState({
    title: '',
    subject: '',
    className: 'সকল শ্রেণি',
    studentGroup: 'সকল বিভাগ',
    description: '',
    externalUrl: '',
  });

  const loadResources = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/resources', { cache: 'no-store' });
      const json = await res.json();
      if (json?.success && Array.isArray(json.data)) {
        setResources(json.data);
      }
    } catch (err) {
      console.error('Failed to load resources:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResources();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (!form.title.trim()) {
      setMessage({ type: 'error', text: 'রিসোর্সের শিরোনাম লিখুন।' });
      return;
    }

    setUploading(true);
    try {
      let fileUrl = '';
      let fileName = '';
      let fileType: 'pdf' | 'doc' | 'docx' | 'link' = 'link';
      let fileSize = '';
      let storagePath = '';

      if (uploadMode === 'file') {
        if (!selectedFile) {
          setMessage({ type: 'error', text: 'অনুগ্রহ করে একটি PDF, DOC অথবা DOCX ফাইল নির্বাচন করুন।' });
          setUploading(false);
          return;
        }

        const formData = new FormData();
        formData.append('file', selectedFile);

        const uploadRes = await fetch('/api/resources/upload', {
          method: 'POST',
          body: formData,
        });
        const uploadJson = await uploadRes.json();

        if (!uploadRes.ok || !uploadJson?.success) {
          setMessage({
            type: 'error',
            text: uploadJson?.error || 'ফাইল আপলোড ব্যর্থ হয়েছে। (বড় ফাইল ৪.৫ MB এর বেশি হলে বাহ্যিক লিঙ্ক ব্যবহার করুন)',
          });
          setUploading(false);
          return;
        }

        fileUrl = uploadJson.fileUrl;
        fileName = uploadJson.fileName;
        fileType = uploadJson.fileType;
        fileSize = uploadJson.fileSize;
        storagePath = uploadJson.storagePath;
      } else {
        const trimmedUrl = form.externalUrl.trim();
        if (!/^https?:\/\//i.test(trimmedUrl)) {
          setMessage({ type: 'error', text: 'বৈধ https:// লিঙ্ক দিন (যেমন Google Drive বা PDF URL)।' });
          setUploading(false);
          return;
        }
        fileUrl = trimmedUrl;
        fileName = form.title.trim();
        fileType = 'link';
        fileSize = 'External';
      }

      const saveRes = await fetch('/api/resources', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: form.title.trim(),
          subject: form.subject.trim(),
          className: form.className,
          studentGroup: form.studentGroup,
          description: form.description.trim(),
          fileUrl,
          fileName,
          fileType,
          fileSize,
          storagePath,
        }),
      });
      const saveJson = await saveRes.json();

      if (!saveRes.ok || !saveJson?.success) {
        setMessage({ type: 'error', text: saveJson?.error || 'রিসোর্স সংরক্ষণ ব্যর্থ হয়েছে।' });
        setUploading(false);
        return;
      }

      setResources((prev) => [saveJson.data, ...prev]);
      setForm({
        title: '',
        subject: '',
        className: 'সকল শ্রেণি',
        studentGroup: 'সকল বিভাগ',
        description: '',
        externalUrl: '',
      });
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setMessage({ type: 'success', text: 'স্টাডি রিসোর্স সফলভাবে Supabase-এ আপলোড ও প্রকাশিত হয়েছে!' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.message || 'আপলোড করতে সমস্যা হয়েছে।' });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (item: StudyResource) => {
    if (!confirm(`আপনি কি "${item.title}" মুছে ফেলতে চান?`)) return;

    try {
      const res = await fetch(`/api/resources?id=${encodeURIComponent(item.id)}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (res.ok && json?.success) {
        setResources((prev) => prev.filter((r) => r.id !== item.id));
        setMessage({ type: 'success', text: 'রিসোর্সটি সফলভাবে মুছে ফেলা হয়েছে।' });
      } else {
        setMessage({ type: 'error', text: json?.error || 'মুছতে সমস্যা হয়েছে।' });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.message || 'নেটওয়ার্ক সমস্যা।' });
    }
  };

  const filteredResources =
    filterClass === 'সকল শ্রেণি'
      ? resources
      : resources.filter((r) => r.className === filterClass || r.className === 'সকল শ্রেণি');

  return (
    <AdminLayout
      title="স্টাডি রিসোর্স (PDF / DOC)"
      subtitle="শিক্ষার্থীদের অ্যাকাউন্টে সাজেশন, লেকচার শিট, অ্যাসাইনমেন্ট ও নোটস আপলোড করুন"
    >
      {message && (
        <div
          style={{
            background: message.type === 'success' ? '#dcfce7' : '#fee2e2',
            color: message.type === 'success' ? '#15803d' : '#b91c1c',
            border: `1px solid ${message.type === 'success' ? '#86efac' : '#fca5a5'}`,
            padding: '12px 16px',
            borderRadius: '10px',
            marginBottom: '18px',
            fontSize: '0.88rem',
            fontWeight: 600,
          }}
        >
          <i
            className={message.type === 'success' ? 'fas fa-check-circle' : 'fas fa-exclamation-circle'}
            style={{ marginRight: '8px' }}
          ></i>
          {message.text}
        </div>
      )}

      {/* Upload Form Card */}
      <div className="admin-card" style={{ marginBottom: '24px' }}>
        <div className="admin-card-header">
          <div className="admin-card-title">
            <i className="fas fa-cloud-upload-alt" style={{ color: '#ea2027' }}></i> নতুন স্টাডি রিসোর্স আপলোড করুন
          </div>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              type="button"
              onClick={() => setUploadMode('file')}
              className={uploadMode === 'file' ? 'btn-admin-primary' : 'btn-admin-outline'}
              style={{ padding: '5px 12px', fontSize: '0.8rem' }}
            >
              <i className="fas fa-file-pdf"></i> PDF / DOC ফাইল
            </button>
            <button
              type="button"
              onClick={() => setUploadMode('link')}
              className={uploadMode === 'link' ? 'btn-admin-primary' : 'btn-admin-outline'}
              style={{ padding: '5px 12px', fontSize: '0.8rem' }}
            >
              <i className="fas fa-link"></i> বাহ্যিক লিঙ্ক (Drive)
            </button>
          </div>
        </div>

        <div className="admin-card-body">
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">
                  শিরোনাম <span style={{ color: 'red' }}>*</span>
                </label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="যেমন: ১০ম শ্রেণি গণিত অধ্যায় ৪ সাজেশন"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">বিষয় (Subject)</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="যেমন: গণিত / ইংরেজি / পদার্থবিজ্ঞান"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">লক্ষ্য শ্রেণি</label>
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

            {uploadMode === 'file' ? (
              <div className="form-group" style={{ marginBottom: '16px' }}>
                <label className="form-label">
                  ফাইল নির্বাচন করুন (.pdf, .doc, .docx) <span style={{ color: 'red' }}>*</span>
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  className="form-control"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  required
                />
                <div style={{ fontSize: '0.76rem', color: '#64748b', marginTop: '6px' }}>
                  <i className="fas fa-info-circle"></i> সরাসরি আপলোডের ক্ষেত্রে ফাইলটি ৪ MB এর নিচে রাখা উত্তম (Vercel ফ্রি প্ল্যান লিমিট ৪.৫ MB)। বড় ফাইলের জন্য &ldquo;বাহ্যিক লিঙ্ক (Drive)&rdquo; ব্যবহার করুন।
                </div>
              </div>
            ) : (
              <div className="form-group" style={{ marginBottom: '16px' }}>
                <label className="form-label">
                  PDF / Google Drive ডাউনলোড লিঙ্ক <span style={{ color: 'red' }}>*</span>
                </label>
                <input
                  type="url"
                  className="form-control"
                  placeholder="https://drive.google.com/file/d/..."
                  value={form.externalUrl}
                  onChange={(e) => setForm({ ...form, externalUrl: e.target.value })}
                  required
                />
              </div>
            )}

            <div className="form-group" style={{ marginBottom: '18px' }}>
              <label className="form-label">সংক্ষিপ্ত বিবরণ (ঐচ্ছিক)</label>
              <textarea
                className="form-control"
                rows={2}
                placeholder="শিক্ষার্থীদের জন্য কোনো নির্দেশনা থাকলে এখানে লিখুন..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <button
              type="submit"
              disabled={uploading}
              className="btn-admin-primary"
              style={{ opacity: uploading ? 0.75 : 1 }}
            >
              {uploading ? (
                <>
                  <i className="fas fa-spinner fa-spin"></i> আপলোড হচ্ছে...
                </>
              ) : (
                <>
                  <i className="fas fa-upload"></i> রিসোর্স প্রকাশ করুন
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* Resource List Card */}
      <div className="admin-card">
        <div className="admin-card-header">
          <div className="admin-card-title">
            <i className="fas fa-folder-open" style={{ color: '#0284c7' }}></i> প্রকাশিত স্টাডি রিসোর্স ({filteredResources.length})
          </div>
          <select
            className="form-control"
            value={filterClass}
            onChange={(e) => setFilterClass(e.target.value)}
            style={{ width: '170px', padding: '6px 10px', fontSize: '0.84rem' }}
          >
            {CLASS_OPTIONS.map((cls) => (
              <option key={cls} value={cls}>
                {cls}
              </option>
            ))}
          </select>
        </div>

        <div className="admin-table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>শিরোনাম ও ফাইল</th>
                <th>শ্রেণি ও বিভাগ</th>
                <th>ধরন</th>
                <th>আকার</th>
                <th style={{ width: '130px', textAlign: 'center' }}>অ্যাকশন</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                    <i className="fas fa-spinner fa-spin" style={{ marginRight: '8px' }}></i> লোড হচ্ছে...
                  </td>
                </tr>
              ) : filteredResources.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>
                    এখনো কোনো স্টাডি রিসোর্স আপলোড করা হয়নি।
                  </td>
                </tr>
              ) : (
                filteredResources.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <div style={{ fontWeight: 600, color: '#0f172a' }}>{item.title}</div>
                      <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                        {item.subject ? `${item.subject} • ` : ''}
                        {item.fileName}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.86rem', color: '#334155', fontWeight: 500 }}>{item.className}</div>
                      <div style={{ fontSize: '0.76rem', color: '#64748b' }}>{item.studentGroup}</div>
                    </td>
                    <td>
                      <span
                        className="admin-badge"
                        style={{
                          background:
                            item.fileType === 'pdf'
                              ? '#fee2e2'
                              : item.fileType === 'link'
                                ? '#dcfce7'
                                : '#dbeafe',
                          color:
                            item.fileType === 'pdf'
                              ? '#dc2626'
                              : item.fileType === 'link'
                                ? '#15803d'
                                : '#1d4ed8',
                        }}
                      >
                        {item.fileType.toUpperCase()}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.84rem', color: '#475569' }}>{item.fileSize || '—'}</td>
                    <td style={{ textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                        <a
                          href={`/api/resources/download?id=${encodeURIComponent(item.id)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-action-icon btn-action-edit"
                          title="ফাইল দেখুন"
                        >
                          <i className="fas fa-external-link-alt"></i>
                        </a>
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          className="btn-action-icon btn-action-delete"
                          title="মুছে ফেলুন"
                        >
                          <i className="fas fa-trash-alt"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
}

