import { supabaseServer } from './supabase/server';

export async function getSettings() {
  const { data } = await supabaseServer().from('settings').select('key,value');
  const o = {};
  (data || []).forEach((r) => (o[r.key] = r.value));
  return {
    shop_name: o.shop_name || 'shopouse',
    shop_phone: o.shop_phone || '',
    banner_url: o.banner_url || '',
    categories: (o.categories || '').split(',').map((s) => s.trim()).filter(Boolean),
  };
}

export async function getProducts({ category, q } = {}) {
  let query = supabaseServer().from('products').select('*').order('created_at', { ascending: false });
  if (category) query = query.eq('category', category);
  if (q) query = query.ilike('name', `%${q}%`);
  const { data } = await query;
  return data || [];
}

export async function getProduct(id) {
  const { data } = await supabaseServer().from('products').select('*').eq('id', id).single();
  return data;
}
