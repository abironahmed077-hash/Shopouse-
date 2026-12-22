// বিক্রেতার যোগাযোগের লিংক বানানোর সহায়ক ফাংশন

export function telLink(num) {
  return 'tel:' + String(num || '').replace(/[^\d+]/g, '');
}

// 01XXXXXXXXX → 8801XXXXXXXXX (বাংলাদেশ কোড সহ)
export function waLink(num) {
  let d = String(num || '').replace(/\D/g, '');
  if (d.startsWith('01')) d = '88' + d;
  return d ? `https://wa.me/${d}` : '';
}

// শুধু আইডি/পেজের নাম দিলে পূর্ণ লিংক বানায়, পূর্ণ লিংক দিলে সেটাই ব্যবহার করে
export function fbLink(v) {
  v = String(v || '').trim();
  if (!v) return '';
  if (/^https?:\/\//i.test(v)) return v;
  if (/^(www\.)?facebook\.com/i.test(v)) return 'https://' + v;
  return `https://facebook.com/${v.replace(/^@/, '')}`;
}

export function igLink(v) {
  v = String(v || '').trim();
  if (!v) return '';
  if (/^https?:\/\//i.test(v)) return v;
  if (/^(www\.)?instagram\.com/i.test(v)) return 'https://' + v;
  return `https://instagram.com/${v.replace(/^@/, '')}`;
}
