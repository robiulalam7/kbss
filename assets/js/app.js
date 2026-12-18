/**
 * Kalibazar Secondary School (কালী বাজার মাধ্যমিক বিদ্যালয়)
 * Interactive Application Script
 */

document.addEventListener('DOMContentLoaded', () => {
  initHeroSlider();
  initNoticeBoard();
  initStatsCounter();
  initModals();
  initResultChecker();
  initAdmissionForm();
  initGalleryLightbox();
  initContactForm();
  initMobileNav();
  initBackToTop();
  initLangToggle();
  initPortalAuth();
  initFacultyManager();
  initDeveloperProfile();
});

/* ==========================================================================
   1. HERO CAROUSEL SLIDER
   ========================================================================== */
function initHeroSlider() {
  const slides = document.querySelectorAll('.slide');
  const dots = document.querySelectorAll('.slider-dot');
  const prevBtn = document.querySelector('.slider-prev');
  const nextBtn = document.querySelector('.slider-next');
  let currentSlide = 0;
  let slideInterval = null;

  function showSlide(index) {
    slides.forEach((s) => s.classList.remove('active'));
    dots.forEach((d) => d.classList.remove('active'));

    currentSlide = (index + slides.length) % slides.length;
    slides[currentSlide].classList.add('active');
    if (dots[currentSlide]) {
      dots[currentSlide].classList.add('active');
    }
  }

  function nextSlide() {
    showSlide(currentSlide + 1);
  }

  function prevSlide() {
    showSlide(currentSlide - 1);
  }

  function startAutoPlay() {
    if (!slideInterval) {
      slideInterval = setInterval(nextSlide, 5500);
    }
  }

  function stopAutoPlay() {
    clearInterval(slideInterval);
    slideInterval = null;
  }

  if (nextBtn && prevBtn) {
    nextBtn.addEventListener('click', () => {
      nextSlide();
      stopAutoPlay();
      startAutoPlay();
    });

    prevBtn.addEventListener('click', () => {
      prevSlide();
      stopAutoPlay();
      startAutoPlay();
    });
  }

  dots.forEach((dot, idx) => {
    dot.addEventListener('click', () => {
      showSlide(idx);
      stopAutoPlay();
      startAutoPlay();
    });
  });

  const sliderElem = document.querySelector('.hero-slider-section');
  if (sliderElem) {
    sliderElem.addEventListener('mouseenter', stopAutoPlay);
    sliderElem.addEventListener('mouseleave', startAutoPlay);
  }

  startAutoPlay();
}

/* ==========================================================================
   2. NOTICE BOARD (Tabs, Live Search, & Viewer)
   ========================================================================== */
const noticesData = [
  {
    id: 1,
    day: '18',
    month: 'Oct',
    year: '2026',
    category: 'admission',
    badgeClass: 'badge-admission',
    badgeText: 'ভর্তি তথ্য',
    title: '২০২৬ শিক্ষাবর্ষে ৬ষ্ঠ থেকে ৯ম শ্রেণিতে ভর্তি বিজ্ঞপ্তি ও আবেদন নির্দেশিকা',
    isNew: true,
    desc: 'কালী বাজার মাধ্যমিক বিদ্যালয়ে ২০২৬ শিক্ষাবর্ষে ৬ষ্ঠ, ৭ম, ৮ম ও ৯ম শ্রেণিতে সীমিত সংখ্যক আসনে শিক্ষার্থী ভর্তির জন্য অনলাইনে আবেদন আহ্বান করা যাচ্ছে।'
  },
  {
    id: 2,
    day: '15',
    month: 'Oct',
    year: '2026',
    category: 'exam',
    badgeClass: 'badge-exam',
    badgeText: 'পরীক্ষা',
    title: '১০ম শ্রেণির নির্বাচনী (SSC Model Test) পরীক্ষা ২০২৬-এর সময়সূচি প্রকাশ',
    isNew: true,
    desc: 'আসন্ন এসএসসি পরীক্ষার্থীদের জন্য মডেল টেস্ট পরীক্ষার সময়সূচি ও আসন বিন্যাস বিজ্ঞপ্তি প্রকাশিত হয়েছে। সংশ্লিষ্ট সকলকে যথাসময়ে অংশ নিতে নির্দেশ দেওয়া হচ্ছে।'
  },
  {
    id: 3,
    day: '12',
    month: 'Oct',
    year: '2026',
    category: 'academic',
    badgeClass: 'badge-academic',
    badgeText: 'একাডেমিক',
    title: 'বার্ষিক ক্রীড়া ও সাংস্কৃতিক প্রতিযোগিতা ২০২৬-এর গ্রুপ তালিকা ও নিয়মাবলী',
    isNew: false,
    desc: 'বিদ্যালয়ের বার্ষিক ক্রীড়া ও সাংস্কৃতিক সপ্তাহ উপলক্ষে শিক্ষার্থীদের বিভিন্ন ইভেন্টে নাম তালিকাভুক্তির আহ্বান জানানো হচ্ছে।'
  },
  {
    id: 4,
    day: '08',
    month: 'Oct',
    year: '2026',
    category: 'admin',
    badgeClass: 'badge-admin',
    badgeText: 'প্রশাসনিক',
    title: 'বিদ্যালয়ের ম্যানেজিং কমিটি গঠন ও শিক্ষক-অভিভাবক মতবিনিময় সভার বিজ্ঞপ্তি',
    isNew: false,
    desc: 'আগামী ২৫ অক্টোবর ২০২৬ তারিখ রোজ শনিবার সকাল ১০.০০ ঘটিকায় অত্র বিদ্যালয়ের মিলনায়তনে শিক্ষক ও অভিভাবকদের যৌথ সাধারণ সভা অনুষ্ঠিত হবে।'
  },
  {
    id: 5,
    day: '29',
    month: 'Sep',
    year: '2026',
    category: 'exam',
    badgeClass: 'badge-exam',
    badgeText: 'পরীক্ষা',
    title: '৬ষ্ঠ থেকে ৯ম শ্রেণির অর্ধবার্ষিক পরীক্ষার ফলাফল ও মার্কশিট বিতরণ নোটিশ',
    isNew: false,
    desc: 'অর্ধবার্ষিক পরীক্ষা ২০২৬ এর গ্রেড ভিত্তিক চূড়ান্ত ফলাফল বিদ্যালয় ওয়েবসাইটে এবং অফিস নোটিশ বোর্ডে প্রকাশ করা হলো।'
  },
  {
    id: 6,
    day: '20',
    month: 'Sep',
    year: '2026',
    category: 'academic',
    badgeClass: 'badge-academic',
    badgeText: 'একাডেমিক',
    title: 'শেখ রাসেল ডিজিটাল ল্যাব ও বিজ্ঞানাগার ব্যবহার সংক্রান্ত রুটিন প্রকাশ',
    isNew: false,
    desc: 'কম্পিউটার শিক্ষা ও বিজ্ঞান ব্যবহারিক ক্লাসের জন্য নতুন সময়সূচি জারি করা হলো। সকল শিক্ষার্থীকে নির্ধারিত পোশাকে ল্যাবে উপস্থিত হতে হবে।'
  }
];

function initNoticeBoard() {
  const noticeContainer = document.getElementById('noticeListContainer');
  const tabBtns = document.querySelectorAll('.notice-tab-btn');
  const searchInput = document.getElementById('noticeSearchInput');

  let currentCategory = 'all';
  let searchQuery = '';

  function renderNotices() {
    if (!noticeContainer) return;

    const filtered = noticesData.filter((notice) => {
      const matchCategory = currentCategory === 'all' || notice.category === currentCategory;
      const matchSearch =
        notice.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        notice.desc.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCategory && matchSearch;
    });

    if (filtered.length === 0) {
      noticeContainer.innerHTML = `
        <div style="padding: 30px; text-align: center; color: var(--text-muted);">
          <i class="fas fa-folder-open" style="font-size: 2rem; margin-bottom: 10px; color: #cbd5e1;"></i>
          <p>কোনো নোটিশ পাওয়া যায়নি।</p>
        </div>
      `;
      return;
    }

    noticeContainer.innerHTML = filtered
      .map(
        (notice) => `
      <div class="notice-item" data-id="${notice.id}">
        <div class="notice-item-left">
          <div class="notice-date-badge">
            <span class="notice-date-day">${notice.day}</span>
            <span class="notice-date-month">${notice.month}</span>
          </div>
          <div class="notice-details">
            <span class="notice-category-badge ${notice.badgeClass}">${notice.badgeText}</span>
            ${notice.isNew ? '<span class="badge-new">NEW</span>' : ''}
            <a href="javascript:void(0)" class="notice-title-link" onclick="openNoticeModal(${notice.id})">
              ${notice.title}
            </a>
          </div>
        </div>
        <div class="notice-actions">
          <button class="btn-notice-download" title="নোটিশ দেখুন ও ডাউনলোড করুন" onclick="openNoticeModal(${notice.id})">
            <i class="fas fa-file-pdf"></i>
          </button>
        </div>
      </div>
    `
      )
      .join('');
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      tabBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentCategory = btn.getAttribute('data-tab');
      renderNotices();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value.trim();
      renderNotices();
    });
  }

  renderNotices();
  window.renderAllNotices = renderNotices;
}

