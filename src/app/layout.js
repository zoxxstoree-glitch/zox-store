import { AuthProvider } from '../context/AuthContext';
import { CartProvider } from '../context/CartContext';
import Navbar from '../components/Navbar';
import { Toaster } from 'react-hot-toast';
import './globals.css';

export const metadata = {
  title: 'ZOX Store | جميع اشتراكاتك في مكان واحد',
  description: 'متجر ZOX لبيع اشتراكات البرامج والألعاب بأفضل الأسعار',
  
  icons: {
    icon: [
      { url: '/icon.png' },
      { url: '/logo.png', type: 'image/png' },
    ],
    apple: '/logo.png',
  },

  verification: {
    google: 'fDUpdf5p48FMI2fMZVFVdQV_SNj_kow4XeJ1UIW3nPU',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning={true}>
      <body 
        className="antialiased bg-[#08080a]" 
        suppressHydrationWarning={true} 
      >
        <AuthProvider>
          <CartProvider>
            <Toaster 
              position="top-center"
              toastOptions={{
                style: {
                  background: '#101012',
                  color: '#fff',
                  border: '1px solid rgba(255,255,255,0.05)',
                  borderRadius: '1.5rem',
                },
              }}
            />
            
            <Navbar /> 
            
            <main>
              {children}
            </main>
            
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
