// ইউজারের নাম ও ছবি (Facebook / Google দুটোতেই কাজ করে)
export function userName(u) {
  const m = u?.user_metadata || {};
  return m.full_name || m.name || u?.email || 'ইউজার';
}

export function userAvatar(u) {
  const m = u?.user_metadata || {};
  return m.avatar_url || m.picture || '';
}