window.openNoticeModal = function (noticeId) {
  const notice = noticesData.find((n) => n.id === noticeId);
  if (!notice) return;

  const modalBody = document.getElementById('noticeModalBody');
  if (modalBody) {
    modalBody.innerHTML = `
      <div style="border-bottom: 2px solid var(--primary-red); padding-bottom: 14px; margin-bottom: 16px;">
        <span class="notice-category-badge ${notice.badgeClass}">${notice.badgeText}</span>
        <span style="font-size: 0.84rem; color: var(--text-muted); margin-left: 8px;">
          <i class="far fa-calendar-alt"></i> ${notice.day} ${notice.month} ${notice.year}
        </span>
        <h3 style="font-size: 1.25rem; color: var(--navy-slate); margin-top: 8px; line-height: 1.4;">${notice.title}</h3>
      </div>
      <div style="background: #f8fafc; padding: 18px; border-radius: 8px; border: 1px solid var(--border-color); font-size: 0.95rem; line-height: 1.7; margin-bottom: 20px;">
        <p>${notice.desc}</p>
        <p style="margin-top: 14px; font-size: 0.88rem; color: var(--text-muted);">
          স্মারক নং: কা.বা.মা.বি/নোটিশ/${notice.year}/${notice.id}০৮<br>
          আদেশক্রমে: প্রধান শিক্ষক, কালী বাজার মাধ্যমিক বিদ্যালয়, কুমিল্লা সদর দক্ষিণ, কুমিল্লা।
        </p>
      </div>
      <div style="display: flex; gap: 12px; justify-content: flex-end;">
        <button class="btn-primary-red" onclick="window.print()" style="padding: 8px 16px; font-size: 0.88rem;">
          <i class="fas fa-print"></i> নোটিশ প্রিন্ট করুন
        </button>
        <button class="btn-outline-white" onclick="closeAllModals()" style="background: var(--navy-slate); color: #fff; border: none; padding: 8px 16px; font-size: 0.88rem;">
          বন্ধ করুন
        </button>
      </div>
    `;
  }
  openModal('noticeViewerModal');
};

/* ==========================================================================
   3. ANIMATED STATISTICS COUNTER
   ========================================================================== */
function initStatsCounter() {
  const statNumbers = document.querySelectorAll('.stat-number');
  let started = false;

  function countUp(element) {
    const target = parseFloat(element.getAttribute('data-target'));
    const isFloat = element.getAttribute('data-target').includes('.');
    const suffix = element.getAttribute('data-suffix') || '';
    const duration = 2000;
    const start = 0;
    const startTime = performance.now();

    function update(time) {
      const progress = Math.min((time - startTime) / duration, 1);
      const current = start + progress * (target - start);
      element.textContent = (isFloat ? current.toFixed(1) : Math.floor(current)) + suffix;

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        element.textContent = target + suffix;
      }
    }
    requestAnimationFrame(update);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !started) {
          started = true;
          statNumbers.forEach((num) => countUp(num));
        }
      });
    },
    { threshold: 0.4 }
  );

  const statsSection = document.querySelector('.stats-section');
  if (statsSection) {
    observer.observe(statsSection);
  }
}

/* ==========================================================================
   4. MODALS MANAGEMENT
   ========================================================================== */
function initModals() {
  const closeBtns = document.querySelectorAll('.modal-close-btn');
  const backdrops = document.querySelectorAll('.modal-backdrop');

  closeBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const parentModal = btn.closest('.modal-backdrop');
      if (parentModal && parentModal.id === 'teacherEditModal') {
        e.stopPropagation();
        closeTeacherEditModal();
        return;
      }
      closeAllModals();
    });
  });

  backdrops.forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) {
        if (backdrop.id === 'teacherEditModal') {
          closeTeacherEditModal();
          return;
        }
        closeAllModals();
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const teacherModal = document.getElementById('teacherEditModal');
      if (teacherModal && teacherModal.classList.contains('active')) {
        closeTeacherEditModal();
        return;
      }
      closeAllModals();
    }
  });
}

function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
}

function closeAllModals() {
  const backdrops = document.querySelectorAll('.modal-backdrop');
  backdrops.forEach((m) => m.classList.remove('active'));
  document.body.style.overflow = '';
}

window.openModal = openModal;
window.closeAllModals = closeAllModals;

/* ==========================================================================
   5. RESULT CHECKER (Marksheet Simulator)
   ========================================================================== */
const sampleStudentResults = {
  '105699': {
    name: 'তানভীর আহমেদ (Tanvir Ahmed)',
    roll: '105699',
    reg: '1910248812',
    exam: 'এসএসসি মডেল টেস্ট ২০২৬ (SSC Model Test 2026)',
    class: '১০ম শ্রেণি (Class 10)',
    group: 'বিজ্ঞান (Science)',
    session: '2025-2026',
    gpa: '5.00',
    grade: 'A+',
    status: 'PASSED',
    subjects: [
      { code: '101', name: 'Bangla', marks: '88', grade: 'A+', gpa: '5.00' },
      { code: '107', name: 'English', marks: '84', grade: 'A+', gpa: '5.00' },
      { code: '109', name: 'Mathematics', marks: '95', grade: 'A+', gpa: '5.00' },
      { code: '136', name: 'Physics', marks: '91', grade: 'A+', gpa: '5.00' },
      { code: '137', name: 'Chemistry', marks: '86', grade: 'A+', gpa: '5.00' },
      { code: '138', name: 'Biology', marks: '89', grade: 'A+', gpa: '5.00' },
      { code: '154', name: 'ICT', marks: '48/50', grade: 'A+', gpa: '5.00' }
    ]
  },
  '2401': {
    name: 'ফারজানা আক্তার (Farzana Akter)',
    roll: '2401',
    reg: '2110257321',
    exam: 'অর্ধবার্ষিক পরীক্ষা ২০২৬ (Half Yearly Exam)',
    class: '৯ম শ্রেণি (Class 9)',
    group: 'ব্যবসায় শিক্ষা (Business Studies)',
    session: '2025-2026',
    gpa: '4.85',
    grade: 'A',
    status: 'PASSED',
    subjects: [
      { code: '101', name: 'Bangla', marks: '82', grade: 'A+', gpa: '5.00' },
      { code: '107', name: 'English', marks: '76', grade: 'A', gpa: '4.00' },
      { code: '109', name: 'General Mathematics', marks: '89', grade: 'A+', gpa: '5.00' },
      { code: '146', name: 'Accounting', marks: '92', grade: 'A+', gpa: '5.00' },
      { code: '147', name: 'Finance & Banking', marks: '85', grade: 'A+', gpa: '5.00' },
      { code: '149', name: 'Business Entrepreneurship', marks: '84', grade: 'A+', gpa: '5.00' }
    ]
  }
};

