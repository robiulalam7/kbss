'use client';

import React, { useState } from 'react';
import { useSchool } from '@/context/SchoolContext';

export default function ContactSection() {
  const { schoolInfo, sendMessage } = useSchool();
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !mobile || !subject || !message) return;

    sendMessage({
      name,
      mobile,
      email,
      subject,
      message,
    });

    setSubmitted(true);
    setName('');
    setMobile('');
    setEmail('');
    setSubject('');
    setMessage('');

    setTimeout(() => {
      setSubmitted(false);
    }, 6000);
  };

  return (
    <section className="section-padding contact-section" id="contact">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">যোগাযোগের ঠিকানা</span>
          <h2 className="section-title">আমাদের সাথে সরাসরি যোগাযোগ করুন</h2>
          <p className="section-subtitle">
            বিদ্যালয়ে আগমন, ভর্তি পরামর্শ অথবা যে কোনো প্রাতিষ্ঠানিক তথ্যের জন্য আমাদের সাথে যোগাযোগ করতে পারেন
          </p>
        </div>

        <div className="contact-grid">
          {/* Contact Information */}
          <div className="contact-info-card">
            <h3>কার্যালয় ও ক্যাম্পাস অবস্থান</h3>

            <div className="contact-item">
              <div className="contact-icon">
                <i className="fas fa-map-marked-alt"></i>
              </div>
              <div className="contact-text">
                <h4>ক্যাম্পাসের ঠিকানা</h4>
                <p>
                  গ্রাম: {schoolInfo.village}, ডাকঘর: {schoolInfo.postOffice}, উপজেলা: {schoolInfo.upazila}, জেলা: {schoolInfo.district}, চট্টগ্রাম বিভাগ, বাংলাদেশ।
                </p>
              </div>
            </div>

            <div className="contact-item">
              <div className="contact-icon">
                <i className="fas fa-phone-volume"></i>
              </div>
              <div className="contact-text">
                <h4>টেলিফোন ও মোবাইল</h4>
                <p>
                  <a href={`tel:${schoolInfo.phone1}`}>{schoolInfo.phone1}</a> (অফিস)
                  <br />
                  <a href={`tel:${schoolInfo.phone2}`}>{schoolInfo.phone2}</a> (প্রধান শিক্ষক)
                </p>
              </div>
            </div>

            <div className="contact-item">
              <div className="contact-icon">
                <i className="fas fa-envelope-open-text"></i>
              </div>
              <div className="contact-text">
                <h4>ইমেইল ও ওয়েবসাইট</h4>
                <p>
                  <a href={`mailto:${schoolInfo.email}`}>{schoolInfo.email}</a>
                  <br />
                  <a href="#home">www.kalibazarss.edu.bd</a>
                </p>
              </div>
            </div>

            <div className="contact-item">
              <div className="contact-icon">
                <i className="fas fa-clock"></i>
              </div>
              <div className="contact-text">
                <h4>অফিস কার্যসময়</h4>
                <p>{schoolInfo.officeHours}</p>
              </div>
            </div>

            {/* Embedded Map Card */}
            <div
              style={{
                marginTop: '20px',
                borderRadius: '8px',
                overflow: 'hidden',
                border: '1px solid var(--border-color)',
                height: '180px',
                position: 'relative',
                background: '#e2e8f0',
              }}
            >
              <iframe
                src={schoolInfo.mapEmbedUrl}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen={false}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Kalibazar Secondary School Map Location"
              ></iframe>
            </div>
          </div>

          {/* Contact Form */}
          <div className="contact-form-wrap">
            <h3>বার্তা পাঠান (Send Message)</h3>
            {submitted && (
              <div
                style={{
                  background: '#dcfce7',
                  color: '#15803d',
                  padding: '14px',
                  borderRadius: '8px',
                  marginBottom: '16px',
                  fontSize: '0.9rem',
                }}
              >
                <i className="fas fa-check-circle" style={{ marginRight: '8px' }}></i>
                আপনার বার্তাটি সফলভাবে পাঠানো হয়েছে! বিদ্যালয় অফিস শীঘ্রই আপনার সাথে যোগাযোগ করবে।
              </div>
            )}
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">
                    আপনার নাম <span style={{ color: 'red' }}>*</span>
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="পূর্ণ নাম লিখুন"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">
                    মোবাইল নম্বর <span style={{ color: 'red' }}>*</span>
                  </label>
                  <input
                    type="tel"
                    className="form-control"
                    placeholder="০১৭১xxxxxxx"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">ইমেইল ঠিকানা</label>
                <input
                  type="email"
                  className="form-control"
                  placeholder="example@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  বার্তার বিষয় <span style={{ color: 'red' }}>*</span>
                </label>
                <select
                  className="form-control"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  required
                >
                  <option value="">নির্বাচন করুন</option>
                  <option value="ভর্তি সংক্রান্ত">ভর্তি সংক্রান্ত অনুসন্ধান</option>
                  <option value="ফলাফল ও মার্কশিট">ফলাফল ও প্রত্যয়নপত্র</option>
                  <option value="অভিযোগ বা পরামর্শ">অভিযোগ বা পরামর্শ</option>
                  <option value="অন্যান্য">অন্যান্য প্রাতিষ্ঠানিক বিষয়</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">
                  আপনার বার্তা লিখুন <span style={{ color: 'red' }}>*</span>
                </label>
                <textarea
                  className="form-control"
                  rows={4}
                  placeholder="আপনার বক্তব্য বিস্তারিতভাবে লিখুন..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                ></textarea>
              </div>

              <button type="submit" className="btn-primary-red" style={{ width: '100%', justifyContent: 'center' }}>
                <i className="fas fa-paper-plane"></i> বার্তা জমা দিন
              </button>
            </form>
          </div>
        </div>

        {/* =========================================================================
            DEDICATED FULL-WIDTH GOOGLE MAP SHOWCASE (EXACT LOCATION)
           ========================================================================= */}
        <div
          style={{
            marginTop: '40px',
            background: '#ffffff',
            borderRadius: '16px',
            overflow: 'hidden',
            border: '1px solid #e2e8f0',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.05)',
          }}
        >
          {/* Map Header & Quick Actions */}
          <div
            style={{
              padding: '20px 26px',
              background: '#0f172a',
              color: '#ffffff',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '16px',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <span
                  style={{
                    background: '#ea2027',
                    color: '#fff',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: '4px',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}
                >
                  লাইভ জিপিএস লোকেশন
                </span>
                <span style={{ fontSize: '0.82rem', color: '#ffc000', fontWeight: 600 }}>
                  <i className="fas fa-map-marker-alt"></i> ২৩°২৭'২৮" উত্তর, ৯১°০৭'৩৭" পূর্ব
                </span>
              </div>
              <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#ffffff', fontWeight: 700 }}>
                গুগল ম্যাপে বিদ্যালয় ক্যাম্পাসের সঠিক অবস্থান (Google Map Location)
              </h3>
              <p style={{ margin: '4px 0 0 0', fontSize: '0.84rem', color: '#94a3b8' }}>
                {schoolInfo.schoolNameBn} • গ্রাম: {schoolInfo.village}, ডাকঘর: {schoolInfo.postOffice}, উপজেলা: {schoolInfo.upazila}, জেলা: {schoolInfo.district}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <a
                href="https://www.google.com/maps/dir/?api=1&destination=Kali+Bazar+Secondary+School,+Monipur,+Kalir+Bazar,+Cumilla"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary-red"
                style={{
                  padding: '9px 18px',
                  fontSize: '0.86rem',
                  fontWeight: 600,
                  borderRadius: '8px',
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <i className="fas fa-directions"></i> দিকনির্দেশনা পান (Directions)
              </a>

              <a
                href="https://www.google.com/maps/search/?api=1&query=Kali+Bazar+Secondary+School,+Monipur,+Kalir+Bazar,+Cumilla"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-admin-outline"
                style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  color: '#ffffff',
                  border: '1px solid rgba(255, 255, 255, 0.25)',
                  padding: '9px 16px',
                  fontSize: '0.86rem',
                  fontWeight: 600,
                  borderRadius: '8px',
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <i className="fas fa-external-link-alt"></i> পূর্ণাঙ্গ ম্যাপে দেখুন
              </a>
            </div>
          </div>

          {/* Interactive Google Map Iframe */}
          <div style={{ height: '380px', width: '100%', position: 'relative', background: '#e2e8f0' }}>
            <iframe
              src={schoolInfo.mapEmbedUrl}
              width="100%"
              height="100%"
              style={{ border: 0, display: 'block' }}
              allowFullScreen={true}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Kalibazar Secondary School Exact Location on Google Maps"
            ></iframe>
          </div>
        </div>
      </div>
    </section>
  );
}
