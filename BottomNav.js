'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { waLink } from '@/lib/links';

// নিচের মেনু: ক্যাটাগরি, পণ্য যোগ, হোম (মাঝে), মেসেজ, লগইন
export default function BottomNav({ shopPhone }) {
  const path = usePathname() || '/';
  const msg = waLink(shopPhone);
  const on = [
    path.startsWith('/categories'),
    path.startsWith('/sell'),
    path === '/',
    false,
    path.startsWith('/login'),
  ];
  const idx = on.indexOf(true);
  // সক্রিয় সূচক (CSS ::before) এখন কোন বাটনের নিচে থাকবে
  const style = {
    '--ix': `${idx < 0 ? 50 : idx * 20 + 10}%`,
    '--io': idx === 2 || idx < 0 ? 0 : 1,
  };

  return (
    <nav className="bnav" style={style} aria-label="মূল মেনু">
      <Link href="/categories" className={on[0] ? 'on' : ''}>
        <svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg>
        <span>ক্যাটাগরি</span>
      </Link>
      <Link href="/sell" className={on[1] ? 'on' : ''}>
        <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M12 8v8M8 12h8" /></svg>
        <span>পণ্য যোগ</span>
      </Link>
      <Link href="/" className={`bn-home ${on[2] ? 'on' : ''}`}>
        <span className="circle">
          <svg viewBox="0 0 24 24"><path d="M3 11.2 12 4l9 7.2V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" /></svg>
        </span>
        <span>হোম</span>
      </Link>
      {msg ? (
        <a href={msg} target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.6A8 8 0 1 1 21 12z" /></svg>
          <span>মেসেজ</span>
        </a>
      ) : (
        <span className="disabled">
          <svg viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.6A8 8 0 1 1 21 12z" /></svg>
          <span>মেসেজ</span>
        </span>
      )}
      <Link href="/login" className={on[4] ? 'on' : ''}>
        <svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>
        <span>লগইন</span>
      </Link>
    </nav>
  );
}
