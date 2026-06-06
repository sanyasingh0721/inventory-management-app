import { useEffect, useState } from "react";
import { Package, Users, ShoppingCart, DollarSign, AlertTriangle } from "lucide-react";
import { getStats } from "../api/client";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStats()
      .then((r) => setStats(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="spinner"><div className="spin" /></div>;

  const cards = [
    { label: "Total Products", value: stats.total_products, icon: Package, color: "#4f7cff", bg: "rgba(79,124,255,.15)" },
    { label: "Total Customers", value: stats.total_customers, icon: Users, color: "#22c55e", bg: "rgba(34,197,94,.15)" },
    { label: "Total Orders", value: stats.total_orders, icon: ShoppingCart, color: "#f59e0b", bg: "rgba(245,158,11,.15)" },
    { label: "Total Revenue", value: `₹${stats.total_revenue.toLocaleString()}`, icon: DollarSign, color: "#7b5cff", bg: "rgba(123,92,255,.15)" },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-heading">Dashboard</div>
          <div className="page-sub">Overview of your inventory & orders</div>
        </div>
      </div>

      <div className="stat-grid">
        {cards.map(({ label, value, icon: Icon, color, bg }) => (
          <div className="stat-card" key={label}>
            <div className="stat-icon" style={{ background: bg }}>
              <Icon size={20} color={color} />
            </div>
            <div className="stat-info">
              <div className="stat-label">{label}</div>
              <div className="stat-value" style={{ color }}>{value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <AlertTriangle size={16} color="var(--yellow)" /> Low Stock Alert
          </span>
          <span className="badge badge-yellow">{stats.low_stock_products.length} items</span>
        </div>
        <div className="card-body">
          {stats.low_stock_products.length === 0 ? (
            <div style={{ color: "var(--text2)", fontSize: 14 }}>All products are well-stocked! 🎉</div>
          ) : (
            stats.low_stock_products.map((p) => (
              <div className="low-stock-item" key={p.id}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{p.name}</div>
                  <div className="mono" style={{ color: "var(--text3)", marginTop: 2 }}>{p.sku}</div>
                </div>
                <span className={`badge ${p.stock_quantity === 0 ? "badge-red" : "badge-yellow"}`}>
                  {p.stock_quantity === 0 ? "Out of stock" : `${p.stock_quantity} left`}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
