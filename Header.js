'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabase/browser';
import { isAdminEmail } from '@/lib/admin';
import { cartCount, onCartChange } from '@/lib/cart';

export default function Header() {
  const [user, setUser] = useState(null);
  const [count, setCount] = useState(0);
  const [shop, setShop] = useState('আমার দোকান');
  const [q, setQ] = useState('');
  const router = useRouter();

  useEffect(() => {
    const sb = supabaseBrowser();
    sb.auth.getUser().then(({ data }) => setUser(data.user));
    const { data: sub } = sb.auth.onAuthStateChange((_e, session) => setUser(session?.user ?? null));
    sb.from('settings').select('value').eq('key', 'shop_name').single().then(({ data }) => {
      if (data?.value) setShop(data.value);
    });
    setCount(cartCount());
    const off = onCartChange(() => setCount(cartCount()));
    return () => { sub.subscription.unsubscribe(); off(); };
  }, []);

  function search(e) {
    e.preventDefault();
    router.push(q.trim() ? `/?q=${encodeURIComponent(q.trim())}` : '/');
  }

  return (
    <header className="header">
      <div className="container bar">
        <Link href="/" className="brand">{shop}</Link>
        <form onSubmit={search} className="search">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="পণ্য খুঁজুন" />
        </form>
        <nav className="nav">
          <Link href="/cart">কার্ট ({count})</Link>
          <Link href="/sell">পণ্য যোগ</Link>
          {user && isAdminEmail(user.email) && <Link href="/admin" className="btn small">Admin</Link>}
          <Link href="/login">লগইন</Link>
        </nav>
      </div>
    </header>
  );
}
