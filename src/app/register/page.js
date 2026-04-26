"use client";
import React, { useState } from 'react';
import { auth, db } from '../../lib/firebase';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { User, Mail, Lock, Loader2, ShieldCheck } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await updateProfile(user, { displayName: name });

      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        displayName: name,
        email: email,
        role: 'user',
        createdAt: new Date()
      });

      toast.success("تم إنشاء الحساب بنجاح! ");
      router.push('/');
    } catch (error) {
      if (error.code === 'auth/email-already-in-use') {
        toast.error("هذا الإيميل مسجل بالفعل!");
      } else {
        toast.error("حدث خطأ أثناء التسجيل");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[90vh] bg-[#08080a] text-white flex items-center justify-center p-4 font-sans" dir="rtl">
      
      <div className="w-full max-w-[400px] bg-[#0c0c0e] p-8 rounded-[2.5rem] border border-white/5 shadow-2xl space-y-6 relative overflow-hidden">
        
        <div className="flex flex-col items-center">
            <img 
                src="/logo.png" 
                alt="ZOX Logo"
                className="w-20 md:w-24 mb-4 object-contain" 
            />
            <p className="text-[10px] text-gray-600 font-bold uppercase tracking-widest mt-1">أنشئ حسابك المجاني الآن</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          
          <div className="space-y-1">
            <div className="relative group">
              <input 
                required type="text" onChange={(e)=>setName(e.target.value)}
                className="w-full bg-black/40 border border-white/5 p-3.5 pr-12 rounded-2xl outline-none focus:border-purple-600/50 transition-all text-sm text-right font-bold" 
                placeholder="الاسم الكامل" 
              />
              <User className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-700" size={18} />
            </div>
          </div>

          <div className="space-y-1">
            <div className="relative group">
              <input 
                required type="email" onChange={(e)=>setEmail(e.target.value)}
                className="w-full bg-black/40 border border-white/5 p-3.5 pr-12 rounded-2xl outline-none focus:border-purple-600/50 transition-all text-sm text-right font-bold" 
                placeholder="البريد الإلكتروني" 
              />
              <Mail className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-700" size={18} />
            </div>
          </div>

          <div className="space-y-1">
            <div className="relative group">
              <input 
                required type="password" onChange={(e)=>setPassword(e.target.value)}
                className="w-full bg-black/40 border border-white/5 p-3.5 pr-12 rounded-2xl outline-none focus:border-purple-600/50 transition-all text-sm text-right font-bold" 
                placeholder="كلمة المرور" 
              />
              <Lock className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-700" size={18} />
            </div>
          </div>

          <button 
            disabled={loading} 
            className="w-full py-4 bg-purple-600 text-white rounded-2xl font-black text-sm hover:bg-white hover:text-black transition-all duration-300 shadow-lg active:scale-95 disabled:opacity-50"
          >
            {loading ? <Loader2 className="animate-spin mx-auto" size={20} /> : "إنشاء الحساب"}
          </button>
        </form>

        <div className="relative py-2 flex items-center gap-3">
           <div className="flex-1 h-[1px] bg-white/5"></div>
           <span className="text-[9px] font-black text-gray-800 uppercase italic tracking-widest">ZOX STORE</span>
           <div className="flex-1 h-[1px] bg-white/5"></div>
        </div>

        <p className="text-center text-[10px] text-gray-700 font-bold uppercase tracking-widest pt-2">
          لديك حساب بالفعل؟ <Link href="/login" className="text-purple-500 hover:underline">سجل دخولك</Link>
        </p>
      </div>

      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-purple-600/10 blur-[100px] -z-10 rounded-full"></div>
    </div>
  );
}
