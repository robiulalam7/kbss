'use client';

import React, { useEffect, useState, useRef } from 'react';
import { ClassResultSheet, RESULT_CLASSES, ResultClassName } from '@/lib/classUtils';

export default function ClassResultSheetsTab() {
  const [sheets, setSheets] = useState<ClassResultSheet[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [uploadMode, setUploadMode] = useState<'file' | 'link'>('file');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<{
    className: ResultClassName;
    examName: string;
    year: string;
    publishDate: string;
    description: string;
    externalUrl: string;
    existingStoragePath?: string;
  }>({
    className: '৬ষ্ঠ শ্রেণি',
    examName: 'বার্ষিক পরীক্ষা ২০২৬',
    year: '2026',
    publishDate: new Date().toLocaleDateString('bn-BD', { dateStyle: 'long' }),
    description: '',
    externalUrl: '',
  });

  const loadSheets = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/class-results', { cache: 'no-store' });
      const json = await res.json();
      if (json?.success && Array.isArray(json.data)) {
        setSheets(json.data);
      }
    } catch {
      setMessage({ type: 'error', text: 'তথ্য লোড করতে সমস্যা হয়েছে।' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSheets();
  }, []);

  const openModalForClass = (cls: ResultClassName, existing?: ClassResultSheet) => {
    setMessage(null);
    setSelectedFile(null);
    setUploadMode(existing?.isExternal ? 'link' : 'file');
    setForm({
      className: cls,
      examName: existing?.examName || `বার্ষিক পরীক্ষা ${new Date().getFullYear()}`,
      year: existing?.year || new Date().getFullYear().toString(),
      publishDate: existing?.publishDate || new Date().toLocaleDateString('bn-BD', { dateStyle: 'long' }),
      description: existing?.description || '',
      externalUrl: '',
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (uploadMode === 'file' && !selectedFile) {
      setMessage({ type: 'error', text: 'অনুগ্রহ করে একটি PDF ফাইল নির্বাচন করুন।' });
      return;
    }

    if (uploadMode === 'link' && !form.externalUrl.trim()) {
      setMessage({ type: 'error', text: 'অনুগ্রহ করে PDF লিঙ্ক দিন।' });
      return;
    }

    setSaving(true);
    try {
      let storagePath: string | null = null;
      let fileName = '';
      let fileSize = '';

      if (uploadMode === 'file' && selectedFile) {
        const fd = new FormData();
        fd.append('file', selectedFile);
        fd.append('className', form.className);

        const uploadRes = await fetch('/api/class-results/upload', {
          method: 'POST',
          body: fd,
        });
        const uploadJson = await uploadRes.json();

        if (!uploadRes.ok || !uploadJson?.success) {
          setMessage({ type: 'error', text: uploadJson?.error || 'PDF আপলোড ব্যর্থ হয়েছে।' });
          setSaving(false);
          return;
        }

        storagePath = uploadJson.storagePath;
        fileName = uploadJson.fileName;
        fileSize = uploadJson.fileSize;
      } else {
        fileName = `${form.className}-${form.examName}.pdf`;
      }

      const saveRes = await fetch('/api/class-results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          className: form.className,
          examName: form.examName,
          year: form.year,
          publishDate: form.publishDate,
          description: form.description,
          storagePath,
          externalUrl: uploadMode === 'link' ? form.externalUrl.trim() : null,
          fileName,
          fileSize,
        }),
      });
      const saveJson = await saveRes.json();

      if (!saveRes.ok || !saveJson?.success) {
        setMessage({ type: 'error', text: saveJson?.error || 'সংরক্ষণ ব্যর্থ হয়েছে।' });
        setSaving(false);
        return;
      }

      setSheets((prev) => {
        const others = prev.filter((s) => s.className !== saveJson.data.className);
        return [...others, saveJson.data].sort((a, b) => a.classSlug.localeCompare(b.classSlug));
      });
      setMessage({ type: 'success', text: `${form.className}-এর রেজাল্ট শিট সফলভাবে সংরক্ষিত হয়েছে!` });
      setIsModalOpen(false);
    } catch {
      setMessage({ type: 'error', text: 'নেটওয়ার্ক সমস্যা হয়েছে।' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (sheet: ClassResultSheet) => {
    if (!confirm(`${sheet.className}-এর রেজাল্ট শিট (${sheet.examName}) মুছে ফেলতে চান?`)) return;
    setMessage(null);
    try {
      const res = await fetch(`/api/class-results?id=${encodeURIComponent(sheet.id)}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setMessage({ type: 'error', text: json?.error || 'মুছতে সমস্যা হয়েছে।' });
        return;
      }
      setSheets((prev) => prev.filter((s) => s.id !== sheet.id));
      setMessage({ type: 'success', text: `${sheet.className}-এর রেজাল্ট শিট মুছে ফেলা হয়েছে।` });
    } catch {
      setMessage({ type: 'error', text: 'নেটওয়ার্ক সমস্যা হয়েছে।' });
    }
  };

  return (
    <div className="admin-card">
      <div className="admin-card-header">
        <div className="admin-card-title">
          <i className="fas fa-file-pdf" style={{ color: '#ea2027' }}></i>
          শ্রেণিভিত্তিক রেজাল্ট শিট (৬ষ্ঠ–১০ম শ্রেণি)
        </div>
        <span style={{ fontSize: '0.84rem', color: '#64748b' }}>
          প্রকাশিত: <strong>{sheets.length} / {RESULT_CLASSES.length}</strong> টি শ্রেণি
        </span>
      </div>

      {message && (
        <div
          style={{
            margin: '16px 20px 0',
            padding: '10px 14px',
            borderRadius: '8px',
            fontSize: '0.86rem',
            fontWeight: 600,
            background: message.type === 'success' ? '#dcfce7' : '#fee2e2',
            color: message.type === 'success' ? '#15803d' : '#b91c1c',
            border: `1px solid ${message.type === 'success' ? '#86efac' : '#fca5a5'}`,
          }}
        >
          <i
            className={message.type === 'success' ? 'fas fa-check-circle' : 'fas fa-exclamation-circle'}
            style={{ marginRight: '8px' }}
          ></i>
          {message.text}
        </div>
      )}

      <div className="admin-table-responsive" style={{ marginTop: message ? '12px' : 0 }}>
        <table className="admin-table">
          <thead>
            <tr>
              <th>শ্রেণি</th>
              <th>অবস্থা</th>
              <th>পরীক্ষার নাম ও বছর</th>
              <th>ফাইল তথ্য</th>
              <th>প্রকাশের তারিখ</th>
              <th style={{ width: '210px', textAlign: 'center' }}>অ্যাকশন</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '28px', color: '#64748b' }}>
                  <i className="fas fa-spinner fa-spin" style={{ marginRight: '8px' }}></i> লোড হচ্ছে...
                </td>
              </tr>
            ) : (
              RESULT_CLASSES.map((cls) => {
                const sheet = sheets.find((s) => s.className === cls);
                return (
                  <tr key={cls}>
                    <td style={{ fontWeight: 700, color: '#0f172a' }}>{cls}</td>
                    <td>
                      {sheet ? (
                        <span className="admin-badge admin-badge-success">প্রকাশিত</span>
                      ) : (
                        <span className="admin-badge admin-badge-neutral">আপলোড বাকি</span>
                      )}
                    </td>
                    <td>
                      {sheet ? (
                        <div>
                          <div style={{ fontWeight: 600, color: '#0f172a' }}>{sheet.examName}</div>
                          <div style={{ fontSize: '0.76rem', color: '#64748b' }}>বছর: {sheet.year}</div>
                        </div>
                      ) : (
                        <span style={{ color: '#94a3b8' }}>—</span>
                      )}
                    </td>
                    <td>
                      {sheet ? (
                        <div>
                          <div style={{ fontSize: '0.82rem', color: '#334155', fontWeight: 500 }}>
                            <i className="fas fa-file-pdf" style={{ color: '#dc2626', marginRight: '5px' }}></i>
                            {sheet.fileName || 'result.pdf'}
                          </div>
                          {sheet.fileSize && (
                            <div style={{ fontSize: '0.74rem', color: '#64748b' }}>{sheet.fileSize}</div>
                          )}
                        </div>
                      ) : (
                        <span style={{ color: '#94a3b8' }}>—</span>
                      )}
                    </td>
                    <td style={{ fontSize: '0.82rem', color: '#64748b' }}>
                      {sheet?.publishDate || '—'}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', flexWrap: 'wrap' }}>
                        {sheet && (
                          <>
                            <a
                              href={`/api/class-results/download?id=${encodeURIComponent(sheet.id)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn-action-icon"
                              title="PDF দেখুন"
                            >
                              <i className="fas fa-eye"></i>
                            </a>
                            <a
                              href={`/api/class-results/download?id=${encodeURIComponent(sheet.id)}&download=1`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn-action-icon"
                              title="PDF ডাউনলোড"
                              style={{ color: '#15803d', borderColor: '#86efac' }}
                            >
                              <i className="fas fa-download"></i>
                            </a>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => openModalForClass(cls, sheet)}
                          className={sheet ? 'btn-action-icon btn-action-edit' : 'btn-admin-primary'}
                          title={sheet ? 'PDF পরিবর্তন করুন' : 'PDF আপলোড করুন'}
                          style={!sheet ? { padding: '6px 12px', fontSize: '0.78rem' } : undefined}
                        >
                          {sheet ? (
                            <i className="fas fa-upload"></i>
                          ) : (
                            <>
                              <i className="fas fa-cloud-upload-alt"></i> আপলোড
                            </>
                          )}
                        </button>
                        {sheet && (
                          <button
                            type="button"
                            onClick={() => handleDelete(sheet)}
                            className="btn-action-icon btn-action-delete"
                            title="মুছে ফেলুন"
                          >
                            <i className="fas fa-trash-alt"></i>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Upload / Replace Modal */}
      {isModalOpen && (
        <div className="admin-modal-backdrop" onClick={() => setIsModalOpen(false)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '560px' }}>
            <div className="admin-card-header">
              <div className="admin-card-title">
                <i className="fas fa-file-pdf" style={{ color: '#ea2027' }}></i>
                {form.className}-এর রেজাল্ট শিট (PDF)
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
              <form onSubmit={handleSave}>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">পরীক্ষার নাম <span style={{ color: 'red' }}>*</span></label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="যেমন: বার্ষিক পরীক্ষা ২০২৬"
                      value={form.examName}
                      onChange={(e) => setForm({ ...form, examName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">বছর</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="2026"
                      value={form.year}
                      onChange={(e) => setForm({ ...form, year: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginBottom: '14px' }}>
                  <label className="form-label">প্রকাশের তারিখ</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.publishDate}
                    onChange={(e) => setForm({ ...form, publishDate: e.target.value })}
                  />
                </div>

                <div className="form-group" style={{ marginBottom: '14px' }}>
                  <label className="form-label">মন্তব্য (ঐচ্ছিক)</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="যেমন: চূড়ান্ত ফলাফল তালিকা"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </div>

                <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => setUploadMode('file')}
                    className="btn-admin-outline"
                    style={{
                      background: uploadMode === 'file' ? '#0f172a' : '#ffffff',
                      color: uploadMode === 'file' ? '#ffc000' : '#334155',
                      borderColor: uploadMode === 'file' ? '#0f172a' : '#cbd5e1',
                      fontSize: '0.82rem',
                    }}
                  >
                    <i className="fas fa-upload"></i> ডিভাইস থেকে PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => setUploadMode('link')}
                    className="btn-admin-outline"
                    style={{
                      background: uploadMode === 'link' ? '#0f172a' : '#ffffff',
                      color: uploadMode === 'link' ? '#ffc000' : '#334155',
                      borderColor: uploadMode === 'link' ? '#0f172a' : '#cbd5e1',
                      fontSize: '0.82rem',
                    }}
                  >
                    <i className="fas fa-link"></i> PDF লিঙ্ক
                  </button>
                </div>

                {uploadMode === 'file' ? (
                  <div className="form-group" style={{ marginBottom: '18px' }}>
                    <label className="form-label">PDF ফাইল নির্বাচন করুন <span style={{ color: 'red' }}>*</span></label>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,application/pdf"
                      className="form-control"
                      onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                      required
                    />
                    <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '5px' }}>
                      সর্বোচ্চ ৪ MB (বড় ফাইলের জন্য PDF লিঙ্ক ব্যবহার করুন)।
                    </div>
                  </div>
                ) : (
                  <div className="form-group" style={{ marginBottom: '18px' }}>
                    <label className="form-label">PDF / Drive লিঙ্ক <span style={{ color: 'red' }}>*</span></label>
                    <input
                      type="url"
                      className="form-control"
                      placeholder="https://..."
                      value={form.externalUrl}
                      onChange={(e) => setForm({ ...form, externalUrl: e.target.value })}
                      required
                    />
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', flexWrap: 'wrap' }}>
                  <button type="button" className="btn-admin-outline" onClick={() => setIsModalOpen(false)}>
                    বাতিল
                  </button>
                  <button type="submit" disabled={saving} className="btn-admin-primary">
                    {saving ? (
                      <>
                        <i className="fas fa-spinner fa-spin"></i> সংরক্ষণ হচ্ছে...
                      </>
                    ) : (
                      <>
                        <i className="fas fa-save"></i> সংরক্ষণ করুন
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
