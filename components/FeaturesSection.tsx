'use client';

import React from 'react';

export default function FeaturesSection() {
  return (
    <section className="section-padding features-section" id="why-choose">
      <div className="container">
        <div className="section-header">
          <span className="section-tag">আমাদের শ্রেষ্ঠত্ব</span>
          <h2 className="section-title">কেন কালী বাজার মাধ্যমিক বিদ্যালয় অনন্য?</h2>
          <p className="section-subtitle">
            শিক্ষার্থীদের সার্বিক বিকাশ, মেধার লালন ও চারিত্রিক দৃঢ়তা বিনির্মাণে আমাদের মূল শক্তিসমূহ
          </p>
        </div>

        <div className="features-grid">
          {/* Feature 1 */}
          <div className="feature-box">
            <div className="feature-icon-wrap">
              <i className="fas fa-chalkboard-teacher"></i>
            </div>
            <h3>দক্ষ ও অভিজ্ঞ শিক্ষক</h3>
            <p>
              বিষয়ভিত্তিক উচ্চশিক্ষিত, প্রশিক্ষণপ্রাপ্ত ও আন্তরিক শিক্ষকমণ্ডলী দ্বারা নিয়মিত পাঠদান ও সার্বক্ষণিক
              তত্ত্বাবধান নিশ্চিত করা হয়।
            </p>
          </div>

          {/* Feature 2 */}
          <div className="feature-box">
            <div className="feature-icon-wrap">
              <i className="fas fa-desktop"></i>
            </div>
            <h3>ডিজিটাল কম্পিউটার ল্যাব</h3>
            <p>
              আধুনিক কম্পিউটার, দ্রুতগতির ইন্টারনেট এবং মাল্টিমিডিয়া প্রজেক্টরের মাধ্যমে বাস্তবমুখী আইসিটি শিক্ষা
              প্রদান করা হয়।
            </p>
          </div>

          {/* Feature 3 */}
          <div className="feature-box">
            <div className="feature-icon-wrap">
              <i className="fas fa-flask"></i>
            </div>
            <h3>উন্নত বিজ্ঞানাগার</h3>
            <p>
              পদার্থবিজ্ঞান, রসায়ন ও জীববিজ্ঞানের পর্যাপ্ত যন্ত্রপাতি সমৃদ্ধ পৃথক ল্যাব যেখানে প্রতিটি শিক্ষার্থী
              হাতে-কলমে ব্যবহারিক শেখে।
            </p>
          </div>

          {/* Feature 4 */}
          <div className="feature-box">
            <div className="feature-icon-wrap">
              <i className="fas fa-book-open"></i>
            </div>
            <h3>সমৃদ্ধ কেন্দ্রীয় লাইব্রেরি</h3>
            <p>
              ৬,৫০০+ পাঠ্য ও রেফারেন্স বই, সাহিত্য, বিজ্ঞান কল্পকাহিনী ও দৈনিক পত্রিকা সমৃদ্ধ মনোরম পাঠকক্ষ ও লাইব্রেরি
              কার্ড সুবিধা।
            </p>
          </div>

          {/* Feature 5 */}
          <div className="feature-box">
            <div className="feature-icon-wrap">
              <i className="fas fa-futbol"></i>
            </div>
            <h3>খেলাধুলা ও স্কাউটিং</h3>
            <p>
              বিশাল নিজস্ব খেলার মাঠ, সক্রিয় বাংলাদেশ স্কাউটস ও গার্লস গাইড দল, বার্ষিক ক্রীড়া প্রতিযোগিতা ও
              ফুটবল-ক্রিকেট টুর্নামেন্ট।
            </p>
          </div>

          {/* Feature 6 */}
          <div className="feature-box">
            <div className="feature-icon-wrap">
              <i className="fas fa-shield-alt"></i>
            </div>
            <h3>নিরাপদ ও সুশৃঙ্খল পরিবেশ</h3>
            <p>
              সিসিটিভি ক্যামেরা পরিবেষ্টিত সম্পূর্ণ গ্রিন ক্যাম্পাস, সুপেয় পানির ফিল্টার, ডিজিটাল হাজিরা ও অভিভাবকের
              মোবাইলে তাৎক্ষণিক এসএমএস সেবা।
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
