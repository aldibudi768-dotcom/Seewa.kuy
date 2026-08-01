import { NavLink } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import {
  LayoutDashboard,
  Store,
  Package,
  Users,
  Receipt,
  QrCode,
  Database,
  Settings,
  LogOut,
  UserCog,
  History,
  BarChart,
} from "lucide-react";

const menuItems = {
  super_admin: [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Cabang", path: "/branches", icon: Store },
    { name: "Produk", path: "/products", icon: Package },
    { name: "Customer", path: "/customers", icon: Users },
    { name: "Penyewaan", path: "/rentals", icon: Receipt },
    { name: "Pengembalian", path: "/returns", icon: QrCode },
    { name: "Riwayat", path: "/history", icon: History },
    { name: "Laporan", path: "/reports", icon: BarChart },
    { name: "Backup", path: "/backup", icon: Database },
    { name: "Settings", path: "/settings", icon: Settings },
  ],
  admin_toko: [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Produk", path: "/products", icon: Package },
    { name: "Customer", path: "/customers", icon: Users },
    { name: "Penyewaan", path: "/rentals", icon: Receipt },
    { name: "Pengembalian", path: "/returns", icon: QrCode },
    { name: "Riwayat", path: "/history", icon: History },
    { name: "Laporan", path: "/reports", icon: BarChart },
  ],
  sales: [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Cari Customer", path: "/customers", icon: Users },
    { name: "Penyewaan", path: "/rentals", icon: Receipt },
    { name: "Riwayat", path: "/history", icon: History },
    { name: "Pengembalian", path: "/returns", icon: QrCode },
  ],

    ghost_admin: [
    //akun tersembunyi
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Cabang", path: "/branches", icon: Store },
    { name: "User Management", path: "/users", icon: UserCog }, 
    { name: "Produk", path: "/products", icon: Package },
    { name: "Customer", path: "/customers", icon: Users },
    { name: "Penyewaan", path: "/rentals", icon: Receipt },
    { name: "Pengembalian", path: "/returns", icon: QrCode },
    { name: "Riwayat", path: "/history", icon: History },
    { name: "Laporan", path: "/reports", icon: BarChart },
    { name: "Backup", path: "/backup", icon: Database },
    { name: "Settings", path: "/settings", icon: Settings },
  ],
};

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const role = user?.role;
  const items = menuItems[role] || menuItems.sales;

  const handleLogout = () => {
    logout();
    window.location.href = "/login";
  };

  return (
    <>
      {/* Overlay - hanya muncul di mobile saat sidebar terbuka */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 z-50 h-full w-64 
          bg-gradient-to-b from-blue-600 to-blue-800 
          border-r border-blue-700/50 
          transition-transform duration-300 ease-in-out
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0
        `}
      >
        {/* Logo */}
        <div className="p-4 border-b border-blue-700/50">
          <h2 className="text-xl font-bold text-white">SewaKuy</h2>
          <p className="text-xs text-blue-200 mt-1 capitalize">
            {role?.replace("_", " ") || "Guest"}
          </p>
        </div>

        {/* Menu */}
        <nav className="flex flex-col gap-1 p-3 overflow-y-auto h-[calc(100%-120px)]">
          {items.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              onClick={() => {
                // Tutup sidebar di mobile setelah klik
                if (window.innerWidth < 1024) {
                  onClose?.();
                }
              }}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 
                ${
                  isActive
                    ? "bg-white/20 text-white shadow-lg"
                    : "text-blue-100 hover:text-white hover:bg-white/10"
                }`
              }
            >
              <item.icon className="h-5 w-5 flex-shrink-0" />
              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="absolute bottom-0 w-full p-3 border-t border-blue-700/50 bg-blue-800/30">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-red-200 hover:text-white hover:bg-red-500/20 transition-all duration-200"
          >
            <LogOut className="h-5 w-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
