"use client";
import React, { useState, useEffect } from 'react';
import { auth, db } from '../../lib/firebase';
import { 
  signInWithEmailAndPassword, 
  sendPasswordResetEmail, 
  GoogleAuthProvider, 
  signInWithPopup,
  onAuthStateChanged
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { Mail, Lock, Loader2, KeyRound } from 'lucide-react';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setIsMounted(true);
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);
        if (!userSnap.exists()) {
          await setDoc(userRef, {
            uid: user.uid, email: user.email,
            displayName: user.displayName, photoURL: user.photoURL,
            role: 'user', createdAt: serverTimestamp(), orderCount: 0
          });
        }
        router.push('/');
      }
    });
    return () => unsubscribe();
  }, [router]);

  const handleGoogleLogin = async () => {
    setLoading(true);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      await signInWithPopup(auth, provider);
      toast.success("تم تسجيل الدخول بنجاح ");
    } catch (error) {
      console.error(error);
      toast.error("فشل تسجيل الدخول بجوجل");
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast.success("أهلاً بك مجدداً! ");
      router.push('/');
    } catch (error) {
      toast.error("تأكد من صحة البريد أو كلمة المرور");
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      return toast.error("برجاء إدخال البريد الإلكتروني أولاً");
    }
    try {
      await sendPasswordResetEmail(auth, email);
      toast.success("تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك ");
    } catch (error) {
      toast.error("حدث خطأ، تأكد من صحة البريد الإلكتروني");
    }
  };

  if (!isMounted) return null;

  return (
    <div className="min-h-[90vh] bg-[#08080a] flex items-center justify-center p-4 font-sans" dir="rtl">
      <div className="w-full max-w-[400px] bg-[#0c0c0e] p-8 rounded-[2.5rem] border border-white/5 shadow-2xl text-center relative z-10">
        
        <img src="/logo.png" className="w-20 mb-6 mx-auto object-contain" alt="ZOX Logo" />
        
        {loading ? (
          <div className="py-10 flex flex-col items-center gap-4">
             <Loader2 className="animate-spin text-purple-600" size={40} />
             <p className="text-xs font-black italic text-gray-500 uppercase tracking-widest">جاري التحميل...</p>
          </div>
        ) : (
          <div className="space-y-6">
            <form onSubmit={handleLogin} className="space-y-4">
               <div className="relative">
                 <input 
                   required type="email" placeholder="البريد الإلكتروني" 
                   value={email} onChange={(e)=>setEmail(e.target.value)} 
                   className="w-full bg-black/40 border border-white/5 p-4 pr-12 rounded-2xl outline-none focus:border-purple-600 transition text-white text-sm font-bold" 
                 />
                 <Mail className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-600" size={18} />
               </div>

               <div className="relative">
                 <input 
                   required type="password" placeholder="كلمة المرور" 
                   value={password} onChange={(e)=>setPassword(e.target.value)} 
                   className="w-full bg-black/40 border border-white/5 p-4 pr-12 rounded-2xl outline-none focus:border-purple-600 transition text-white text-sm font-bold" 
                 />
                 <Lock className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-600" size={18} />
               </div>

               <div className="text-right px-1">
                 <button 
                   type="button" 
                   onClick={handleForgotPassword}
                   className="text-[10px] font-black text-gray-500 hover:text-purple-500 transition-colors uppercase tracking-widest italic flex items-center gap-1"
                 >
                   <KeyRound size={12} /> نسيت كلمة المرور؟
                 </button>
               </div>

               <button className="w-full py-4 bg-purple-600 rounded-2xl font-black text-white hover:bg-white hover:text-black transition-all shadow-lg active:scale-95">
                 تسجيل الدخول
               </button>
            </form>

            <div className="relative py-2 flex items-center gap-3">
              <div className="h-[1px] bg-white/5 flex-1"></div>
              <span className="text-[9px] font-black text-gray-700 uppercase italic tracking-widest">أو المتابعة عبر</span>
              <div className="h-[1px] bg-white/5 flex-1"></div>
            </div>

            <button 
              onClick={handleGoogleLogin} 
              className="w-full flex items-center justify-center gap-3 bg-white text-black py-4 rounded-2xl font-black hover:bg-purple-600 hover:text-white transition-all shadow-xl group"
            >
              <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-5 h-5 group-hover:rotate-12 transition-transform" alt="Google" />
              GOOGLE ACCOUNT
            </button>

            <div className="pt-4 border-t border-white/5 text-center">
               <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">
                 جديد في ZOX؟ <Link href="/register" className="text-purple-500 hover:underline">أنشئ حساباً الآن</Link>
               </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
