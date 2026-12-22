// পেজ লোড হওয়ার সময় শিমার স্কেলিটন (খালি স্ক্রিনের বদলে)
export default function Loading() {
  return (
    <div>
      <div className="sk sk-banner" />
      <div className="grid" style={{ marginTop: 22 }}>
        {Array.from({ length: 6 }).map((_, i) => (
          <div className="sk-card" key={i}>
            <div className="sk sk-img" />
            <div className="cbody">
              <div className="sk sk-line" />
              <div className="sk sk-line short" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
