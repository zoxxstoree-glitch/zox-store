"use client";
import React, { useEffect, useState } from 'react';
import { db } from '../../../lib/firebase'; 
import { collection, onSnapshot, doc, updateDoc, query, where, getDocs, orderBy } from 'firebase/firestore';
import { 
  Users, ShieldCheck, UserCircle, Search, 
  Calendar, ShoppingBag, History, X, ShieldAlert, User as UserIcon, Loader2
} from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  
  const [selectedUser, setSelectedUser] = useState(null);
  const [userOrders, setUserOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "users"), (snapshot) => {
      setUsers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const updateUserRole = async (userId, newRole) => {
    try {
      const userRef = doc(db, "users", userId);
      await updateDoc(userRef, { role: newRole });
      
      setSelectedUser(prev => ({ ...prev, role: newRole }));
      
      toast.success(`تم تغيير الرتبة إلى ${newRole === 'merchant' ? 'تاجر' : newRole === 'admin' ? 'مدير' : 'عميل'} بنجاح ✅`);
    } catch (error) {
      toast.error("فشل في تحديث الرتبة");
    }
  };

  const handleUserClick = async (user) => {
    setSelectedUser(user);
    setLoadingOrders(true);
    try {
      const q = query(
        collection(db, "orders"), 
        where("userId", "==", user.id),
        orderBy("createdAt", "desc")
      );
      const querySnapshot = await getDocs(q);
      setUserOrders(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error(error);
      toast.error("فشل في جلب تاريخ الطلبات");
    } finally {
      setLoadingOrders(false);
    }
  };

  const filteredUsers = users.filter(u => 
    u.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return (
    <div className="min-h-screen bg-[#08080a] flex items-center justify-center">
      <Loader2 className="animate-spin text-purple-600" size={40} />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#08080a] text-white p-6 md:p-12 font-sans relative" dir="rtl">
      <div className="max-w-7xl mx-auto space-y-10">
        
        <div className="flex flex-col md:flex-row justify-between gap-6">
          <h1 className="text-4xl font-black italic uppercase tracking-tighter flex items-center gap-4 text-white">
            <Users className="text-purple-600" size={35} /> إدارة الأعضاء
          </h1>
          <div className="relative">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
            <input 
              type="text" 
              placeholder="ابحث بالاسم أو الإيميل..." 
              className="bg-[#101012] border border-white/5 rounded-2xl py-4 pr-12 pl-6 w-full md:w-80 focus:border-purple-600/50 outline-none font-bold"
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredUsers.map((u) => (
            <div key={u.id} onClick={() => handleUserClick(u)} className="bg-[#101012] p-6 rounded-[2.5rem] border border-white/5 hover:border-purple-600/40 transition-all cursor-pointer group shadow-xl relative overflow-hidden">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-2xl bg-purple-600/10 flex items-center justify-center border border-white/5 font-black text-xl text-purple-500 uppercase">
                  {u.photoURL ? <img src={u.photoURL} className="w-full h-full object-cover rounded-2xl" /> : (u.displayName?.[0] || "U")}
                </div>
                <div className="flex-1 overflow-hidden">
                  <h3 className="font-black italic text-lg truncate text-white">{u.displayName || "مستخدم بدون اسم"}</h3>
                  <p className={`text-[10px] font-black uppercase italic ${u.role === 'admin' ? 'text-red-500' : u.role === 'merchant' ? 'text-yellow-500' : 'text-blue-500'}`}>
                    {u.role || 'user'}
                  </p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-black/40 p-3 rounded-2xl border border-white/5 text-center">
                  <p className="text-[8px] text-gray-500 font-black uppercase mb-1 italic">العداد</p>
                  <p className="text-purple-500 font-black italic tracking-tighter">{u.orderCount || 0}</p>
                </div>
                <div className="bg-black/40 p-3 rounded-2xl border border-white/5 text-center">
                  <p className="text-[8px] text-gray-500 font-black uppercase mb-1 italic">الإجمالي</p>
                  <p className="text-blue-500 font-black italic tracking-tighter">{u.totalItems || 0}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedUser && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/95 backdrop-blur-md" onClick={() => setSelectedUser(null)}></div>
          <div className="bg-[#101012] w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[3.5rem] border border-white/10 relative z-10 shadow-2xl animate-in zoom-in duration-300">
            
            <div className="p-8 border-b border-white/5 flex items-center justify-between">
               <h2 className="text-xl font-black italic uppercase text-gray-400">ملف المستخدم الإداري</h2>
               <button onClick={() => setSelectedUser(null)} className="p-3 bg-white/5 rounded-2xl hover:bg-red-500 transition-colors text-white"><X size={20}/></button>
            </div>

            <div className="p-8 space-y-8">
               <div className="bg-white/5 p-6 rounded-[2.5rem] flex flex-col md:flex-row items-center gap-6">
                  <div className="w-20 h-20 bg-purple-600 rounded-3xl flex items-center justify-center font-black text-3xl uppercase shadow-lg text-white">
                    {selectedUser.displayName?.[0]}
                  </div>
                  <div className="text-center md:text-right">
                    <h3 className="text-2xl font-black italic mb-1">{selectedUser.displayName}</h3>
                    <p className="text-sm text-gray-500 font-bold mb-3">{selectedUser.email}</p>
                    <div className={`inline-block px-4 py-1 rounded-full text-[10px] font-black uppercase italic border ${
                      selectedUser.role === 'admin' ? 'bg-red-500/10 text-red-500 border-red-500/20' : 
                      selectedUser.role === 'merchant' ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' : 
                      'bg-blue-500/10 text-blue-500 border-blue-500/20'
                    }`}>
                      الرتبة الحالية: {selectedUser.role || 'user'}
                    </div>
                  </div>
               </div>

               <div className="space-y-4">
                  <p className="text-[10px] font-black uppercase text-gray-500 italic tracking-widest px-2">تغيير رتبة الحساب إلى:</p>
                  <div className="grid grid-cols-3 gap-3">
                     <button 
                        onClick={() => updateUserRole(selectedUser.id, 'user')}
                        className={`py-4 rounded-2xl font-black italic text-xs flex items-center justify-center gap-2 transition-all ${selectedUser.role === 'user' ? 'bg-blue-600 text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}
                     >
                        <UserIcon size={16}/> عميل
                     </button>
                     <button 
                        onClick={() => updateUserRole(selectedUser.id, 'merchant')}
                        className={`py-4 rounded-2xl font-black italic text-xs flex items-center justify-center gap-2 transition-all ${selectedUser.role === 'merchant' ? 'bg-yellow-500 text-black' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}
                     >
                        <ShieldCheck size={16}/> تاجر
                     </button>
                     <button 
                        onClick={() => updateUserRole(selectedUser.id, 'admin')}
                        className={`py-4 rounded-2xl font-black italic text-xs flex items-center justify-center gap-2 transition-all ${selectedUser.role === 'admin' ? 'bg-red-600 text-white' : 'bg-white/5 text-gray-400 hover:bg-red-600/20 hover:text-red-500'}`}
                     >
                        <ShieldAlert size={16}/> مدير
                     </button>
                  </div>
               </div>

               <div className="space-y-4 pt-6 border-t border-white/5">
                 <h4 className="font-black italic uppercase text-xs text-gray-500 tracking-widest flex items-center gap-2">
                    <History size={16}/> سجل النشاط (Orders History)
                 </h4>
                 {loadingOrders ? <div className="py-10 flex justify-center"><Loader2 className="animate-spin text-purple-600" /></div> : 
                   userOrders.length === 0 ? <p className="text-center py-6 text-gray-700 italic font-bold text-xs uppercase">No orders recorded</p> : 
                   userOrders.map((order, i) => (
                    <div key={i} className="flex justify-between items-center p-4 bg-white/5 rounded-2xl border border-white/5 hover:border-purple-600/20 transition-all">
                        <div className="text-[10px] font-bold uppercase italic">
                            <p className="text-white">{order.orderId || 'ORDER'}</p>
                            <p className="text-gray-600">{new Date(order.createdAt?.seconds * 1000).toLocaleDateString('ar-EG')}</p>
                        </div>
                        <p className="font-black text-sm text-purple-500">{order.totalPrice || order.total} EGP</p>
                    </div>
                   ))
                 }
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
