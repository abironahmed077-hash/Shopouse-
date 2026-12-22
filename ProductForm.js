'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabase/browser';

export default function ProductForm({ categories, initial }) {
  const router = useRouter();
  const [f, setF] = useState({
    name: initial?.name || '',
    price: initial?.price ?? '',
    description: initial?.description || '',
    category: initial?.category || categories[0] || '',
    stock: initial?.stock ?? 0,
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(initial?.image_url || '');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  function onFile(e) {
    const x = e.target.files?.[0];
    if (!x) return;
    setFile(x);
    setPreview(URL.createObjectURL(x));
  }

  async function submit(e) {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      const sb = supabaseBrowser();
      let image_url = initial?.image_url || null;

      if (file) {
        const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
        const path = `products/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error: upErr } = await sb.storage.from('product-images').upload(path, file, { contentType: file.type, upsert: false });
        if (upErr) throw upErr;
        image_url = sb.storage.from('product-images').getPublicUrl(path).data.publicUrl;
      }

      const row = {
        name: f.name.trim(),
        price: Number(f.price),
        description: f.description.trim(),
        category: f.category,
        stock: Math.max(0, parseInt(f.stock, 10) || 0),
        image_url,
      };
      if (!row.name || !(row.price > 0)) throw new Error('নাম ও সঠিক দাম লিখুন');

      const res = initial
        ? await sb.from('products').update(row).eq('id', initial.id)
        : await sb.from('products').insert(row);
      if (res.error) throw res.error;

      router.push('/admin/products');
      router.refresh();
    } catch (e2) {
      setErr(e2.message || 'সমস্যা হয়েছে');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="form">
      <label>প্রোডাক্টের নাম *</label>
      <input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />

      <label>দাম (টাকা) *</label>
      <input type="number" min="1" required value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} />

      <label>ক্যাটাগরি</label>
      <select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>
        {categories.map((c) => <option key={c} value={c}>{c}</option>)}
      </select>

      <label>স্টক (কতটি আছে)</label>
      <input type="number" min="0" value={f.stock} onChange={(e) => setF({ ...f, stock: e.target.value })} />

      <label>বিবরণ</label>
      <textarea value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />

      <label>ছবি (ফোনের গ্যালারি থেকে)</label>
      <input type="file" accept="image/*" onChange={onFile} />
      {preview && <img src={preview} alt="" style={{ width: 140, borderRadius: 10, marginTop: 8 }} />}

      {err && <p className="err">{err}</p>}
      <button className="btn" disabled={busy} style={{ marginTop: 12 }}>
        {busy ? 'সেভ হচ্ছে...' : initial ? 'সেভ করুন' : 'প্রোডাক্ট যোগ করুন'}
      </button>
    </form>
  );
}
