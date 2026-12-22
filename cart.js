// কার্ট ব্রাউজারে (localStorage) থাকে। অর্ডারের সময় সার্ভার দাম নিজে যাচাই করে।
const KEY = 'shop_cart';

export function readCart() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

export function writeCart(items) {
  localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new Event('cart-change'));
}

export function cartCount() {
  return readCart().reduce((s, i) => s + i.qty, 0);
}

export function addToCart(p, qty = 1) {
  const items = readCart();
  const found = items.find((i) => i.id === p.id);
  if (found) found.qty += qty;
  else items.push({ id: p.id, name: p.name, price: Number(p.price), image_url: p.image_url, qty });
  writeCart(items);
}

export function onCartChange(fn) {
  window.addEventListener('cart-change', fn);
  return () => window.removeEventListener('cart-change', fn);
}
