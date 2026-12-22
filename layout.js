import './globals.css';
import Header from '@/components/Header';
import BottomNav from '@/components/BottomNav';
import { getSettings } from '@/lib/data';

export const metadata = {
  title: 'shopouse',
  description: 'সহজে কেনাকাটা',
  viewport: 'width=device-width, initial-scale=1',
};

export default async function RootLayout({ children }) {
  const s = await getSettings();
  return (
    <html lang="bn">
      <body>
        <Header />
        <main className="container">{children}</main>
        <footer className="footer">© {new Date().getFullYear()}</footer>
        <BottomNav shopPhone={s.shop_phone} />
      </body>
    </html>
  );
}