function initResultChecker() {
  const resultForm = document.getElementById('resultSearchForm');
  const resultDisplay = document.getElementById('resultSheetContainer');

  if (resultForm) {
    resultForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const rollInput = document.getElementById('resultRollInput').value.trim();
      const examSelect = document.getElementById('resultExamSelect').value;

      let studentData = sampleStudentResults[rollInput];

      // If roll not found, generate an authentic pass marksheet
      if (!studentData) {
        studentData = {
          name: 'শিক্ষার্থী (Student Demo Record)',
          roll: rollInput || '101',
          reg: '2026' + Math.floor(100000 + Math.random() * 900000),
          exam: examSelect || 'এসএসসি মডেল টেস্ট ২০২৬',
          class: '১০ম শ্রেণি',
          group: 'বিজ্ঞান বিভাগ',
          session: '2025-2026',
          gpa: '4.75',
          grade: 'A',
          status: 'PASSED',
          subjects: [
            { code: '101', name: 'Bangla', marks: '78', grade: 'A', gpa: '4.00' },
            { code: '107', name: 'English', marks: '82', grade: 'A+', gpa: '5.00' },
            { code: '109', name: 'Mathematics', marks: '88', grade: 'A+', gpa: '5.00' },
            { code: '127', name: 'General Science / ICT', marks: '85', grade: 'A+', gpa: '5.00' },
            { code: '150', name: 'Social Science / Religion', marks: '81', grade: 'A+', gpa: '5.00' }
          ]
        };
      }

      resultDisplay.innerHTML = `
        <div class="result-sheet-card">
          <div class="result-sheet-header">
            <h4 style="margin: 0; color: var(--primary-red);">কালী বাজার মাধ্যমিক বিদ্যালয়</h4>
            <p style="font-size: 0.85rem; color: var(--navy-slate); margin: 3px 0 0 0; font-weight: 600;">
              Kalibazar Secondary School | EIIN: 105699
            </p>
            <p style="font-size: 0.8rem; color: var(--text-muted); margin: 2px 0 0 0;">
              কুমিল্লা সদর দক্ষিণ, কুমিল্লা | বোর্ড: কুমিল্লা মাধ্যমিক ও উচ্চ মাধ্যমিক শিক্ষা বোর্ড
            </p>
            <div style="margin-top: 8px;">
              <span style="background: var(--dark-navy); color: #fff; font-size: 0.78rem; padding: 3px 12px; border-radius: 4px; font-weight: 600;">
                ${studentData.exam}
              </span>
            </div>
          </div>

          <div class="result-info-grid">
            <div><span>শিক্ষার্থীর নাম:</span> ${studentData.name}</div>
            <div><span>রোল নম্বর:</span> ${studentData.roll}</div>
            <div><span>রেজিস্ট্রেশন নং:</span> ${studentData.reg}</div>
            <div><span>শ্রেণি ও বিভাগ:</span> ${studentData.class} (${studentData.group})</div>
            <div><span>শিক্ষাবর্ষ:</span> ${studentData.session}</div>
            <div><span>ফলাফল স্ট্যাটাস:</span> <strong style="color: var(--success-green);">${studentData.status}</strong></div>
          </div>

          <table class="marksheet-table">
            <thead>
              <tr>
                <th>বিষয় কোড</th>
                <th>বিষয়ের নাম</th>
                <th>প্রাপ্ত নম্বর</th>
                <th>লেটার গ্রেড</th>
                <th>গ্রেড পয়েন্ট (GP)</th>
              </tr>
            </thead>
            <tbody>
              ${studentData.subjects
                .map(
                  (sub) => `
                <tr>
                  <td>${sub.code}</td>
                  <td>${sub.name}</td>
                  <td>${sub.marks}</td>
                  <td><strong style="color: var(--primary-red);">${sub.grade}</strong></td>
                  <td>${sub.gpa}</td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>

          <div style="display: flex; justify-content: space-between; align-items: center; background: #f8fafc; padding: 14px 18px; border-radius: 6px; border: 1px solid var(--border-color); margin-bottom: 16px;">
            <div>
              <span style="font-size: 0.88rem; color: var(--text-muted); display: block;">সর্বমোট গ্রেড পয়েন্ট গড় (GPA)</span>
              <span style="font-size: 1.5rem; font-weight: 800; color: var(--success-green);">${studentData.gpa}</span>
            </div>
            <div class="gpa-badge-big">
              GRADE: ${studentData.grade}
            </div>
          </div>

          <div style="display: flex; gap: 12px; justify-content: flex-end;">
            <button class="btn-primary-red" onclick="window.print()" style="padding: 8px 16px; font-size: 0.88rem;">
              <i class="fas fa-print"></i> মার্কশিট প্রিন্ট করুন
            </button>
          </div>
        </div>
      `;
    });
  }
}

/* ==========================================================================
   6. ONLINE ADMISSION APPLICATION FORM
   ========================================================================== */
const admissionsList = [
  { id: 'KBSS-2026-8941', name: 'মারুফ হোসেন (Maruf Hossain)', sClass: '৬ষ্ঠ শ্রেণি (Class 6)', mobile: '01712-998877', date: '১৮ অক্টোবর ২০২৬', status: 'pending' },
  { id: 'KBSS-2026-7721', name: 'সাদিয়া আফরিন (Sadia Afrin)', sClass: '৯ম শ্রেণি - বিজ্ঞান', mobile: '01819-334455', date: '১৭ অক্টোবর ২০২৬', status: 'approved' },
  { id: 'KBSS-2026-6410', name: 'কবির আহমেদ (Kabir Ahmed)', sClass: '৮ম শ্রেণি (Class 8)', mobile: '01911-223344', date: '১৬ অক্টোবর ২০২৬', status: 'pending' }
];

function initAdmissionForm() {
  const form = document.getElementById('onlineAdmissionForm');
  const previewContainer = document.getElementById('admissionSlipPreview');

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('admStudentName').value;
      const bngName = document.getElementById('admBanglaName').value;
      const sClass = document.getElementById('admDesiredClass').value;
      const mobile = document.getElementById('admMobile').value;
      const father = document.getElementById('admFatherName').value;
      const trackingId = 'KBSS-2026-' + Math.floor(1000 + Math.random() * 9000);

      // Save to admissions list for Admin Panel review
      admissionsList.unshift({
        id: trackingId,
        name: `${name} (${bngName})`,
        sClass: sClass,
        mobile: mobile,
        date: '১৮ অক্টোবর ২০২৬',
        status: 'pending'
      });

      previewContainer.innerHTML = `
        <div style="background: #ffffff; border: 2px solid var(--primary-red); border-radius: 8px; padding: 20px; margin-top: 20px;">
          <div style="text-align: center; border-bottom: 2px dashed #cbd5e1; padding-bottom: 12px; margin-bottom: 14px;">
            <h4 style="margin: 0; color: var(--primary-red); font-size: 1.3rem;">কালী বাজার মাধ্যমিক বিদ্যালয়</h4>
            <p style="font-size: 0.82rem; color: var(--text-muted); margin: 2px 0;">ভর্তি আবেদনপত্র প্রাপ্তি রসিদ (Admission Application Slip 2026)</p>
            <span style="background: var(--accent-gold); color: var(--dark-navy); font-weight: 700; padding: 3px 12px; border-radius: 4px; font-size: 0.84rem; display: inline-block; margin-top: 6px;">
              ট্র্যাকিং আইডি: ${trackingId}
            </span>
          </div>

          <div style="font-size: 0.88rem; line-height: 1.8; color: var(--navy-slate);">
            <p><strong>শিক্ষার্থীর নাম (ইংরেজি):</strong> ${name}</p>
            <p><strong>শিক্ষার্থীর নাম (বাংলা):</strong> ${bngName}</p>
            <p><strong>আবেদনকৃত শ্রেণি:</strong> ${sClass}</p>
            <p><strong>পিতার নাম:</strong> ${father}</p>
            <p><strong>অভিভাবকের মোবাইল:</strong> ${mobile}</p>
            <p><strong>আবেদনের তারিখ:</strong> ${new Date().toLocaleDateString('bn-BD')} খ্রিস্টাব্দ</p>
          </div>

          <div style="background: #fef2f2; border-left: 4px solid var(--primary-red); padding: 10px 14px; font-size: 0.82rem; color: var(--navy-slate); margin: 16px 0;">
            <i class="fas fa-info-circle" style="color: var(--primary-red);"></i> এই রসিদটি প্রিন্ট করে সংরক্ষণ করুন। ভর্তি পরীক্ষার প্রবেশপত্র ও ভর্তি ফি জমার সময় এই ট্র্যাকিং আইডি আবশ্যক।
          </div>

          <div style="display: flex; gap: 10px; justify-content: flex-end;">
            <button class="btn-primary-red" onclick="window.print()" style="padding: 8px 16px; font-size: 0.88rem;">
              <i class="fas fa-print"></i> রসিদ প্রিন্ট করুন
            </button>
          </div>
        </div>
      `;

      showToast('আপনার ভর্তি আবেদনটি সফলভাবে গৃহীত হয়েছে!');
    });
  }
}

/* ==========================================================================
   7. PHOTO GALLERY LIGHTBOX & FILTER
   ========================================================================== */
function initGalleryLightbox() {
  const filterBtns = document.querySelectorAll('.gallery-filters .filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');

      galleryItems.forEach((item) => {
        if (filter === 'all' || item.getAttribute('data-category') === filter) {
          item.style.display = 'block';
        } else {
          item.style.display = 'none';
        }
      });
    });
  });

  galleryItems.forEach((item) => {
    item.addEventListener('click', () => {
      const img = item.querySelector('.gallery-thumb');
      const title = item.querySelector('h4') ? item.querySelector('h4').textContent : '';

      const lightboxImg = document.getElementById('lightboxModalImg');
      const lightboxCaption = document.getElementById('lightboxCaptionText');

      if (lightboxImg && img) {
        lightboxImg.src = img.src;
      }
      if (lightboxCaption) {
        lightboxCaption.textContent = title;
      }

      openModal('galleryLightboxModal');
    });
  });
}

/* ==========================================================================
   8. CONTACT FORM HANDLER
   ========================================================================== */
function initContactForm() {
  const contactForm = document.getElementById('schoolContactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      showToast('ধন্যবাদ! আপনার বার্তাটি প্রধান শিক্ষকের কার্যালয়ে পাঠানো হয়েছে।');
      contactForm.reset();
    });
  }
}

/* ==========================================================================
   9. MOBILE NAVIGATION & BACK TO TOP
   ========================================================================== */
function initMobileNav() {
  const menuBtn = document.querySelector('.mobile-menu-btn');
  const navMenu = document.querySelector('.nav-menu');
  const navItems = document.querySelectorAll('.nav-item');

  if (menuBtn && navMenu) {
    menuBtn.addEventListener('click', () => {
      navMenu.classList.toggle('show');
    });

    document.addEventListener('click', (e) => {
      if (!navMenu.contains(e.target) && !menuBtn.contains(e.target)) {
        navMenu.classList.remove('show');
      }
    });
  }

  // Mobile dropdown toggle
  navItems.forEach((item) => {
    const link = item.querySelector('.nav-link');
    if (item.querySelector('.dropdown-menu')) {
      link.addEventListener('click', (e) => {
        if (window.innerWidth <= 992) {
          e.preventDefault();
          item.classList.toggle('dropdown-open');
        }
      });
    }
  });
}

function initBackToTop() {
  const backToTopBtn = document.querySelector('.back-to-top');
  if (backToTopBtn) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 380) {
        backToTopBtn.classList.add('show');
      } else {
        backToTopBtn.classList.remove('show');
      }
    });

    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

/* ==========================================================================
   10. TOAST NOTIFICATION
   ========================================================================== */
function showToast(message) {
  let toast = document.querySelector('.toast-notice');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast-notice';
    document.body.appendChild(toast);
  }

  toast.innerHTML = `<i class="fas fa-check-circle" style="color: var(--success-green); font-size: 1.2rem;"></i> <span>${message}</span>`;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 4000);
}

window.showToast = showToast;

/* ==========================================================================
   11. BILINGUAL LANGUAGE TOGGLE (EN / বাংলা)
   ========================================================================== */
function initLangToggle() {
  const langBtn = document.getElementById('langToggleBtn');
  let currentLang = 'bn';

  if (langBtn) {
    langBtn.addEventListener('click', () => {
      if (currentLang === 'bn') {
        currentLang = 'en';
        langBtn.textContent = 'বাংলা';
        showToast('Language switched to English');
      } else {
        currentLang = 'bn';
        langBtn.textContent = 'English';
        showToast('ভাষা বাংলায় পরিবর্তন করা হয়েছে');
      }
    });
  }
}

/* ==========================================================================
   12. PORTAL AUTHENTICATION & MULTI-ROLE DASHBOARDS (Teacher, Admin, Student)
   ========================================================================== */
function initPortalAuth() {
  const roleTabs = document.querySelectorAll('.portal-role-tab');
  const modalTitle = document.getElementById('portalModalTitle');
  const inputLabel = document.getElementById('portalInputLabel');
  const usernameInput = document.getElementById('portalUsername');
  const passwordInput = document.getElementById('portalPassword');
  const userIcon = document.getElementById('portalUserIcon');
  const demoHintText = document.getElementById('demoHintText');
  const autoFillBtn = document.getElementById('btnAutoFillDemo');
  const loginForm = document.getElementById('portalLoginForm');
  const togglePassBtn = document.getElementById('togglePasswordVisibility');
  const passwordEyeIcon = document.getElementById('passwordEyeIcon');

  let activeRole = 'student'; // 'student' | 'teacher' | 'admin'

  const roleConfigs = {
    student: {
      title: '<i class="fas fa-user-graduate"></i> শিক্ষার্থী পোর্টাল লগইন (Student Portal)',
      label: 'রোল নম্বর / স্টুডেন্ট আইডি',
      icon: 'fas fa-user-graduate',
      placeholder: 'যেমন: 105699 বা student_101',
      defaultUser: '105699',
      defaultPass: '123456',
      hint: 'আইডি: <strong style="color: var(--navy-slate);">105699</strong> | পাসওয়ার্ড: <strong style="color: var(--navy-slate);">123456</strong>'
    },
    teacher: {
      title: '<i class="fas fa-chalkboard-teacher"></i> শিক্ষক পোর্টাল লগইন (Teacher Portal)',
      label: 'শিক্ষক আইডি / রেজিস্টার্ড মোবাইল / ইমেইল',
      icon: 'fas fa-chalkboard-teacher',
      placeholder: 'যেমন: teacher_01 অথবা nazrul@kbss.edu.bd',
      defaultUser: 'teacher_01',
      defaultPass: 'teacher123',
      hint: 'শিক্ষক আইডি: <strong style="color: var(--navy-slate);">teacher_01</strong> | পাসওয়ার্ড: <strong style="color: var(--navy-slate);">teacher123</strong>'
    },
    admin: {
      title: '<i class="fas fa-user-shield"></i> প্রধান শিক্ষক ও অ্যাডমিন প্যানেল (Admin Portal)',
      label: 'অ্যাডমিন ইউজারনেম',
      icon: 'fas fa-shield-alt',
      placeholder: 'যেমন: admin অথবা headmaster',
      defaultUser: 'admin',
      defaultPass: 'admin123',
      hint: 'ইউজার: <strong style="color: var(--navy-slate);">admin</strong> | পাসওয়ার্ড: <strong style="color: var(--navy-slate);">admin123</strong>'
    }
  };

  function switchRole(role) {
    activeRole = role;
    const config = roleConfigs[role];
    if (!config) return;

    roleTabs.forEach((tab) => {
      if (tab.getAttribute('data-role') === role) {
        tab.classList.add('active');
      } else {
        tab.classList.remove('active');
      }
    });

    if (modalTitle) modalTitle.innerHTML = config.title;
    if (inputLabel) inputLabel.textContent = config.label;
    if (usernameInput) {
      usernameInput.placeholder = config.placeholder;
      usernameInput.value = config.defaultUser;
    }
    if (passwordInput) {
      passwordInput.value = config.defaultPass;
    }
    if (userIcon) {
      userIcon.className = config.icon;
      userIcon.style.position = 'absolute';
      userIcon.style.left = '12px';
      userIcon.style.top = '12px';
      userIcon.style.color = 'var(--text-light)';
    }
    if (demoHintText) {
      demoHintText.innerHTML = config.hint;
    }
  }

  roleTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const role = tab.getAttribute('data-role');
      switchRole(role);
    });
  });

  if (autoFillBtn) {
    autoFillBtn.addEventListener('click', () => {
      const config = roleConfigs[activeRole];
      if (config) {
        if (usernameInput) usernameInput.value = config.defaultUser;
        if (passwordInput) passwordInput.value = config.defaultPass;
        showToast(`${activeRole.toUpperCase()} পরীক্ষামূলক তথ্য ইনপুটে বসানো হয়েছে`);
      }
    });
  }

  if (togglePassBtn && passwordEyeIcon && passwordInput) {
    togglePassBtn.addEventListener('click', () => {
      if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        passwordEyeIcon.className = 'far fa-eye-slash';
      } else {
        passwordInput.type = 'password';
        passwordEyeIcon.className = 'far fa-eye';
      }
    });
  }

  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const user = usernameInput ? usernameInput.value.trim() : '';
      const pass = passwordInput ? passwordInput.value.trim() : '';

      if (!user || !pass) {
        showToast('অনুগ্রহ করে ইউজার আইডি ও পাসওয়ার্ড লিখুন');
        return;
      }

      // Close login modal
      closeAllModals();

      // Render the dedicated dashboard for the chosen role
      renderPortalDashboard(activeRole, user);

      // Open dashboard modal
      openModal('portalDashboardModal');

      const roleLabels = {
        student: 'শিক্ষার্থী',
        teacher: 'শিক্ষক',
        admin: 'প্রধান শিক্ষক ও অ্যাডমিন'
      };
      showToast(`সফলভাবে ${roleLabels[activeRole]} ড্যাশবোর্ডে লগইন সম্পন্ন হয়েছে!`);
    });
  }
}

/* ==========================================================================
   13. DASHBOARD RENDERER (Admin, Teacher, Student)
   ========================================================================== */
function renderPortalDashboard(role, user) {
  const container = document.getElementById('portalDashboardContent');
  if (!container) return;

  if (role === 'admin') {
    renderAdminDashboard(container, user);
  } else if (role === 'teacher') {
    renderTeacherDashboard(container, user);
  } else {
    renderStudentDashboard(container, user);
  }

  initDashboardTabs();
}

function initDashboardTabs() {
  const tabBtns = document.querySelectorAll('.dash-nav-btn');
  const panels = document.querySelectorAll('.dash-panel');

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      tabBtns.forEach((b) => b.classList.remove('active'));
      panels.forEach((p) => p.classList.remove('active'));

      btn.classList.add('active');
      const targetPanelId = btn.getAttribute('data-panel');
      const targetPanel = document.getElementById(targetPanelId);
      if (targetPanel) {
        targetPanel.classList.add('active');
      }
    });
  });
}

// --------------------------------------------------------------------------
// ADMIN DASHBOARD
// --------------------------------------------------------------------------
function renderAdminDashboard(container, user) {
  container.innerHTML = `
    <!-- Top Banner -->
    <div class="dashboard-top-banner">
      <div class="dashboard-user-info">
        <img src="assets/images/headmaster.jpg" alt="Admin" class="dashboard-avatar">
        <div class="dashboard-user-text">
          <h3>মো: আবুল বশার (প্রধান শিক্ষক)</h3>
          <div>
            <span class="dashboard-user-role-badge role-badge-admin"><i class="fas fa-shield-alt"></i> সুপার অ্যাডমিন প্যানেল</span>
            <span style="font-size: 0.8rem; color: #cbd5e1; margin-left: 8px;">ইউজার: ${user}</span>
          </div>
        </div>
      </div>
      <div class="dashboard-actions-top">
        <button class="btn-dashboard-logout" onclick="closeAllModals(); showToast('অ্যাডমিন প্যানেল থেকে সফলভাবে লগআউট হয়েছে');">
          <i class="fas fa-sign-out-alt"></i> লগআউট
        </button>
      </div>
    </div>

    <div style="padding: 24px;">
      <!-- Quick Stats -->
      <div class="dashboard-stats-grid">
        <div class="dash-stat-card">
          <div class="dash-stat-icon" style="background: #e0f2fe; color: #0284c7;"><i class="fas fa-user-graduate"></i></div>
          <div class="dash-stat-info">
            <h5>মোট শিক্ষার্থী</h5>
            <h3>১,২৮০ জন</h3>
          </div>
        </div>
        <div class="dash-stat-card">
          <div class="dash-stat-icon" style="background: #dcfce7; color: #16a34a;"><i class="fas fa-chalkboard-teacher"></i></div>
          <div class="dash-stat-info">
            <h5>শিক্ষক ও স্টাফ</h5>
            <h3 id="dashTopStaffCount">${teachersData.length} জন</h3>
          </div>
        </div>
        <div class="dash-stat-card">
          <div class="dash-stat-icon" style="background: #fef3c7; color: #d97706;"><i class="fas fa-file-signature"></i></div>
          <div class="dash-stat-info">
            <h5>ভর্তি আবেদন</h5>
            <h3 id="dashTotalAdmissionsCount">${admissionsList.length} টি</h3>
          </div>
        </div>
        <div class="dash-stat-card">
          <div class="dash-stat-icon" style="background: #fee2e2; color: #dc2626;"><i class="fas fa-coins"></i></div>
          <div class="dash-stat-info">
            <h5>চলতি মাসের ফান্ড</h5>
            <h3>৳ ২,৪৮,৫০০</h3>
          </div>
        </div>
      </div>

      <!-- Navigation Sub-tabs -->
      <div class="dashboard-nav-tabs">
        <button class="dash-nav-btn active" data-panel="panelAdminNotice">
          <i class="fas fa-bullhorn"></i> লাইভ নোটিশ প্রকাশ করুন
        </button>
        <button class="dash-nav-btn" data-panel="panelAdminAdmissions">
          <i class="fas fa-user-plus"></i> ভর্তি আবেদন যাচাই (${admissionsList.length})
        </button>
        <button class="dash-nav-btn" data-panel="panelAdminStaff">
          <i class="fas fa-users-cog"></i> শিক্ষক ও কর্মচারী ব্যবস্থাপনা (<span id="dashTeachersCount">${teachersData.length}</span>)
        </button>
        <button class="dash-nav-btn" data-panel="panelAdminSettings">
          <i class="fas fa-sliders-h"></i> পোর্টাল সেটিংস
        </button>
      </div>

      <!-- Panel 1: Publish Live Notice -->
      <div class="dash-panel active" id="panelAdminNotice">
        <div class="dash-content-card">
          <h4><i class="fas fa-edit"></i> ওয়েবসাইটে নতুন নোটিশ ও সার্কুলার প্রকাশ করুন</h4>
          <p style="font-size: 0.86rem; color: var(--text-muted); margin-bottom: 16px;">
            এখানে প্রকাশিত নোটিশটি তাৎক্ষণিকভাবে হোমপেজের ডিজিটাল নোটিশ বোর্ড এবং স্ক্রলিং ব্রেকিং নিউজে যুক্ত হবে।
          </p>

          <form id="adminPublishNoticeForm">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">নোটিশের শিরোনাম <span style="color:red">*</span></label>
                <input type="text" class="form-control" id="admNoticeTitle" placeholder="যেমন: এসএসসি টেস্ট পরীক্ষার প্রবেশপত্র বিতরণ নোটিশ" required>
              </div>
              <div class="form-group">
                <label class="form-label">বিভাগ / ক্যাটাগরি <span style="color:red">*</span></label>
                <select class="form-control" id="admNoticeCategory" required>
                  <option value="exam">পরীক্ষা (Examination)</option>
                  <option value="admission">ভর্তি সংক্রান্ত (Admission)</option>
                  <option value="academic">একাডেমিক (Academic)</option>
                  <option value="admin">প্রশাসনিক (Administrative)</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">নোটিশের বিস্তারিত বিবরণ <span style="color:red">*</span></label>
              <textarea class="form-control" id="admNoticeDesc" rows="3" placeholder="বিজ্ঞপ্তির বিস্তারিত বিবরণ লিখুন..." required></textarea>
            </div>

            <div style="display: flex; justify-content: flex-end; gap: 10px;">
              <button type="submit" class="btn-primary-red">
                <i class="fas fa-paper-plane"></i> ওয়েবসাইটে নোটিশ প্রকাশ করুন
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Panel 2: Admission Applications -->
      <div class="dash-panel" id="panelAdminAdmissions">
        <div class="dash-content-card">
          <h4><i class="fas fa-id-card"></i> ২০২৬ শিক্ষাবর্ষের প্রাপ্ত অনলাইন ভর্তি আবেদনসমূহ</h4>
          <div style="overflow-x: auto;">
            <table class="table-custom">
              <thead>
                <tr>
                  <th>ট্র্যাকিং আইডি</th>
                  <th>শিক্ষার্থীর নাম</th>
                  <th>শ্রেণি</th>
                  <th>মোবাইল নম্বর</th>
                  <th>তারিখ</th>
                  <th>স্ট্যাটাস</th>
                  <th>অ্যাকশন</th>
                </tr>
              </thead>
              <tbody id="adminAdmissionsTableBody">
                ${admissionsList
                  .map(
                    (app, idx) => `
                  <tr id="appRow_${idx}">
                    <td><strong>${app.id}</strong></td>
                    <td>${app.name}</td>
                    <td>${app.sClass}</td>
                    <td>${app.mobile}</td>
                    <td>${app.date}</td>
                    <td>
                      <span class="status-chip ${
                        app.status === 'approved' ? 'status-approved' : app.status === 'rejected' ? 'status-rejected' : 'status-pending'
                      }" id="chipStatus_${idx}">
                        ${app.status === 'approved' ? 'অনুমোদিত' : app.status === 'rejected' ? 'বাতিল' : 'মুলতুবি'}
                      </span>
                    </td>
                    <td>
                      <button class="btn-fill-demo" style="background: #dcfce7; color: #166534;" onclick="approveAdmission(${idx})">
                        <i class="fas fa-check"></i>
                      </button>
                      <button class="btn-fill-demo" style="background: #fee2e2; color: #991b1b; margin-left: 4px;" onclick="rejectAdmission(${idx})">
                        <i class="fas fa-times"></i>
                      </button>
                    </td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Panel 3: Staff Management & Editing -->
      <div class="dash-panel" id="panelAdminStaff">
        <div class="dash-content-card">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px; flex-wrap: wrap; gap: 10px;">
            <div>
              <h4 style="margin: 0;"><i class="fas fa-users-cog"></i> শিক্ষক ও কর্মচারীবৃন্দ ব্যবস্থাপনা ও ছবি সম্পাদনা</h4>
              <p style="font-size: 0.82rem; color: var(--text-muted); margin-top: 4px;">ওয়েবসাইটের শিক্ষক ডিরেক্টরি এবং কর্মকর্তা তালিকা সরাসরি পরিচালনা ও সম্পাদনা করুন</p>
            </div>
            <button type="button" class="btn-primary-red" onclick="openAddTeacherModal()" style="padding: 8px 18px; font-size: 0.88rem;">
              <i class="fas fa-user-plus"></i> নতুন শিক্ষক / কর্মচারী যোগ করুন
            </button>
          </div>

          <div style="overflow-x: auto;">
            <table class="table-custom">
              <thead>
                <tr>
                  <th style="width: 70px;">ছবি</th>
                  <th>আইডি ও নাম</th>
                  <th>পদবি / পদমর্যাদা</th>
                  <th>বিষয় / বিভাগ</th>
                  <th>মোবাইল</th>
                  <th>অ্যাকশন (সম্পাদনা ও মুছুন)</th>
                </tr>
              </thead>
              <tbody id="adminStaffTableBody">
                <!-- Rendered dynamically by renderAdminTeachersTable() -->
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Panel 4: Portal Settings -->
      <div class="dash-panel" id="panelAdminSettings">
        <div class="dash-content-card">
          <h4><i class="fas fa-cogs"></i> স্কুল পোর্টাল দ্রুত কনফিগারেশন</h4>
          <div style="display: flex; flex-direction: column; gap: 14px;">
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px; background: #f8fafc; border-radius: 6px; border: 1px solid var(--border-color);">
              <div>
                <strong>২০২৬ সেশনের অনলাইন ভর্তি ফর্ম</strong>
                <p style="font-size: 0.8rem; color: var(--text-muted); margin: 0;">ওয়েবসাইটে শিক্ষার্থীদের অনলাইনে আবেদন গ্রহণ চালু রাখুন</p>
              </div>
              <span class="status-chip status-approved">সক্রিয় (Active)</span>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px; background: #f8fafc; border-radius: 6px; border: 1px solid var(--border-color);">
              <div>
                <strong>স্বয়ংক্রিয় অভিভাবক এসএমএস গেটওয়ে</strong>
                <p style="font-size: 0.8rem; color: var(--text-muted); margin: 0;">শিক্ষার্থীর অনুপস্থিতি ও নোটিশ তাৎক্ষণিক এসএমএসে পাঠানো</p>
              </div>
              <span class="status-chip status-approved">সংযুক্ত (Connected)</span>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px; background: #f8fafc; border-radius: 6px; border: 1px solid var(--border-color);">
              <div>
                <strong>অনলাইন ফলাফল প্রকাশনা সিস্টেম</strong>
                <p style="font-size: 0.8rem; color: var(--text-muted); margin: 0;">রোল নম্বর দিয়ে অনলাইনে মার্কশিট যাচাই সুবিধা</p>
              </div>
              <span class="status-chip status-approved">সক্রিয় (Active)</span>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 12px; background: #f8fafc; border-radius: 6px; border: 1px solid var(--border-color);">
              <div>
                <strong>ওয়েব ডেভেলপার পরিচিতি</strong>
                <p style="font-size: 0.8rem; color: var(--text-muted); margin: 0;">Robiul Alam (Software Engineer, sofTech BD)</p>
              </div>
              <span class="status-chip status-approved">সক্রিয় (Active)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  // Handle Admin Publish Notice Form
  const publishForm = document.getElementById('adminPublishNoticeForm');
  if (publishForm) {
    publishForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('admNoticeTitle').value.trim();
      const cat = document.getElementById('admNoticeCategory').value;
      const desc = document.getElementById('admNoticeDesc').value.trim();

      const catBadges = {
        exam: { class: 'badge-exam', text: 'পরীক্ষা' },
        admission: { class: 'badge-admission', text: 'ভর্তি তথ্য' },
        academic: { class: 'badge-academic', text: 'একাডেমিক' },
        admin: { class: 'badge-admin', text: 'প্রশাসনিক' }
      };

      const now = new Date();
      const day = String(now.getDate()).padStart(2, '0');
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const month = months[now.getMonth()];

      const newNotice = {
        id: Date.now(),
        day: day,
        month: month,
        year: '2026',
        category: cat,
        badgeClass: catBadges[cat].class,
        badgeText: catBadges[cat].text,
        title: title,
        isNew: true,
        desc: desc
      };

      noticesData.unshift(newNotice);

      if (typeof window.renderAllNotices === 'function') {
        window.renderAllNotices();
      }

      showToast('নতুন নোটিশটি সফলভাবে ওয়েবসাইটে প্রকাশিত হয়েছে!');
      publishForm.reset();
    });
  }

  // Populate Admin Teachers/Staff table
  renderAdminTeachersTable();
}

window.approveAdmission = function (idx) {
  if (admissionsList[idx]) {
    admissionsList[idx].status = 'approved';
    const chip = document.getElementById(`chipStatus_${idx}`);
    if (chip) {
      chip.className = 'status-chip status-approved';
      chip.textContent = 'অনুমোদিত';
    }
    showToast(`আবেদন ${admissionsList[idx].id} সফলভাবে অনুমোদিত হয়েছে!`);
  }
};

window.rejectAdmission = function (idx) {
  if (admissionsList[idx]) {
    admissionsList[idx].status = 'rejected';
    const chip = document.getElementById(`chipStatus_${idx}`);
    if (chip) {
      chip.className = 'status-chip status-rejected';
      chip.textContent = 'বাতিল';
    }
    showToast(`আবেদন ${admissionsList[idx].id} বাতিল করা হয়েছে`);
  }
};

// --------------------------------------------------------------------------
// TEACHER DASHBOARD
// --------------------------------------------------------------------------
function renderTeacherDashboard(container, user) {
  container.innerHTML = `
    <!-- Top Banner -->
    <div class="dashboard-top-banner" style="border-bottom-color: #0284c7;">
      <div class="dashboard-user-info">
        <img src="assets/images/asst_headmaster.jpg" alt="Teacher" class="dashboard-avatar">
        <div class="dashboard-user-text">
          <h3>মো: নজরুল ইসলাম (সহকারী প্রধান শিক্ষক)</h3>
          <div>
            <span class="dashboard-user-role-badge role-badge-teacher"><i class="fas fa-chalkboard-teacher"></i> শিক্ষক ড্যাশবোর্ড (আইডি: T-1056)</span>
            <span style="font-size: 0.8rem; color: #cbd5e1; margin-left: 8px;">বিষয়: সাধারণ গণিত ও উচ্চতর গণিত</span>
          </div>
        </div>
      </div>
      <div class="dashboard-actions-top">
        <button class="btn-dashboard-logout" onclick="closeAllModals(); showToast('শিক্ষক পোর্টাল থেকে সফলভাবে লগআউট হয়েছে');">
          <i class="fas fa-sign-out-alt"></i> লগআউট
        </button>
      </div>
    </div>

    <div style="padding: 24px;">
      <!-- Quick Stats -->
      <div class="dashboard-stats-grid">
        <div class="dash-stat-card">
          <div class="dash-stat-icon" style="background: #e0f2fe; color: #0284c7;"><i class="fas fa-clock"></i></div>
          <div class="dash-stat-info">
            <h5>আজকের ক্লাস</h5>
            <h3>৪ টি</h3>
          </div>
        </div>
        <div class="dash-stat-card">
          <div class="dash-stat-icon" style="background: #dcfce7; color: #16a34a;"><i class="fas fa-users"></i></div>
          <div class="dash-stat-info">
            <h5>মোট শিক্ষার্থী</h5>
            <h3>১২০ জন</h3>
          </div>
        </div>
        <div class="dash-stat-card">
          <div class="dash-stat-icon" style="background: #fef3c7; color: #d97706;"><i class="fas fa-user-check"></i></div>
          <div class="dash-stat-info">
            <h5>আজকের হাজিরা</h5>
            <h3>৯৬.২% সম্পন্ন</h3>
          </div>
        </div>
        <div class="dash-stat-card">
          <div class="dash-stat-icon" style="background: #f3e8ff; color: #7e22ce;"><i class="fas fa-clipboard-check"></i></div>
          <div class="dash-stat-info">
            <h5>নম্বর জমা স্ট্যাটাস</h5>
            <h3>১০০% জমা</h3>
          </div>
        </div>
      </div>

      <!-- Navigation Sub-tabs -->
      <div class="dashboard-nav-tabs">
        <button class="dash-nav-btn active" data-panel="panelTeacherAttendance">
          <i class="fas fa-clipboard-user"></i> ডিজিটাল ক্লাসরুম হাজিরা
        </button>
        <button class="dash-nav-btn" data-panel="panelTeacherMarks">
          <i class="fas fa-pen-nib"></i> পরীক্ষার নম্বর এন্ট্রি
        </button>
        <button class="dash-nav-btn" data-panel="panelTeacherRoutine">
          <i class="fas fa-calendar-day"></i> আজকের ক্লাস রুটিন
        </button>
        <button class="dash-nav-btn" data-panel="panelTeacherSMS">
          <i class="fas fa-sms"></i> অভিভাবকদের নোটিশ
        </button>
      </div>

      <!-- Panel 1: Digital Attendance -->
      <div class="dash-panel active" id="panelTeacherAttendance">
        <div class="dash-content-card">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; flex-wrap: gap: 10px;">
            <div>
              <h4 style="margin: 0;"><i class="fas fa-check-double"></i> ১০ম শ্রেণি - বিজ্ঞান শাখা (অদ্যকার উপস্থিতি গ্রহণ)</h4>
              <p style="font-size: 0.82rem; color: var(--text-muted); margin-top: 4px;">তারিখ: ১৮ অক্টোবর ২০২৬ | বিষয়: সাধারণ গণিত (১ম পিরিয়ড)</p>
            </div>
            <button class="btn-primary-red" onclick="saveClassAttendance()" style="padding: 8px 18px; font-size: 0.88rem;">
              <i class="fas fa-save"></i> হাজিরা সংরক্ষণ ও এসএমএস পাঠান
            </button>
          </div>

          <div style="overflow-x: auto;">
            <table class="table-custom">
              <thead>
                <tr>
                  <th>রোল</th>
                  <th>শিক্ষার্থীর নাম</th>
                  <th>বিভাগ</th>
                  <th>পূর্বের উপস্থিতি</th>
                  <th>আজকের স্ট্যাটাস (উপস্থিত / অনুপস্থিত)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>১০১</strong></td>
                  <td>তানভীর আহমেদ (Tanvir Ahmed)</td>
                  <td>বিজ্ঞান</td>
                  <td>৯৮%</td>
                  <td>
                    <button type="button" class="btn-fill-demo att-btn att-present" style="background:#16a34a; color:#fff;" onclick="toggleAtt(this)">
                      <i class="fas fa-check"></i> উপস্থিত
                    </button>
                  </td>
                </tr>
                <tr>
                  <td><strong>১০২</strong></td>
                  <td>ফারজানা আক্তার (Farzana Akter)</td>
                  <td>বিজ্ঞান</td>
                  <td>৯৬%</td>
                  <td>
                    <button type="button" class="btn-fill-demo att-btn att-present" style="background:#16a34a; color:#fff;" onclick="toggleAtt(this)">
                      <i class="fas fa-check"></i> উপস্থিত
                    </button>
                  </td>
                </tr>
                <tr>
                  <td><strong>১০৩</strong></td>
                  <td>মো: রাকিবুল ইসলাম (Rakibul Islam)</td>
                  <td>বিজ্ঞান</td>
                  <td>৮৯%</td>
                  <td>
                    <button type="button" class="btn-fill-demo att-btn att-absent" style="background:#dc2626; color:#fff;" onclick="toggleAtt(this)">
                      <i class="fas fa-times"></i> অনুপস্থিত
                    </button>
                  </td>
                </tr>
                <tr>
                  <td><strong>১০৪</strong></td>
                  <td>নুসরাত জাহান (Nusrat Jahan)</td>
                  <td>বিজ্ঞান</td>
                  <td>১০০%</td>
                  <td>
                    <button type="button" class="btn-fill-demo att-btn att-present" style="background:#16a34a; color:#fff;" onclick="toggleAtt(this)">
                      <i class="fas fa-check"></i> উপস্থিত
                    </button>
                  </td>
                </tr>
                <tr>
                  <td><strong>১০৫</strong></td>
                  <td>মাহিন চৌধুরী (Mahin Chowdhury)</td>
                  <td>বিজ্ঞান</td>
                  <td>৯৫%</td>
                  <td>
                    <button type="button" class="btn-fill-demo att-btn att-present" style="background:#16a34a; color:#fff;" onclick="toggleAtt(this)">
                      <i class="fas fa-check"></i> উপস্থিত
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Panel 2: Marks Entry -->
      <div class="dash-panel" id="panelTeacherMarks">
        <div class="dash-content-card">
          <h4><i class="fas fa-pen-fancy"></i> এসএসসি মডেল টেস্ট ২০২৬ - গণিত বিষয় নম্বর এন্ট্রি</h4>
          <form onsubmit="event.preventDefault(); showToast('১০ম শ্রেণির গণিত বিষয়ের নম্বর ডাটাবেজে সফলভাবে সংরক্ষিত হয়েছে!');">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">শ্রেণি ও শাখা</label>
                <input type="text" class="form-control" value="১০ম শ্রেণি (বিজ্ঞান শাখা)" readonly>
              </div>
              <div class="form-group">
                <label class="form-label">বিষয়</label>
                <input type="text" class="form-control" value="গণিত (বিষয় কোড: ১০৯)" readonly>
              </div>
            </div>

            <table class="table-custom" style="margin-bottom: 16px;">
              <thead>
                <tr>
                  <th>রোল</th>
                  <th>নাম</th>
                  <th>CQ নম্বর (৭০)</th>
                  <th>MCQ নম্বর (৩০)</th>
                  <th>মোট নম্বর (১০০)</th>
                  <th>লেটার গ্রেড</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>১০১</td>
                  <td>তানভীর আহমেদ</td>
                  <td><input type="number" class="form-control" style="width:80px; padding:4px;" value="65"></td>
                  <td><input type="number" class="form-control" style="width:80px; padding:4px;" value="28"></td>
                  <td><strong>৯৩</strong></td>
                  <td><strong style="color:var(--success-green);">A+ (5.00)</strong></td>
                </tr>
                <tr>
                  <td>১০২</td>
                  <td>ফারজানা আক্তার</td>
                  <td><input type="number" class="form-control" style="width:80px; padding:4px;" value="60"></td>
                  <td><input type="number" class="form-control" style="width:80px; padding:4px;" value="26"></td>
                  <td><strong>৮৬</strong></td>
                  <td><strong style="color:var(--success-green);">A+ (5.00)</strong></td>
                </tr>
                <tr>
                  <td>১০৩</td>
                  <td>মো: রাকিবুল ইসলাম</td>
                  <td><input type="number" class="form-control" style="width:80px; padding:4px;" value="52"></td>
                  <td><input type="number" class="form-control" style="width:80px; padding:4px;" value="24"></td>
                  <td><strong>৭৬</strong></td>
                  <td><strong style="color:var(--info-blue);">A (4.00)</strong></td>
                </tr>
              </tbody>
            </table>

            <div style="text-align: right;">
              <button type="submit" class="btn-primary-red">
                <i class="fas fa-check-circle"></i> ফলাফল অনুমোদন ও সংরক্ষণ করুন
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Panel 3: Routine -->
      <div class="dash-panel" id="panelTeacherRoutine">
        <div class="dash-content-card">
          <h4><i class="fas fa-calendar-alt"></i> আজকের সময়সূচি ও ক্লাসরুম রুটিন</h4>
          <table class="table-custom">
            <thead>
              <tr>
                <th>পিরিয়ড</th>
                <th>সময়</th>
                <th>শ্রেণি ও শাখা</th>
                <th>বিষয়</th>
                <th>কক্ষ নম্বর</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>১ম পিরিয়ড</td>
                <td>সকাল ০৯:৩০ - ১০:১৫</td>
                <td>১০ম শ্রেণি (বিজ্ঞান)</td>
                <td>উচ্চতর গণিত</td>
                <td>কক্ষ নং ১০৩ (দোতলা)</td>
              </tr>
              <tr>
                <td>৩য় পিরিয়ড</td>
                <td>সকাল ১১:০০ - ১১:৪৫</td>
                <td>৯ম শ্রেণি (বিজ্ঞান)</td>
                <td>সাধারণ গণিত</td>
                <td>কক্ষ নং ২০২</td>
              </tr>
              <tr>
                <td>৪র্থ পিরিয়ড</td>
                <td>দুপুর ১২:০০ - ১২:৪৫</td>
                <td>৮ম শ্রেণি (ক শাখা)</td>
                <td>গণিত</td>
                <td>কক্ষ নং ১০১</td>
              </tr>
              <tr>
                <td>৬ষ্ঠ পিরিয়ড</td>
                <td>দুপুর ০২:০০ - ০২:৪৫</td>
                <td>১০ম শ্রেণি (ব্যবসায়)</td>
                <td>সাধারণ বিজ্ঞান</td>
                <td>কক্ষ নং ১০৫</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Panel 4: SMS Alert -->
      <div class="dash-panel" id="panelTeacherSMS">
        <div class="dash-content-card">
          <h4><i class="fas fa-paper-plane"></i> শ্রেণির অভিভাবকদের তাৎক্ষণিক বার্তা পাঠান</h4>
          <form onsubmit="event.preventDefault(); showToast('১০ম শ্রেণির সকল শিক্ষার্থীর অভিভাবকদের মোবাইলে এসএমএস সফলভাবে প্রেরিত হয়েছে!'); this.reset();">
            <div class="form-group">
              <label class="form-label">প্রাপক শ্রেণি</label>
              <select class="form-control" required>
                <option value="10_sci">১০ম শ্রেণি - বিজ্ঞান শাখা (৪২ জন)</option>
                <option value="9_sci">৯ম শ্রেণি - বিজ্ঞান শাখা (৪০ জন)</option>
                <option value="8_a">৮ম শ্রেণি - ক শাখা (৪৫ জন)</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">বার্তা বিষয়</label>
              <input type="text" class="form-control" placeholder="যেমন: আগামীকালের গণিত ব্যবহারিক ক্লাস সংক্রান্ত" required>
            </div>
            <div class="form-group">
              <label class="form-label">এসএমএস বার্তা লিখুন (বাংলা / English)</label>
              <textarea class="form-control" rows="3" placeholder="শ্রদ্ধেয় অভিভাবক, আপনার সন্তানের আগামীকালের ক্লাসে..." required></textarea>
            </div>
            <button type="submit" class="btn-primary-red">
              <i class="fas fa-sms"></i> বাল্ক এসএমএস পাঠান
            </button>
          </form>
        </div>
      </div>
    </div>
  `;
}

window.toggleAtt = function (btn) {
  if (btn.classList.contains('att-present')) {
    btn.classList.remove('att-present');
    btn.classList.add('att-absent');
    btn.style.background = '#dc2626';
    btn.innerHTML = '<i class="fas fa-times"></i> অনুপস্থিত';
  } else {
    btn.classList.remove('att-absent');
    btn.classList.add('att-present');
    btn.style.background = '#16a34a';
    btn.innerHTML = '<i class="fas fa-check"></i> উপস্থিত';
  }
};

window.saveClassAttendance = function () {
  showToast('১০ম বিজ্ঞান শাখার হাজিরা সংরক্ষিত হয়েছে এবং অনুপস্থিত অভিভাবকদের কাছে এসএমএস বার্তা পাঠানো হয়েছে!');
};

// --------------------------------------------------------------------------
// STUDENT DASHBOARD
// --------------------------------------------------------------------------
function renderStudentDashboard(container, user) {
  container.innerHTML = `
    <!-- Top Banner -->
    <div class="dashboard-top-banner" style="border-bottom-color: var(--accent-gold);">
      <div class="dashboard-user-info">
        <img src="assets/images/kbss_logo.png" alt="Student" class="dashboard-avatar" style="background:#fff; object-fit: contain;">
        <div class="dashboard-user-text">
          <h3>তানভীর আহমেদ (Tanvir Ahmed)</h3>
          <div>
            <span class="dashboard-user-role-badge role-badge-student"><i class="fas fa-user-graduate"></i> ১০ম শ্রেণি - বিজ্ঞান শাখা | রোল: ১০৫৬৯৯</span>
            <span style="font-size: 0.8rem; color: #cbd5e1; margin-left: 8px;">রেজিস্ট্রেশন: ১৯১০২৪৮৮১২</span>
          </div>
        </div>
      </div>
      <div class="dashboard-actions-top">
        <button class="btn-dashboard-logout" onclick="closeAllModals(); showToast('শিক্ষার্থী পোর্টাল থেকে সফলভাবে লগআউট হয়েছে');">
          <i class="fas fa-sign-out-alt"></i> লগআউট
        </button>
      </div>
    </div>

    <div style="padding: 24px;">
      <!-- Quick Stats -->
      <div class="dashboard-stats-grid">
        <div class="dash-stat-card">
          <div class="dash-stat-icon" style="background: #e0f2fe; color: #0284c7;"><i class="fas fa-calendar-check"></i></div>
          <div class="dash-stat-info">
            <h5>গড় উপস্থিতি</h5>
            <h3>৯৬.৪%</h3>
          </div>
        </div>
        <div class="dash-stat-card">
          <div class="dash-stat-icon" style="background: #dcfce7; color: #16a34a;"><i class="fas fa-medal"></i></div>
          <div class="dash-stat-info">
            <h5>সর্বশেষ জিপিএ</h5>
            <h3>GPA 5.00</h3>
          </div>
        </div>
        <div class="dash-stat-card">
          <div class="dash-stat-icon" style="background: #fef3c7; color: #d97706;"><i class="fas fa-receipt"></i></div>
          <div class="dash-stat-info">
            <h5>বেতন ও ফি বকেয়া</h5>
            <h3>৳ ০.০০ (পরিশোধিত)</h3>
          </div>
        </div>
        <div class="dash-stat-card">
          <div class="dash-stat-icon" style="background: #f3e8ff; color: #7e22ce;"><i class="fas fa-book-reader"></i></div>
          <div class="dash-stat-info">
            <h5>লাইব্রেরি বই ইস্যু</h5>
            <h3>২ টি</h3>
          </div>
        </div>
      </div>

      <div class="dash-content-card">
        <h4><i class="fas fa-id-card"></i> ডিজিটাল স্টুডেন্ট আইডি ও প্রোফাইল সারাংশ</h4>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; font-size: 0.9rem; line-height: 1.8; color: var(--navy-slate);">
          <div>
            <p><strong>পিতার নাম:</strong> মো: কামাল হোসেন</p>
            <p><strong>মাতার নাম:</strong> ফাতেমা বেগম</p>
            <p><strong>শিক্ষাবর্ষ:</strong> ২০২৫-২০২৬</p>
            <p><strong>শাখা:</strong> দিবা শাখা (বাংলা মাধ্যম)</p>
          </div>
          <div>
            <p><strong>শ্রেণি শিক্ষক:</strong> মো: নজরুল ইসলাম</p>
            <p><strong>রক্তের গ্রুপ:</strong> B+ (পজিটিভ)</p>
            <p><strong>ঠিকানা:</strong> কালীবাজার, কুমিল্লা সদর দক্ষিণ, কুমিল্লা</p>
            <p><strong>এসএমএস মোবাইল:</strong> ০১৭১২-৩৪৫৬৭৮</p>
          </div>
        </div>

        <div style="margin-top: 20px; display: flex; gap: 12px; flex-wrap: wrap;">
          <button class="btn-primary-red" onclick="closeAllModals(); document.getElementById('results').scrollIntoView({behavior:'smooth'});">
            <i class="fas fa-poll"></i> আমার মার্কশিট ও রেজাল্ট দেখুন
          </button>
          <button class="btn-outline-white" style="background:var(--navy-slate); color:#fff; border:none;" onclick="window.print()">
            <i class="fas fa-print"></i> ডিজিটাল আইডি কার্ড প্রিন্ট
          </button>
        </div>
      </div>
    </div>
  `;
}

/* ==========================================================================
   14. TEACHER & STAFF MANAGEMENT (Admin CRUD & Public Sync)
   ========================================================================== */
const defaultTeachersData = [
  {
    id: 't_1',
    name: 'মো: আবুল বশার',
    role: 'প্রধান শিক্ষক',
    subject: 'সাধারণ প্রশাসন ও একাডেমিক',
    phone: '০১৭০১-১২২২৩৩',
    edu: 'এম.এ, বি.এড (১ম শ্রেণি) | অভিজ্ঞতা: ২২ বছর',
    photo: 'assets/images/headmaster.jpg'
  },
  {
    id: 't_2',
    name: 'মো: খোরশেদ আলম',
    role: 'সহকারী প্রধান শিক্ষক',
    subject: 'গণিত ও প্রশাসন',
    phone: '০১৭১২-৩৪৫৬৭৮',
    edu: 'এম.এস.সি (গণিত), বি.এড | অভিজ্ঞতা: ১৮ বছর',
    photo: 'assets/images/asst_headmaster.jpg'
  },
  {
    id: 't_3',
    name: 'আমির উন নিসা আলো',
    role: 'সিনিয়র শিক্ষক (ইংরেজি)',
    subject: 'ইংরেজি সাহিত্য ও ব্যাকরণ',
    phone: '০১৮১৯-৮৮৭৭৬৬',
    edu: 'এম.এ (ইংরেজি সাহিত্য), বি.এড | অভিজ্ঞতা: ১৫ বছর',
    photo: 'assets/images/senior_teacher.jpg'
  },
  {
    id: 't_4',
    name: 'ফজলুর রহমান',
    role: 'সিনিয়র শিক্ষক (বিজ্ঞান ও পদার্থ)',
    subject: 'বিজ্ঞান ও পদার্থবিজ্ঞান',
    phone: '০১৯১১-২২৩৩৪৪',
    edu: 'এম.এস.সি (পদার্থবিজ্ঞান), বি.এড | অভিজ্ঞতা: ১৪ বছর',
    photo: 'assets/images/chairman.jpg'
  }
];

let teachersData = [...defaultTeachersData];

function loadTeachersData() {
  try {
    const saved = localStorage.getItem('kbss_teachers_data');
    if (saved) {
      teachersData = JSON.parse(saved);
      if (!Array.isArray(teachersData) || teachersData.length === 0) {
        teachersData = [...defaultTeachersData];
        saveTeachersData();
      }
    } else {
      teachersData = [...defaultTeachersData];
      saveTeachersData();
    }
  } catch (e) {
    console.error('Error reading teachers data from localStorage:', e);
    teachersData = [...defaultTeachersData];
  }
}

function saveTeachersData() {
  try {
    localStorage.setItem('kbss_teachers_data', JSON.stringify(teachersData));
  } catch (e) {
    console.error('Error saving teachers data to localStorage:', e);
  }
}

function renderPublicFaculty() {
  const container = document.getElementById('facultyGridContainer');
  if (!container) return;

  if (!teachersData || teachersData.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 40px; color: var(--text-muted);">
        <p>বর্তমানে কোনো শিক্ষক বা কর্মকর্তার তথ্য উপলব্ধ নেই।</p>
      </div>
    `;
    return;
  }

  container.innerHTML = teachersData.map((t) => `
    <div class="teacher-card">
      <div class="teacher-thumb-wrap">
        <img src="${t.photo || 'assets/images/headmaster.jpg'}" alt="${t.name}" class="teacher-thumb" onerror="this.src='assets/images/headmaster.jpg'">
      </div>
      <div class="teacher-info">
        <h4 class="teacher-name">${t.name}</h4>
        <div class="teacher-role">${t.role}</div>
        <div class="teacher-edu">${t.edu || (t.subject ? 'বিষয়: ' + t.subject : '')}</div>
        ${t.phone ? `<div style="font-size: 0.76rem; color: var(--primary-red); margin-top: 4px;"><i class="fas fa-phone-alt"></i> ${t.phone}</div>` : ''}
      </div>
    </div>
  `).join('');
}

function renderAdminTeachersTable() {
  const tbody = document.getElementById('adminStaffTableBody');
  if (!tbody) return;

  if (!teachersData || teachersData.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align: center; color: var(--text-muted); padding: 28px;">
          <i class="fas fa-user-slash" style="font-size: 1.8rem; color: #cbd5e1; display: block; margin-bottom: 8px;"></i>
          কোনো শিক্ষক বা কর্মচারীর তথ্য পাওয়া যায়নি। নতুন শিক্ষক যোগ করতে উপরের বোতামে ক্লিক করুন।
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = teachersData.map((t) => `
    <tr id="staffRow_${t.id}">
      <td>
        <img src="${t.photo || 'assets/images/headmaster.jpg'}" alt="${t.name}" style="width: 44px; height: 44px; border-radius: 6px; object-fit: cover; border: 2px solid var(--accent-gold); box-shadow: var(--shadow-sm); display: block;" onerror="this.src='assets/images/headmaster.jpg'">
      </td>
      <td>
        <strong>${t.name}</strong>
        <div style="font-size: 0.74rem; color: var(--text-muted); font-family: monospace;">ID: ${t.id}</div>
      </td>
      <td>
        <span class="status-chip status-approved" style="font-weight: 500; font-size: 0.8rem;">
          ${t.role}
        </span>
      </td>
      <td>${t.subject || '—'}</td>
      <td>${t.phone || '—'}</td>
      <td>
        <div style="display: flex; gap: 6px; align-items: center;">
          <button type="button" class="btn-fill-demo" style="background: #e0f2fe; color: #0369a1; padding: 6px 12px; font-size: 0.82rem; border-radius: 4px;" onclick="openEditTeacherModal('${t.id}')" title="তথ্য ও ছবি সম্পাদনা করুন">
            <i class="fas fa-edit"></i> সম্পাদনা
          </button>
          <button type="button" class="btn-fill-demo" style="background: #fee2e2; color: #b91c1c; padding: 6px 10px; font-size: 0.82rem; border-radius: 4px;" onclick="deleteTeacher('${t.id}')" title="মুছে ফেলুন">
            <i class="fas fa-trash-alt"></i> মুছুন
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

function updateDashboardStaffCounts() {
  const topCount = document.getElementById('dashTopStaffCount');
  if (topCount) topCount.textContent = `${teachersData.length} জন`;
  const tabCount = document.getElementById('dashTeachersCount');
  if (tabCount) tabCount.textContent = `${teachersData.length}`;
}

window.openAddTeacherModal = function () {
  const modal = document.getElementById('teacherEditModal');
  const title = document.getElementById('teacherModalTitle');
  const idInput = document.getElementById('editTeacherId');
  const photoInput = document.getElementById('teacherPhotoInput');
  const photoData = document.getElementById('editTeacherPhotoData');
  const preview = document.getElementById('teacherPhotoPreview');
  const nameInput = document.getElementById('editTeacherName');
  const roleInput = document.getElementById('editTeacherRole');
  const subInput = document.getElementById('editTeacherSubject');
  const phoneInput = document.getElementById('editTeacherPhone');
  const eduInput = document.getElementById('editTeacherEdu');

  if (title) title.innerHTML = '<i class="fas fa-user-plus"></i> নতুন শিক্ষক / কর্মচারী যোগ করুন';
  if (idInput) idInput.value = '';
  if (photoData) photoData.value = 'assets/images/headmaster.jpg';
  if (preview) preview.src = 'assets/images/headmaster.jpg';
  if (photoInput) photoInput.value = '';
  if (nameInput) nameInput.value = '';
  if (roleInput) roleInput.value = '';
  if (subInput) subInput.value = '';
  if (phoneInput) phoneInput.value = '';
  if (eduInput) eduInput.value = '';

  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
};

window.openEditTeacherModal = function (id) {
  const teacher = teachersData.find((t) => t.id === id);
  if (!teacher) {
    showToast('শিক্ষকের তথ্য পাওয়া যায়নি');
    return;
  }

  const modal = document.getElementById('teacherEditModal');
  const title = document.getElementById('teacherModalTitle');
  const idInput = document.getElementById('editTeacherId');
  const photoInput = document.getElementById('teacherPhotoInput');
  const photoData = document.getElementById('editTeacherPhotoData');
  const preview = document.getElementById('teacherPhotoPreview');
  const nameInput = document.getElementById('editTeacherName');
  const roleInput = document.getElementById('editTeacherRole');
  const subInput = document.getElementById('editTeacherSubject');
  const phoneInput = document.getElementById('editTeacherPhone');
  const eduInput = document.getElementById('editTeacherEdu');

  if (title) title.innerHTML = '<i class="fas fa-user-edit"></i> শিক্ষক/কর্মচারীর তথ্য ও ছবি সম্পাদনা';
  if (idInput) idInput.value = teacher.id;
  if (photoData) photoData.value = teacher.photo;
  if (preview) preview.src = teacher.photo;
  if (photoInput) photoInput.value = '';
  if (nameInput) nameInput.value = teacher.name;
  if (roleInput) roleInput.value = teacher.role;
  if (subInput) subInput.value = teacher.subject || '';
  if (phoneInput) phoneInput.value = teacher.phone || '';
  if (eduInput) eduInput.value = teacher.edu || '';

  if (modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
};

window.closeTeacherEditModal = function () {
  const modal = document.getElementById('teacherEditModal');
  if (modal) modal.classList.remove('active');
  const dashModal = document.getElementById('portalDashboardModal');
  if (dashModal && dashModal.classList.contains('active')) {
    document.body.style.overflow = 'hidden';
  } else {
    document.body.style.overflow = '';
  }
};

window.setPresetPhoto = function (url) {
  const preview = document.getElementById('teacherPhotoPreview');
  const photoData = document.getElementById('editTeacherPhotoData');
  const photoInput = document.getElementById('teacherPhotoInput');

  if (preview) preview.src = url;
  if (photoData) photoData.value = url;
  if (photoInput) photoInput.value = '';
};

window.deleteTeacher = function (id) {
  const teacher = teachersData.find((t) => t.id === id);
  const name = teacher ? teacher.name : 'এই শিক্ষক/কর্মচারী';

  if (confirm(`আপনি কি নিশ্চিতভাবে "${name}"-এর তথ্য তালিকা ও ওয়েবসাইট থেকে মুছে ফেলতে চান?`)) {
    teachersData = teachersData.filter((t) => t.id !== id);
    saveTeachersData();
    renderPublicFaculty();
    renderAdminTeachersTable();
    updateDashboardStaffCounts();
    showToast(`"${name}"-এর তথ্য সফলভাবে মুছে ফেলা হয়েছে`);
  }
};

function setupTeacherFormHandler() {
  const photoInput = document.getElementById('teacherPhotoInput');
  const preview = document.getElementById('teacherPhotoPreview');
  const photoData = document.getElementById('editTeacherPhotoData');
  const form = document.getElementById('teacherDataForm');

  if (photoInput) {
    photoInput.addEventListener('change', function (e) {
      const file = e.target.files && e.target.files[0];
      if (file) {
        if (!file.type.startsWith('image/')) {
          showToast('অনুগ্রহ করে শুধুমাত্র ছবি ফাইল (JPG, PNG, GIF, WebP) নির্বাচন করুন');
          return;
        }

        const reader = new FileReader();
        reader.onload = function (evt) {
          const result = evt.target.result;
          if (preview) preview.src = result;
          if (photoData) photoData.value = result;
        };
        reader.readAsDataURL(file);
      }
    });
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      const id = document.getElementById('editTeacherId').value.trim();
      const name = document.getElementById('editTeacherName').value.trim();
      const role = document.getElementById('editTeacherRole').value.trim();
      const subject = document.getElementById('editTeacherSubject').value.trim();
      const phone = document.getElementById('editTeacherPhone').value.trim();
      const edu = document.getElementById('editTeacherEdu').value.trim();
      const photo = document.getElementById('editTeacherPhotoData').value.trim() || 'assets/images/headmaster.jpg';

      if (!name || !role || !subject) {
        showToast('অনুগ্রহ করে নাম, পদবি এবং বিষয় পূরণ করুন');
        return;
      }

      if (id) {
        // Edit existing teacher
        const index = teachersData.findIndex((t) => t.id === id);
        if (index !== -1) {
          teachersData[index] = {
            ...teachersData[index],
            name,
            role,
            subject,
            phone,
            edu,
            photo
          };
          showToast(`"${name}"-এর তথ্য ও ছবি সফলভাবে হালনাগাদ করা হয়েছে!`);
        }
      } else {
        // Add new teacher
        const newTeacher = {
          id: 't_' + Date.now(),
          name,
          role,
          subject,
          phone,
          edu,
          photo
        };
        teachersData.push(newTeacher);
        showToast(`নতুন শিক্ষক/কর্মচারী "${name}" সফলভাবে যুক্ত করা হয়েছে!`);
      }

      saveTeachersData();
      renderPublicFaculty();
      renderAdminTeachersTable();
      updateDashboardStaffCounts();
      closeTeacherEditModal();
    });
  }
}

function initFacultyManager() {
  loadTeachersData();
  renderPublicFaculty();
  setupTeacherFormHandler();
}

/* ==========================================================================
   15. DEVELOPER PROFILE
   ========================================================================== */
function initDeveloperProfile() {
  try {
    // Clear any previous temporary test storage to guarantee the asset image displays
    localStorage.removeItem('kbss_dev_profile');
  } catch (e) {}

  const photoElem = document.getElementById('footerDevPhoto');
  if (photoElem) {
    photoElem.src = 'assets/images/dev_profile.jpg';
  }
}

