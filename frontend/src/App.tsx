import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation,
  Navigate,
} from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  LogOut,
  User,
  UserCircle,
  House,
  Star,
  ShoppingBag,
} from "lucide-react";
import { useAuthStore } from "./store/useAuthStore";
import { Toaster } from "react-hot-toast";
import Booking from "./pages/Booking";
import Dashboard from "./pages/Dashboard";
import Auth from "./pages/Auth";
import Plans from "./pages/Plans";
import MyBookings from "./pages/MyBookings";
import Profile from "./pages/Profile";
import Home from "./pages/Home";
import Shop from "./pages/Shop";

const Navigation = () => {
  const location = useLocation();
  const { user, logout } = useAuthStore();
  if (!user || !user.role) return null;

  const isAdminOrBarber = ["admin", "barber"].includes(user.role);

  const navItems = [
    { path: "/", label: "Início", icon: House },
    ...(isAdminOrBarber
      ? [{ path: "/admin", label: "Painel", icon: LayoutDashboard }]
      : [
          { path: "/agendar", label: "Agendar", icon: CalendarDays },
          { path: "/meus-agendamentos", label: "Cortes", icon: User },
          { path: "/loja", label: "Loja", icon: ShoppingBag },
          { path: "/planos", label: "Clube VIP", icon: Star },
        ]),
    { path: "/perfil", label: "Perfil", icon: UserCircle },
  ];

  return (
    <>
      <nav className="hidden md:flex bg-[#0f0f0f] p-4 border-b border-[#2a2a2a] shadow-sm justify-between items-center sticky top-0 z-50 px-10">
        <div className="flex gap-8 font-bold text-xs uppercase tracking-widest">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-2 transition-colors ${location.pathname === item.path ? "text-[#c5a059]" : "text-gray-500 hover:text-white"}`}
            >
              <item.icon size={18} /> {item.label}
            </Link>
          ))}
        </div>
        <button
          onClick={logout}
          className="text-gray-500 hover:text-red-400 font-bold text-xs uppercase flex items-center gap-2 transition-colors"
        >
          <LogOut size={16} /> Sair
        </button>
      </nav>

      <nav className="md:hidden fixed bottom-0 w-full bg-[#0f0f0f] border-t border-[#2a2a2a] flex justify-around p-3 z-50 pb-safe shadow-2xl">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex flex-col items-center gap-1 text-[9px] uppercase font-black transition-colors ${location.pathname === item.path ? "text-[#c5a059]" : "text-gray-600"}`}
          >
            <item.icon size={22} /> {item.label}
          </Link>
        ))}
      </nav>
    </>
  );
};

function App() {
  const user = useAuthStore((state: any) => state.user);
  const isAdminOrBarber = ["admin", "barber"].includes(user?.role || "");

  return (
    <BrowserRouter>
      {/* NOTIFICAÇÕES TOAST CONFIGURADAS COM O SEU TEMA DARK/GOLD */}
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: "#120f0c",
            color: "#fff",
            border: "1px solid #2a2218",
          },
          success: { iconTheme: { primary: "#10b981", secondary: "#fff" } },
          error: { iconTheme: { primary: "#ef4444", secondary: "#fff" } },
        }}
      />

      <div className="flex flex-col min-h-screen bg-[#0a0a0a] text-gray-200">
        <Navigation />
        <main
          className={`flex-1 w-full mx-auto ${user ? "max-w-6xl pb-24 md:pb-8 pt-6" : ""}`}
        >
          <Routes>
            <Route path="/" element={<Home />} />
            <Route
              path="/login"
              element={
                !user ? (
                  <Auth />
                ) : (
                  <Navigate to={isAdminOrBarber ? "/admin" : "/agendar"} />
                )
              }
            />
            <Route
              path="/admin"
              element={
                isAdminOrBarber ? <Dashboard /> : <Navigate to="/login" />
              }
            />
            <Route
              path="/agendar"
              element={
                user && !isAdminOrBarber ? (
                  <Booking />
                ) : (
                  <Navigate to={isAdminOrBarber ? "/admin" : "/login"} />
                )
              }
            />
            <Route
              path="/meus-agendamentos"
              element={
                user && !isAdminOrBarber ? (
                  <MyBookings />
                ) : (
                  <Navigate to={isAdminOrBarber ? "/admin" : "/login"} />
                )
              }
            />
            <Route
              path="/loja"
              element={
                user && !isAdminOrBarber ? (
                  <Shop />
                ) : (
                  <Navigate to={isAdminOrBarber ? "/admin" : "/login"} />
                )
              }
            />
            <Route
              path="/planos"
              element={
                user && !isAdminOrBarber ? (
                  <Plans />
                ) : (
                  <Navigate to={isAdminOrBarber ? "/admin" : "/login"} />
                )
              }
            />
            <Route
              path="/perfil"
              element={user ? <Profile /> : <Navigate to="/login" />}
            />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
