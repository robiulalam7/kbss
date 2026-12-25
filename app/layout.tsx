import type { Metadata, Viewport } from 'next';
import './globals.css';
import './admin.css';
import { SchoolProvider } from '@/context/SchoolContext';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: 'কালী বাজার মাধ্যমিক বিদ্যালয় | Kalibazar Secondary School - EIIN: 105699',
  description:
    'কালী বাজার মাধ্যমিক বিদ্যালয় (Kalibazar Secondary School), কুমিল্লা সদর দক্ষিণ, কুমিল্লা। স্থাপিত ১৯৪৭ খ্রিষ্টাব্দ। EIIN: 105699, কোড: ৭৮১২। কুমিল্লা শিক্ষা বোর্ড অনুমোদিত ঐতিহ্যবাহী মডেল বিদ্যাপীঠ।',
  keywords: [
    'Kalibazar Secondary School',
    'কালী বাজার মাধ্যমিক বিদ্যালয়',
    'Kalibazar High School',
    'EIIN 105699',
    'Comilla Board',
    'Comilla Sadar Dakshin',
    'School Admission 2026',
    'SSC Result',
  ],
  icons: {
    icon: '/assets/images/kbss_logo.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="bn">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Poppins:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
          integrity="sha512-DTOQO9RWCH3ppGqcWaEA1BIZOC6xxalwEsw9c2QQeAIftl+Vegovlnee1c9QX4TctnWMn13TZye+giMm8e2LwA=="
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
        />
      </head>
      <body>
        <SchoolProvider>{children}</SchoolProvider>
      </body>
    </html>
  );
}
