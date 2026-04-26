"use client";
import React from 'react';
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext'; 
import { User, LogOut, LayoutDashboard, ShoppingCart, ShieldCheck, Home } from 'lucide-react';
import { auth } from '../lib/firebase'; 
import { signOut } from 'firebase/auth';
import { toast } from 'react-hot-toast';
import { useRouter } from 'next/navigation';

export default function Navbar() {
  const { user, role } = useAuth();
  const { cartItems = [] } = useCart(); 
  const router = useRouter();

  const cartItemsCount = cartItems?.length || 0;

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast.success("تم تسجيل الخروج ✅");
      router.push('/');
      router.refresh();
    } catch (error) {
      toast.error("فشل تسجيل الخروج");
      console.error(error);
    }
  };

  return (
    <nav className="bg-[#101012] border-b border-white/5 py-3 px-4 md:px-8 sticky top-0 z-[100] backdrop-blur-xl bg-opacity-80 shadow-2xl">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        
        {/* 1. اللوجو (Logo) */}
        <Link href="/" className="flex items-center gap-3 group shrink-0">
          <img 
            src="/logo.png" 
            alt="ZOX Logo"
            className="w-12 md:w-20 object-contain transition-transform group-hover:scale-110 duration-500" 
          />
        </Link>

        {/* 2. الروابط والأزرار (Actions) */}
        <div className="flex items-center gap-2 md:gap-4">
          
          {/* ✅ رابط الإثباتات الجديد - شكل مميز */}
          <Link 
            href="/proofs" 
            className="flex items-center gap-2 px-4 py-2 bg-white/5 text-gray-400 rounded-2xl hover:bg-purple-600/10 hover:text-purple-500 transition-all group border border-white/5"
          >
            <ShieldCheck size={16} className="group-hover:scale-110 transition-transform" />
            <span className="hidden md:block text-[10px] font-black uppercase italic tracking-widest">الإثباتات</span>
          </Link>

          {/* 🛒 أيقونة العربة (Cart) */}
          <Link href="/cart" className="relative p-3 bg-white/5 text-gray-400 rounded-2xl hover:bg-white/10 hover:text-purple-500 transition-all group border border-white/5">
            <ShoppingCart size={18} className="group-hover:rotate-12 transition-transform" />
            {cartItemsCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-purple-600 text-white text-[9px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-[#101012] shadow-lg animate-bounce">
                {cartItemsCount}
              </span>
            )}
          </Link>

          {/* فاصل بسيط */}
          <div className="w-[1px] h-6 bg-white/10 mx-1 hidden md:block"></div>

          {/* التحكم في الحساب */}
          {user ? (
            <div className="flex items-center gap-2">
                {/* زر الأدمن (يظهر فقط للأدمن) */}
                {role === 'admin' && (
                    <Link href="/admin" className="px-4 py-2 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition font-black text-[9px] uppercase tracking-tighter shadow-lg shadow-purple-600/20">
                      ADMIN
                    </Link>
                )}
                
                {/* البروفايل */}
                <Link href="/profile" className="p-3 bg-white/5 text-gray-400 rounded-2xl hover:bg-white/10 hover:text-white transition-all border border-white/5">
                    <User size={18} />
                </Link>

                {/* تسجيل الخروج */}
                <button 
                  onClick={handleLogout} 
                  className="p-3 bg-red-500/10 text-red-500 rounded-2xl hover:bg-red-500 hover:text-white transition-all border border-red-500/10"
                >
                    <LogOut size={18} />
                </button>
            </div>
          ) : (
            /* زر تسجيل الدخول للزوار */
            <Link href="/login" className="bg-white text-black px-6 py-2.5 rounded-2xl font-black text-[11px] uppercase italic shadow-xl transition-all hover:bg-purple-600 hover:text-white active:scale-95">
                Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}