import { BrowserRouter, Routes, Route, NavLink, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { LayoutDashboard, Package, Users, ShoppingCart, Menu, X, ChevronRight } from "lucide-react";
import { useState } from "react";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Customers from "./pages/Customers";
import Orders from "./pages/Orders";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/products", label: "Products", icon: Package },
  { to: "/customers", label: "Customers", icon: Users },
  { to: "/orders", label: "Orders", icon: ShoppingCart },
];

export default function App() {
  const [open, setOpen] = useState(false);
  return (
    <BrowserRouter>
      <Toaster position="top-right" toastOptions={{ duration: 3500 }} />
      <div className="app-shell">
        <aside className={`sidebar ${open ? "open" : ""}`}>
          <div className="sidebar-logo">
            <span className="logo-mark">IMS</span>
            <span className="logo-text">Inventory<br /><em>Manager</em></span>
            <button className="close-btn" onClick={() => setOpen(false)}><X size={18} /></button>
          </div>
          <nav className="sidebar-nav">
            {NAV.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`} onClick={() => setOpen(false)}>
                <Icon size={18} /><span>{label}</span><ChevronRight size={14} className="nav-arrow" />
              </NavLink>
            ))}
          </nav>
          <div className="sidebar-footer">v1.0.0 · Full Stack</div>
        </aside>
        {open && <div className="overlay" onClick={() => setOpen(false)} />}
        <div className="main-area">
          <header className="topbar">
            <button className="hamburger" onClick={() => setOpen(true)}><Menu size={22} /></button>
            <div className="topbar-title">Inventory & Order Management</div>
          </header>
          <main className="page-content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/products/*" element={<Products />} />
              <Route path="/customers/*" element={<Customers />} />
              <Route path="/orders/*" element={<Orders />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}
