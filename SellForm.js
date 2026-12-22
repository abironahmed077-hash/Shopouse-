'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabaseBrowser } from '@/lib/supabase/browser';

const MAX_IMAGES = 8;

export default function SellForm({ categories }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [f, setF] = useState({
    shop_name: '',
    phone: '',
    whatsapp: '',
    facebook: '',
    instagram: '',
    name: '',
    price: '',
    category: categories[0] || '',
    description: '',
  });
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [done, setDone] = useState(false);
  const [toastOn, setToastOn] = useState(false);

  useEffect(() => {
    if (!toastOn) return;
    const t = setTimeout(() => setToastOn(false), 2600);
    return () => clearTimeout(t);
  }, [toastOn]);

  useEffect(() => {
    supabaseBrowser().auth.getUser().then(({ data }) => {
      setUser(data.user);
      setReady(true);
    });
  }, []);

  function onFiles(e) {
    const list = Array.from(e.target.files || []).slice(0, MAX_IMAGES);
    setFiles(list);
    setPreviews(list.map((x) => URL.createObjectURL(x)));
  }

  async function submit(e) {
    e.preventDefault();
    setErr('');
    setDone(false);
    if (!files.length) return setErr('কমপক্ষে একটি ছবি দিন');
    if (!(Number(f.price) > 0)) return setErr('সঠিক দাম লিখুন');

    setBusy(true);
    try {
      const sb = supabaseBrowser();
      const { data: { user: me } } = await sb.auth.getUser();
      if (!me) throw new Error('আগে লগইন করুন');

      // ছবি Storage-এ আপলোড: ফোল্ডার = বিক্রেতার ইউজার আইডি
      const urls = [];
      for (const file of files) {
        const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
        const path = `${me.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error: upErr } = await sb.storage.from('product-images').upload(path, file, { contentType: file.type, upsert: false });
        if (upErr) throw upErr;
        urls.push(sb.storage.from('product-images').getPublicUrl(path).data.publicUrl);
      }

      const row = {
        owner_id: me.id,
        shop_name: f.shop_name.trim(),
        phone: f.phone.trim(),
        whatsapp: f.whatsapp.trim(),
        facebook: f.facebook.trim(),
        instagram: f.instagram.trim(),
        name: f.name.trim(),
        price: Number(f.price),
        category: f.category,
        description: f.description.trim(),
        stock: 1,
        image_url: urls[0],
        image_urls: urls,
      };
      const { error } = await sb.from('products').insert(row);
      if (error) throw error;

      setF({ ...f, name: '', price: '', description: '' });
      setFiles([]);
      setPreviews([]);
      setDone(true);
      setToastOn(true);
    } catch (e2) {
      setErr(e2.message || 'সমস্যা হয়েছে');
    } finally {
      setBusy(false);
    }
  }

  if (!ready) return <p className="muted">লোড হচ্ছে...</p>;

  if (!user) {
    return (
      <div className="sellmsg">
        <p>পণ্য যোগ করতে আগে লগইন করুন।</p>
        <Link href="/login" className="btn full">লগইন পেজে যান</Link>
      </div>
    );
  }

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  return (
    <form onSubmit={submit} className="form">
      <h2 style={{ margin: '4px 0 0' }}>দোকানের তথ্য</h2>

      <label>দোকানের নাম *</label>
      <input required value={f.shop_name} onChange={set('shop_name')} />

      <label>ফোন নম্বর *</label>
      <input type="tel" required value={f.phone} onChange={set('phone')} />

      <label>WhatsApp নম্বর *</label>
      <input type="tel" required value={f.whatsapp} onChange={set('whatsapp')} />

      <label>Facebook আইডি / পেজের লিংক</label>
      <input value={f.facebook} onChange={set('facebook')} />

      <label>Instagram লিংক / ইউজারনেম</label>
      <input value={f.instagram} onChange={set('instagram')} />

      <h2 style={{ margin: '14px 0 0' }}>পণ্যের তথ্য</h2>

      <label>পণ্যের নাম *</label>
      <input required value={f.name} onChange={set('name')} />

      <label>দাম (টাকা) *</label>
      <input type="number" min="1" required value={f.price} onChange={set('price')} />

      <label>ক্যাটাগরি *</label>
      <select required value={f.category} onChange={set('category')}>
        {categories.map((c) => <option key={c} value={c}>{c}</option>)}
      </select>

      <label>বিবরণ</label>
      <textarea value={f.description} onChange={set('description')} />

      <label>পণ্যের ছবি * (ফোনের গ্যালারি থেকে, একাধিক হতে পারে)</label>
      <input type="file" accept="image/*" multiple onChange={onFiles} />
      {previews.length > 0 && (
        <div className="imgs">{previews.map((src) => <img key={src} src={src} alt="" />)}</div>
      )}

      {err && <p className="err">{err}</p>}
      {toastOn && <div className="toast" role="status">পণ্য যোগ হয়েছে!</div>}
      {done && <p className="ok">পণ্য যোগ হয়েছে! <Link href="/" style={{ textDecoration: 'underline' }}>হোমে দেখুন</Link></p>}
      <button className="btn" disabled={busy} style={{ marginTop: 12 }}>
        {busy ? 'সেভ হচ্ছে...' : 'পণ্য যোগ করুন'}
      </button>
    </form>
  );
}
