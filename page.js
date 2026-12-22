import Link from 'next/link';
import ProductCard from '@/components/ProductCard';
import { getSettings, getProducts } from '@/lib/data';

export default async function Home({ searchParams }) {
  const cat = searchParams?.cat;
  const q = searchParams?.q;
  const [s, products] = await Promise.all([getSettings(), getProducts({ category: cat, q })]);

  return (
    <>
      {s.banner_url && <img className="banner" src={s.banner_url} alt={s.shop_name} />}

      <h2>ক্যাটাগরি</h2>
      <div className="chips">
        <Link className={!cat ? 'chip on' : 'chip'} href="/">সব</Link>
        {s.categories.map((c) => (
          <Link key={c} className={cat === c ? 'chip on' : 'chip'} href={`/?cat=${encodeURIComponent(c)}`}>{c}</Link>
        ))}
      </div>

      <h2>পণ্য {q ? <small className="muted">"{q}"</small> : null}</h2>
      {products.length
        ? <div className="grid">{products.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        : <p className="muted">কোনো পণ্য পাওয়া যায়নি</p>}
    </>
  );
}
