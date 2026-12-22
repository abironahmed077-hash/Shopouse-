import Link from 'next/link';
import { money } from '@/lib/format';

export default function ProductCard({ p }) {
  return (
    <Link href={`/product/${p.id}`} className="card">
      {p.image_url ? <img className="pimg" src={p.image_url} alt={p.name} /> : <div className="pimg" />}
      <div className="cbody">
        <div className="pname">{p.name}</div>
        <div className="price">{money(p.price)}</div>
        {p.stock <= 0 && <div className="out">স্টক শেষ</div>}
      </div>
    </Link>
  );
}
