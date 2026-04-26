"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { db } from '../../lib/firebase'; 
import { collection, onSnapshot, query, doc } from 'firebase/firestore';
import { useAuth } from '../../context/AuthContext';
import { 
  LayoutGrid, PlusCircle, Users, ClipboardList, 
  TrendingUp, CheckCircle, Clock, XCircle, 
  Settings, Loader2, Eye, ShieldCheck, ArrowLeft 
} from 'lucide-react';

export default function AdminDashboard() {
  const { role, user, loading: authLoading } = useAuth();
  const router = useRouter();
  
  const [stats, setStats] = useState({ pending: 0, completed: 0, cancelled: 0 });
  const [totalVisitors, setTotalVisitors] = useState(0);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!authLoading && role !== 'admin') {
      router.push('/');
      return;
    }

    if (authLoading || role !== 'admin') return;

    const qOrders = query(collection(db, "orders"));
    const unsubOrders = onSnapshot(qOrders, 
      (snap) => {
        const orders = snap.docs.map(doc => doc.data());
        setStats({
          pending: orders.filter(o => o.status === 'pending').length,
          completed: orders.filter(o => o.status === 'completed' || o.status === 'done').length,
          cancelled: orders.filter(o => o.status === 'rejected' || o.status === 'cancelled').length,
        });
        setLoadingData(false);
      },
      (error) => {
        console.error("Order Stats Error:", error.code);
        setLoadingData(false);
      }
    );

    const unsubVisitors = onSnapshot(doc(db, "analytics", "visitors"), 
      (docSnap) => {
        if (docSnap.exists()) {
          setTotalVisitors(docSnap.data().count || 0);
        }
      },
      (error) => {
        console.warn("Analytics Permission Note: جاري التحقق من صلاحيات الزوار...");
      }
    );

    return () => {
      unsubOrders();
      unsubVisitors();
    };
  }, [role, authLoading, router]);

  if (authLoading || (role === 'admin' && loadingData)) {
    return (
      <div className="min-h-screen bg-[#08080a] flex flex-col items-center justify-center gap-4 text-right">
        <Loader2 className="animate-spin text-purple-600" size={40} />
        <p className="text-gray-500 font-black italic animate-pulse uppercase tracking-widest">ZOX Admin Security Check...</p>
      </div>
    );
  }
  
  if (role !== 'admin') return null;

  const adminTools = [
    { title: "إدارة المنتجات", desc: "تعديل، حذف، أو عمل خصومات", icon: <LayoutGrid size={32} />, path: "/admin/products", color: "bg-blue-600" },
    { title: "إضافة منتج جديد", desc: "رفع صور وباقات جديدة للمتجر", icon: <PlusCircle size={32} />, path: "/admin/add-product", color: "bg-purple-600" },
    { title: "الطلبات الواردة", desc: "متابعة الأوردرات وتغيير حالتها", icon: <ClipboardList size={32} />, path: "/admin/orders", color: "bg-orange-500" },
    { title: "إدارة المستخدمين", desc: "تغيير رتب الأعضاء (عميل / تاجر)", icon: <Users size={32} />, path: "/admin/users", color: "bg-green-600" },
    { title: "إدارة الإثباتات", desc: "رفع صور المشاهير وسكرينات الثقة", icon: <ShieldCheck size={32} />, path: "/admin/proofs", color: "bg-indigo-600" }
  ];

  return (
    <div className="min-h-screen bg-[#08080a] text-white p-6 md:p-12 font-sans pb-20" dir="rtl">
      <div className="max-w-6xl mx-auto">
        
        <div className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-4xl font-black mb-2 tracking-tighter italic uppercase">Admin <span className="text-purple-500">Dashboard</span></h1>
            <p className="text-gray-500 font-bold italic">مرحباً بك يا {user?.displayName || "Admin"}، إليك تقرير متجرك اللحظي.</p>
          </div>
          <div className="bg-[#101012] border border-white/5 px-6 py-3 rounded-2xl flex items-center gap-3 shadow-xl">
             <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(34,197,94,0.5)]"></div>
             <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest italic">Live Connect</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
          {adminTools.map((tool, i) => (
            <div 
              key={i} 
              onClick={() => router.push(tool.path)} 
              className="bg-[#101012] border border-white/5 p-8 rounded-[2.5rem] flex items-center gap-6 cursor-pointer hover:border-purple-500/40 hover:bg-[#16161a] transition-all group relative overflow-hidden shadow-lg active:scale-95"
            >
              <div className={`w-16 h-16 ${tool.color} rounded-2xl flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform`}>
                {tool.icon}
              </div>
              <div className="flex-1 text-right">
                <h2 className="text-xl font-black mb-1 group-hover:text-purple-400 transition-colors italic tracking-tighter uppercase">{tool.title}</h2>
                <p className="text-xs text-gray-500 font-medium italic">{tool.desc}</p>
              </div>
              <div className="text-gray-800 group-hover:text-purple-500 transition-colors">
                <ArrowLeft size={24} />
              </div>
            </div>
          ))}
        </div>

        <div className="bg-[#101012] border border-white/5 rounded-[3rem] p-8 md:p-10 shadow-2xl overflow-hidden relative">
            <div className="absolute top-0 left-0 w-full h-full bg-purple-500/5 blur-3xl -z-10"></div>
            <div className="flex justify-between items-center mb-10">
                <h3 className="text-2xl font-black italic uppercase flex items-center gap-3 tracking-tighter">
                    <TrendingUp className="text-purple-500" size={28} /> ملخص النشاط
                </h3>

            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-[#08080a] border border-white/5 p-6 rounded-[2.5rem] flex items-center gap-4 border-b-4 border-b-purple-500 group hover:bg-purple-500/5 transition-colors">
                    <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center text-purple-500 group-hover:scale-110 transition-transform"><Eye size={24}/></div>
                    <div className="text-right">
                        <p className="text-[10px] text-gray-500 font-black uppercase italic tracking-widest">إجمالي الزيارات</p>
                        <p className="text-3xl font-black italic">{totalVisitors}</p>
                    </div>
                </div>

                <div className="bg-[#08080a] border border-white/5 p-6 rounded-[2.5rem] flex items-center gap-4 border-b-4 border-b-green-500 group hover:bg-green-500/5 transition-colors">
                    <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center text-green-500 group-hover:scale-110 transition-transform"><CheckCircle size={24}/></div>
                    <div className="text-right">
                        <p className="text-[10px] text-gray-500 font-black uppercase italic tracking-widest">تم التسليم</p>
                        <p className="text-3xl font-black italic text-green-500">{stats.completed}</p>
                    </div>
                </div>

                <div className="bg-[#08080a] border border-white/5 p-6 rounded-[2.5rem] flex items-center gap-4 border-b-4 border-b-yellow-500 group hover:bg-yellow-500/5 transition-colors">
                    <div className="w-12 h-12 bg-yellow-500/20 rounded-xl flex items-center justify-center text-yellow-500 group-hover:scale-110 transition-transform"><Clock size={24}/></div>
                    <div className="text-right">
                        <p className="text-[10px] text-gray-500 font-black uppercase italic tracking-widest">قيد الانتظار</p>
                        <p className="text-3xl font-black italic text-yellow-500">{stats.pending}</p>
                    </div>
                </div>

                <div className="bg-[#08080a] border border-white/5 p-6 rounded-[2.5rem] flex items-center gap-4 border-b-4 border-b-red-500 group hover:bg-red-500/5 transition-colors">
                    <div className="w-12 h-12 bg-red-500/20 rounded-xl flex items-center justify-center text-red-500 group-hover:scale-110 transition-transform"><XCircle size={24}/></div>
                    <div className="text-right">
                        <p className="text-[10px] text-gray-500 font-black uppercase italic tracking-widest">ملغية</p>
                        <p className="text-3xl font-black italic text-red-500">{stats.cancelled}</p>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}
