"use client";
import React from 'react';
import Link from 'next/link';
import { Star, ArrowUpRight, Ban, Crown, ShoppingCart } from 'lucide-react'; // ضفنا ShoppingCart
import { useAuth } from '../context/AuthContext'; 
import { useCart } from '../context/CartContext'; // ضفنا الـ Cart Context
import { toast } from 'react-hot-toast';

export default function ProductCard({ product }) {
  const { role } = useAuth();
  const { addToCart } = useCart(); // جلب فانكشن الإضافة للسلة
  const isOutOfStock = product.inStock === false;
  const isMerchant = role === 'merchant';

  const currentPlan = product.plans?.[0];
  const displayedPrice = isMerchant ? currentPlan?.merchantPrice : currentPlan?.price;

  // فانكشن الإضافة السريعة للسلة
  const handleAddToCart = (e) => {
    e.preventDefault(); // عشان الكليك ما يفتحش صفحة المنتج
    if (isOutOfStock) return;
    
    if (currentPlan) {
      addToCart(product, currentPlan);
      toast.success(`تمت إضافة ${product.name} إلى السلة 🛒`, {
        style: {
          borderRadius: '15px',
          background: '#101012',
          color: '#fff',
          border: '1px solid rgba(139, 92, 246, 0.2)'
        }
      });
    }
  };

  return (
    <div className="relative group">
      <Link 
        href={`/product/${product.id}`} 
        className={`block bg-[#101012] rounded-[2.5rem] border border-white/5 p-6 transition-all duration-500 overflow-hidden relative
          ${isOutOfStock ? 'hover:border-red-600/30' : 'hover:border-purple-600/50 hover:shadow-[0_0_40px_rgba(139,92,246,0.1)]'}
        `}
      >
        {/* شارات الحالة (Sold Out / Merchant) */}
        <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
          {isOutOfStock && (
            <div className="bg-red-600 text-white text-[8px] font-black px-2 py-1 rounded-lg uppercase italic tracking-tighter">
              Sold Out
            </div>
          )}
          {isMerchant && !isOutOfStock && (
            <div className="bg-blue-600 text-white text-[8px] font-black px-3 py-1 rounded-full shadow-xl flex items-center gap-1 italic uppercase">
              <Crown size={8} /> Merchant
            </div>
          )}
        </div>

        {/* الصورة */}
        <div className={`relative aspect-video mb-6 overflow-hidden rounded-2xl bg-black/20 ${isOutOfStock ? 'grayscale opacity-60' : ''}`}>
          <img src={product.image} alt={product.name} className="w-full h-full object-contain p-4 group-hover:scale-110 transition-transform duration-700" />
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest italic">
            <span className="text-purple-500">ZOX OFFICIAL</span>
            <div className="flex text-yellow-500 gap-0.5">
              {[...Array(5)].map((_, i) => <Star key={i} size={10} fill="currentColor" />)}
            </div>
          </div>

          <h3 className="text-2xl font-black italic uppercase tracking-tighter text-white group-hover:text-purple-500 transition-colors">
            {product.name}
          </h3>

          <div className="pt-4 border-t border-white/5 flex justify-between items-end">
            <div className="flex items-baseline gap-1">
              <span className="text-[10px] font-black text-purple-600 italic uppercase">EGP</span>
              <span className="text-3xl font-black italic text-white leading-none">
                {displayedPrice || 0}
              </span>
            </div>

            {/* الأزرار التفاعلية */}
            <div className="flex gap-2">
              {/* 🔥 زرار العربة الجديد */}
              {!isOutOfStock && (
                <button 
                  onClick={handleAddToCart}
                  className="w-12 h-12 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center text-white hover:bg-purple-600 hover:border-purple-500 transition-all active:scale-90"
                  title="إضافة للسلة"
                >
                  <ShoppingCart size={20} />
                </button>
              )}

              {/* زرار الدخول للمنتج */}
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${isOutOfStock ? 'bg-red-600/10 text-red-600' : 'bg-purple-600 text-white group-hover:bg-white group-hover:text-black'}`}>
                {isOutOfStock ? <Ban size={20} /> : <ArrowUpRight size={24} />}
              </div>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}