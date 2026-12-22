'use client';

import { useRouter } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabase/browser';

export default function DeleteProductButton({ id, imageUrl }) {
  const router = useRouter();

  async function del() {
    if (!confirm('এই প্রোডাক্টটি মুছবেন?')) return;
    const sb = supabaseBrowser();
    const { error } = await sb.from('products').delete().eq('id', id);
    if (error) return alert(error.message);
    const marker = '/product-images/';
    if (imageUrl && imageUrl.includes(marker)) {
      const path = decodeURIComponent(imageUrl.split(marker)[1]);
      await sb.storage.from('product-images').remove([path]);
    }
    router.refresh();
  }

  return <button className="linkbtn danger" onClick={del}>Delete</button>;
}
