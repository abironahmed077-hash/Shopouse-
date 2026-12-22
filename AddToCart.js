'use client';

import { useState } from 'react';
import Link from 'next/link';
import { addToCart } from '@/lib/cart';

export default function AddToCart({ p }) {
  const [done, setDone] = useState(false);
  const out = p.stock <= 0;
  return (
    <div className="actions">
      <button className="btn" disabled={out} onClick={() => { addToCart(p, 1); setDone(true); }}>
        কার্টে যোগ করুন
      </button>
      {done && <Link className="btn line" href="/cart">কার্ট দেখুন</Link>}
    </div>
  );
}
