"use client";
import React, { useState, useEffect, useMemo } from 'react';
import { db } from '../lib/firebase'; 
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard'; 
import { Search, ShoppingBag, Zap, Loader2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function HomePage() {
  const [products, setProducts] = useState([]); 
  const [activeCategory, setActiveCategory] = useState("الكل");
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const { authLoading } = useAuth(); 

  const [suggestions, setSuggestions] = useState([]);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    const q = query(collection(db, "products"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setProducts(data);
      setLoading(false);
    }, (error) => {
      console.error("Firestore Error:", error.code);
      setLoading(false); 
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setSuggestions([]);
      return;
    }
    const filtered = products.filter(product =>
      product.name?.toLowerCase().includes(searchQuery.toLowerCase())
    ); 
    setSuggestions(filtered);
  }, [searchQuery, products]);

  const categories = useMemo(() => {
    const extracted = products
      .map(p => p.category)
      .filter(cat => cat && typeof cat === 'string' && cat.trim() !== "");
    return ["الكل", ...new Set(extracted)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    let result = products;
    if (activeCategory !== "الكل") {
      result = result.filter(p => p.category === activeCategory);
    }
    if (searchQuery) {
      result = result.filter(p => 
        p.name?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    return result;
  }, [activeCategory, searchQuery, products]);

  if (!isMounted || (loading && authLoading)) {
    return (
        <div className="min-h-screen bg-[#08080a] flex items-center justify-center">
            <Loader2 className="animate-spin text-purple-600" size={40} />
        </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#08080a] text-white font-sans overflow-x-hidden pb-20" dir="rtl">
      
      <header className="relative w-full h-[600px] md:h-[750px] flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 w-full h-full z-0"
          style={{
            backgroundImage: `url('/1.1.png')`, 
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <div className="absolute inset-0 bg-black/60 z-10"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#08080a] via-transparent to-black/20 z-20"></div>

        <div className="relative z-30 max-w-5xl mx-auto px-6 text-center space-y-8 animate-in fade-in slide-in-from-bottom-10 duration-1000">
          <h1 className="text-5xl md:text-8xl font-black italic uppercase tracking-tighter leading-[0.9]">
            جميع اشتراكاتك <br />
            <span className="text-purple-500 drop-shadow-[0_0_30px_rgba(168,85,247,0.4)]">في مكان واحد</span>
          </h1>

          <div className="relative w-full max-w-2xl mx-auto mt-10 group">
            <div className="relative flex flex-col bg-[#0c0c0e]/80 border border-white/10 backdrop-blur-xl rounded-[2.5rem] p-1.5 shadow-2xl">
              <div className="relative flex items-center w-full">
                <input 
                  type="text" 
                  placeholder="ابحث عن برنامج أو اشتراك..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent p-5 pr-14 outline-none text-right font-bold text-base md:text-lg" 
                  suppressHydrationWarning
                />
                <Search className="absolute right-6 text-purple-500" size={24} />
              </div>

              {suggestions.length > 0 && (
                <div className="absolute top-[110%] left-0 right-0 bg-[#101012] border border-white/5 rounded-[2.5rem] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-300">
                  <div className="max-h-[380px] overflow-y-auto custom-search-scrollbar p-2">
                    {suggestions.map((product) => (
                      <Link 
                        key={product.id} 
                        href={`/product/${product.id}`}
                        className="flex items-center gap-4 p-4 hover:bg-white/5 rounded-[1.8rem] transition-all group border-b border-white/5 last:border-none"
                      >
                        <div className="w-12 h-12 bg-black/40 rounded-2xl flex items-center justify-center border border-white/5 shrink-0 overflow-hidden">
                          <img src={product.image} alt="" className="w-full h-full object-contain p-2 group-hover:scale-110 transition-transform" />
                        </div>
                        <div className="flex-1 text-right">
                          <h4 className="font-black italic text-sm text-white tracking-tighter uppercase">{product.name}</h4>
                          <p className="text-[10px] text-purple-500 font-bold uppercase italic tracking-widest">عرض التفاصيل</p>
                        </div>
                        <ArrowLeft size={16} className="text-gray-700 group-hover:text-purple-500 transition-colors" />
                      </Link>
                    ))}
                  </div>
                  <div className="bg-white/5 p-3 text-center border-t border-white/5">
                    <p className="text-[9px] text-gray-500 font-black uppercase italic tracking-widest">نتائج سريعة لـ: {searchQuery}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <section className="px-5 max-w-7xl mx-auto flex gap-3 overflow-x-auto py-12 no-scrollbar justify-start md:justify-center relative z-40 -mt-10">
        {categories.map((cat, i) => (
          <button 
            key={i} 
            onClick={() => setActiveCategory(cat)}
            suppressHydrationWarning
            className={`px-8 py-3 rounded-full text-sm font-bold whitespace-nowrap transition-all duration-300 border backdrop-blur-md ${
              activeCategory === cat 
              ? "bg-purple-600 border-purple-500 shadow-[0_0_20px_rgba(139,92,246,0.4)] text-white scale-105" 
              : "bg-[#101012]/80 border-white/5 text-gray-500 hover:text-white"
            }`}
          >
            {cat}
          </button>
        ))}
      </section>

      <main className="px-5 max-w-7xl mx-auto mt-10">
        <div className="flex justify-between items-center mb-12">
            <h2 className="text-3xl font-black flex items-center gap-3 italic uppercase tracking-tighter">
                <div className="w-10 h-10 bg-purple-600/10 rounded-xl flex items-center justify-center text-purple-500">
                    <ShoppingBag size={24} />
                </div>
                منتجاتنا
            </h2>
            <div className="text-[10px] font-black text-gray-500 bg-white/5 px-4 py-2 rounded-full border border-white/5 italic uppercase tracking-widest">
                {filteredProducts.length} منتج متاح
            </div>
        </div>
        
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-purple-600" size={40} />
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProducts.map(p => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="text-center py-32 border-2 border-dashed border-white/5 rounded-[3rem] flex flex-col items-center">
              <Zap className="text-gray-800 mb-4" size={48} />
              <p className="text-gray-500 font-black italic uppercase tracking-widest">لا توجد نتائج بحث</p>
              <button onClick={() => {setActiveCategory("الكل"); setSearchQuery("")}} className="mt-4 text-purple-500 font-bold hover:underline italic uppercase text-xs">عرض جميع المنتجات</button>
          </div>
        )}
      </main>
    </div>
  );
}
