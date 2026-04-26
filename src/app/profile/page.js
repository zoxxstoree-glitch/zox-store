"use client";
import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../lib/firebase';
import { doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { User, Mail, Shield, Package, Gift, Crown, CheckCircle2, ChevronRight, Loader2, History } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function ProfilePage() {
  const { user, role } = useAuth();
  const [orderCount, setOrderCount] = useState(0);   
  const [totalItems, setTotalItems] = useState(0);  
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.uid) return;
    const userRef = doc(db, "users", user.uid);
    const unsubscribe = onSnapshot(userRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setOrderCount(data.orderCount || 0);
        setTotalItems(data.totalItems || 0);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, [user]);

  const handleClaimGift = async () => {
  const userName = user?.displayName || "عميل غير معروف";
  const currentProgress = orderCount;   
  const totalAccumulated = totalItems;  

  const message = encodeURIComponent(
    `👋 أهلاً ZOX STORE!\n\n` +
    `👤 اسم الحساب: ${userName}\n` +
    `🎁 أريد استلام هديتي المجانية بعد إكمال: (${currentProgress} قطعة)\n` +
    `📈 إجمالي مشترياتي : (${totalAccumulated} التحدي)\n\n` 
  );

  try {
    const userRef = doc(db, "users", user.uid);
    await updateDoc(userRef, {
      orderCount: 0 
    });

    sessionStorage.removeItem('gift_notified');

    window.open(`https://wa.me/201096523953?text=${message}`, '_blank');
    
    toast.success("تم إرسال الطلب وتصفير العداد بنجاح! ");
  } catch (error) {
    console.error(error);
    toast.error("حدث خطأ أثناء معالجة الهدية");
  }
};

  useEffect(() => {
    if (orderCount >= 10 && !sessionStorage.getItem('gift_notified')) {
      toast.custom((t) => (
        <div className={`${t.visible ? 'animate-in fade-in slide-in-from-top-4' : 'animate-out fade-out slide-out-to-top-4'} max-w-md w-full bg-[#101012] shadow-[0_0_50px_rgba(139,92,246,0.4)] rounded-[2.5rem] flex border border-purple-600/50 p-6 duration-500`} dir="rtl">
          <div className="flex-1">
            <div className="flex items-start gap-4">
              <div className="text-4xl animate-bounce"></div>
              <div>
                <p className="text-sm font-black text-white italic uppercase">  ! ZOX GIFT </p>
                <p className="mt-1 text-[11px] font-bold text-gray-400 leading-relaxed uppercase italic">هديتك المجانية جاهزة. اضغط على زر الاستلام   !</p>
              </div>
            </div>
          </div>
          <button onClick={() => toast.dismiss(t.id)} className="mr-4 text-[10px] font-black text-purple-500 uppercase italic">إغلاق</button>
        </div>
      ), { duration: 6000, position: 'top-center' });
      sessionStorage.setItem('gift_notified', 'true');
    }
  }, [orderCount]);

  if (loading) return <div className="min-h-screen bg-black flex items-center justify-center"><Loader2 className="animate-spin text-purple-600" size={40} /></div>;

  return (
    <div className="min-h-screen bg-[#08080a] text-white p-6 md:p-12 font-sans" dir="rtl">
      <div className="max-w-4xl mx-auto space-y-12">
        
        <div className="relative overflow-hidden bg-[#101012] p-8 md:p-12 rounded-[4rem] border border-white/5 flex flex-col md:flex-row items-center gap-10 shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-purple-600/10 blur-[100px] rounded-full"></div>
          <div className="relative">
            <div className="w-32 h-32 md:w-40 md:h-40 rounded-[3rem] bg-gradient-to-br from-purple-600 to-blue-600 p-1 rotate-3 hover:rotate-0 transition-transform duration-500 shadow-2xl">
              <div className="w-full h-full rounded-[2.8rem] bg-[#101012] overflow-hidden flex items-center justify-center">
                {user?.photoURL ? <img src={user.photoURL} className="w-full h-full object-cover" /> : <User size={60} className="text-gray-700" />}
              </div>
            </div>
            {role === 'merchant' && <div className="absolute -bottom-2 -left-2 bg-yellow-500 text-black p-2 rounded-xl"><Crown size={20} /></div>}
          </div>

          <div className="text-center md:text-right flex-1 space-y-4">
            <h1 className="text-4xl md:text-5xl font-black italic uppercase tracking-tighter leading-none">{user?.displayName || "ZOX USER"}</h1>
            <div className="flex flex-wrap justify-center md:justify-start gap-4 text-[10px] font-black uppercase italic tracking-widest text-gray-500">
              <span className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full border border-white/5"><Mail size={14} className="text-purple-500" /> {user?.email}</span>
              <span className="flex items-center gap-2 bg-purple-600/10 text-purple-500 px-4 py-2 rounded-full border border-purple-600/10"><Shield size={14} /> {role === 'merchant' ? 'تاجر جملة' : 'عميل VIP'}</span>
            </div>
          </div>
        </div>

        <div className="bg-[#101012] p-10 rounded-[4rem] border border-white/5 space-y-10 shadow-xl relative overflow-hidden">
          <div className="flex justify-between items-center">
            <div className="space-y-1">
              <h2 className="text-2xl font-black italic uppercase tracking-tighter flex items-center gap-3"><Gift className="text-purple-500" /> مسار الهدايا</h2>
              <p className="text-[10px] text-gray-500 font-bold uppercase italic tracking-widest leading-none">اجمع 10 قطع للحصول على الهدية التالية</p>
            </div>
            <div className="text-right"><span className="text-4xl font-black italic text-white">{orderCount}</span><span className="text-gray-600 font-black italic uppercase text-xs">/ 10</span></div>
          </div>

          <div className="grid grid-cols-5 md:grid-cols-10 gap-3 md:gap-4">
            {[...Array(10)].map((_, i) => (
              <div key={i} className={`aspect-square rounded-2xl md:rounded-3xl border flex items-center justify-center transition-all duration-700 ${i < orderCount ? 'bg-purple-600 border-purple-400 shadow-[0_0_20px_rgba(139,92,246,0.4)] rotate-6 scale-105' : 'bg-white/5 border-white/5 opacity-40'}`}>
                {i < orderCount ? <CheckCircle2 size={24} className="text-white" /> : <Gift size={20} className="text-gray-800" />}
              </div>
            ))}
          </div>

          {orderCount >= 10 && (
            <button onClick={handleClaimGift} className="w-full bg-purple-600 py-7 rounded-[2.5rem] flex items-center justify-between group transition-all duration-500 shadow-[0_20px_50px_rgba(139,92,246,0.3)] animate-pulse hover:animate-none px-10">
               <div className="flex items-center gap-4 text-white font-black italic uppercase text-lg"><Gift size={28} /> استلم هديتك وصفر العداد</div>
               <ChevronRight className="text-white" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           <div className="bg-[#101012] p-8 rounded-[3rem] border border-white/5 flex items-center gap-6 group hover:border-purple-600/20 transition-all">
              <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center text-gray-400 group-hover:text-purple-500 group-hover:bg-purple-600/10 transition-all"><History size={28} /></div>
              <div>
                <p className="text-[10px] text-gray-500 font-black uppercase italic tracking-widest leading-none mb-1">الإجمالي  </p>
                <p className="text-2xl font-black italic uppercase tracking-tighter text-purple-500">{totalItems} </p>
              </div>
           </div>
           <div className="bg-[#101012] p-8 rounded-[3rem] border border-white/5 flex items-center gap-6 group hover:border-yellow-600/20 transition-all">
              <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center text-gray-400 group-hover:text-yellow-500 group-hover:bg-yellow-600/10 transition-all"><Crown size={28} /></div>
              <div>
                <p className="text-[10px] text-gray-500 font-black uppercase italic tracking-widest leading-none mb-1">رتبة الحساب</p>
                <p className="text-2xl font-black italic uppercase tracking-tighter">{role === 'merchant' ? 'ZOX TAJER' : 'ZOX VIP'}</p>
              </div>
           </div>
        </div>

      </div>
    </div>
  );
}
