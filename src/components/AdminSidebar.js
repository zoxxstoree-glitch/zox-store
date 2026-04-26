"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Users, 
  PlusCircle, 
  ClipboardList, 
  Settings,
  LogOut,
  ChevronLeft
} from 'lucide-react';

export default function AdminSidebar() {
  const pathname = usePathname();

  const menuItems = [
    { title: "الرئيسية", icon: <LayoutDashboard size={20} />, path: "/admin" },
    { title: "الطلبات الواردة", icon: <ClipboardList size={20} />, path: "/admin/orders" },
    { title: "إدارة المنتجات", icon: <ShoppingBag size={20} />, path: "/admin/products" },
    { title: "إضافة منتج", icon: <PlusCircle size={20} />, path: "/admin/add-product" },
    { title: "المستخدمين", icon: <Users size={20} />, path: "/admin/users" },
  ];

  return (
    <div className="w-64 min-h-screen bg-[#101012] border-l border-white/5 p-6 flex flex-col hidden md:flex">
      {/* Logo */}
      <div className="mb-10 px-2">
        <h2 className="text-2xl font-black text-white">ZOX <span className="text-purple-500 text-sm italic">Admin</span></h2>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 space-y-2">
        {menuItems.map((item, index) => {
          const isActive = pathname === item.path;
          return (
            <Link 
              key={index} 
              href={item.path}
              className={`flex items-center justify-between p-4 rounded-2xl transition-all group ${
                isActive 
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/20' 
                : 'text-gray-500 hover:bg-white/5 hover:text-gray-200'
              }`}
            >
              <div className="flex items-center gap-3 font-bold text-sm">
                {item.icon}
                {item.title}
              </div>
              {isActive && <ChevronLeft size={16} />}
            </Link>
          );
        })}
      </nav>

      {/* Footer Info */}
      <div className="mt-auto pt-6 border-t border-white/5">
        <div className="bg-black/20 p-4 rounded-2xl border border-white/5 flex items-center gap-3">
          <div className="w-8 h-8 bg-purple-600/20 rounded-lg flex items-center justify-center text-purple-500 font-black text-xs">M</div>
          <div className="flex-1 overflow-hidden">
             <p className="text-[10px] text-gray-400 font-bold truncate">أدمن المتجر</p>
             <p className="text-[9px] text-gray-500 truncate italic">v2.0 Beta</p>
          </div>
        </div>
      </div>
    </div>
  );
}