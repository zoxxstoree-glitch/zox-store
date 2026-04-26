"use client";
import React, { useEffect, useState } from 'react';
import { db } from '../../../lib/firebase';
import { 
  collection, 
  query, 
  onSnapshot, 
  doc, 
  updateDoc, 
  getDoc,
  setDoc,
  orderBy,
  increment,
  serverTimestamp 
} from 'firebase/firestore';
import { 
  CheckCircle, XCircle, Clock, 
  Package, User, CreditCard, Phone, MessageCircle 
} from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, "orders"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const ordersData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      const sortedOrders = ordersData.sort((a, b) => {
        if (a.status === 'pending' && b.status !== 'pending') return -1;
        if (a.status !== 'pending' && b.status === 'pending') return 1;
        return 0;     
      });

      setOrders(sortedOrders);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const openWhatsApp = (phoneNumber, orderId) => {
    const cleanNumber = phoneNumber.replace(/\D/g, '');
    const message = encodeURIComponent(`أهلاً بك عميل ZOX STORE ، بخصوص طلبك رقم (${orderId})...`);
    window.open(`https://wa.me/${cleanNumber}?text=${message}`, '_blank');
  };

  const updateOrderStatus = async (order, newStatus) => {
    try {
      const orderRef = doc(db, "orders", order.id);
      await updateDoc(orderRef, { status: newStatus });

      if (newStatus === 'completed' && order.userId && order.userId !== "guest") {
        const userRef = doc(db, "users", order.userId);
        const userSnap = await getDoc(userRef);
        const itemsCount = order.items ? order.items.reduce((acc, item) => acc + (item.quantity || 1), 0) : 1;

        if (userSnap.exists()) {
          await updateDoc(userRef, {
            orderCount: increment(itemsCount),
            totalItems: increment(itemsCount)
          });
        } else {
          await setDoc(userRef, {
            orderCount: itemsCount,
            totalItems: itemsCount,
            userName: order.userName || "عميل ZOX",
            userEmail: order.userEmail || "",
            role: "user",
            createdAt: serverTimestamp()
          }, { merge: true });
        }
      }
      toast.success(`تم تحديث حالة الطلب بنجاح ✅`);
    } catch (error) {
      console.error("Update Error:", error);
      toast.error("حدث خطأ في تحديث البيانات");
    }
  };

  if (loading) return <div className="min-h-screen bg-black flex items-center justify-center text-white font-black italic text-xl animate-pulse">ZOX ADMIN LOADING...</div>;

  return (
    <div className="min-h-screen bg-[#08080a] text-white p-6 md:p-12 font-sans" dir="rtl">
      <div className="max-w-6xl mx-auto space-y-10">
        
        <div className="flex items-center justify-between border-b border-white/5 pb-8">
          <div>
            <h1 className="text-4xl font-black italic uppercase tracking-tighter">إدارة الطلبات</h1>
            <p className="text-gray-500 font-bold text-xs mt-2 uppercase italic tracking-widest text-right">الأولوية للطلبات الجديدة والمطلوب تنفيذها</p>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-20 bg-[#101012] rounded-[3rem] border border-white/5 shadow-2xl">
            <p className="text-gray-500 font-black italic uppercase tracking-widest">No Orders Found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {orders.map((order) => (
              <div key={order.id} className={`bg-[#101012] p-8 rounded-[2.5rem] border transition-all duration-500 ${order.status === 'pending' ? 'border-purple-600/50 shadow-[0_0_30px_rgba(147,51,234,0.1)]' : 'border-white/5 opacity-60 grayscale-[0.5]'}`}>
                
                <div className="flex flex-wrap items-center justify-between gap-6 mb-8 pb-6 border-b border-white/5">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-inner ${order.status === 'pending' ? 'bg-purple-600/20 text-purple-500' : 'bg-white/5 text-gray-500'}`}>
                      <Package size={24} />
                    </div>
                    <div>
                      <h3 className="font-black italic text-lg uppercase tracking-tighter text-white">#{order.orderId || order.id?.slice(0,6)}</h3>
                      <p className="text-[10px] text-gray-500 font-black italic uppercase tracking-widest">
                        {order.createdAt ? new Date(order.createdAt.seconds * 1000).toLocaleString('ar-EG') : 'Processing...'}
                      </p>
                    </div>
                  </div>
                  
                  <span className={`px-5 py-2 rounded-full text-[10px] font-black uppercase italic border shadow-sm ${
                    order.status === 'pending' ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20 animate-pulse' : 
                    order.status === 'completed' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 
                    'bg-red-500/10 text-red-500 border-red-500/20'
                  }`}>
                    {order.status === 'pending' ? 'Pending (New)' : order.status === 'completed' ? 'Completed' : 'Rejected'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
                   <div className="space-y-3">
                      <div className="flex items-center gap-2 text-gray-600 text-[10px] font-black uppercase italic tracking-widest"><User size={14}/> العميل</div>
                      <div className="bg-white/5 p-4 rounded-3xl border border-white/5 space-y-3">
                         <div>
                            <p className="font-black italic text-sm">{order.userName || "عميل زائر"}</p>
                            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-tighter">{order.userEmail || "No Email Provided"}</p>
                         </div>
                         
                         {order.guestPhone && (
                           <button 
                             onClick={() => openWhatsApp(order.guestPhone, order.orderId || order.id?.slice(0,6))}
                             className="w-full bg-green-500/10 hover:bg-green-500 text-green-500 hover:text-white p-3 rounded-2xl flex items-center justify-center gap-3 transition-all duration-300 group shadow-lg"
                           >
                              <MessageCircle size={18} className="group-hover:rotate-12 transition-transform" />
                              <span className="text-[11px] font-black italic ltr">{order.guestPhone}</span>
                           </button>
                         )}
                      </div>
                   </div>

                   <div className="space-y-3">
                      <div className="flex items-center gap-2 text-gray-600 text-[10px] font-black uppercase italic tracking-widest"><CreditCard size={14}/> تفاصيل الدفع</div>
                      <div className="bg-purple-600/5 p-4 rounded-3xl border border-purple-600/10">
                        <p className="text-3xl font-black italic text-purple-500 tracking-tighter">
                          {order.totalPrice || order.total} 
                          <span className="text-[10px] mr-1 text-white/50">EGP</span>
                        </p>
                        <p className="text-[9px] text-gray-500 font-bold uppercase mt-1 italic tracking-widest text-right">يرجى مراجعة التحويل</p>
                      </div>
                   </div>

                   <div className="space-y-3">
                      <div className="flex items-center gap-2 text-gray-600 text-[10px] font-black uppercase italic tracking-widest"><Package size={14}/> المنتجات</div>
                      <div className="space-y-2">
                        {order.items ? (
                          order.items.map((item, i) => (
                            <div key={i} className="text-[11px] font-black italic bg-white/5 p-3 rounded-2xl border border-white/5 flex justify-between group hover:border-purple-500/30 transition-colors text-right">
                              <span className="text-white opacity-80">{item.name} <span className="text-purple-500 text-[9px]">({item.planName})</span></span>
                              <span className="text-purple-500 bg-purple-500/10 px-2 py-0.5 rounded-lg">x{item.quantity || 1}</span>
                            </div>
                          ))
                        ) : (
                          <div className="text-[11px] font-black italic bg-white/5 p-3 rounded-2xl border border-white/5 text-purple-400 text-right">
                            {order.productName} ({order.planName})
                          </div>
                        )}
                      </div>
                   </div>
                </div>

                {order.status === 'pending' && (
                  <div className="flex flex-col sm:flex-row items-center gap-4 pt-6 border-t border-white/5">
                    <button 
                      onClick={() => updateOrderStatus(order, 'completed')}
                      className="w-full sm:flex-1 bg-white text-black hover:bg-green-600 hover:text-white py-4 rounded-2xl font-black italic flex items-center justify-center gap-3 transition-all duration-300 active:scale-95 shadow-[0_10px_30px_rgba(255,255,255,0.1)] group uppercase"
                    >
                      <CheckCircle size={20} className="group-hover:scale-110 transition-transform" /> قبول الطلب
                    </button>
                    <button 
                      onClick={() => updateOrderStatus(order, 'rejected')}
                      className="w-full sm:w-auto px-10 bg-red-600/10 text-red-600 hover:bg-red-600 hover:text-white py-4 rounded-2xl font-black italic transition-all duration-300 border border-red-600/20"
                    >
                      <XCircle size={20} /> رفض
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
