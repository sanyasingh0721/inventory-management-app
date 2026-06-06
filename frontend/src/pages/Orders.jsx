import { useEffect, useState } from "react";
import { Plus, ShoppingCart, Eye, Trash2, X, Search } from "lucide-react";
import toast from "react-hot-toast";
import { getOrders, createOrder, deleteOrder, updateOrderStatus, getProducts, getCustomers, getOrder } from "../api/client";

const STATUS_COLORS = {
  pending: "badge-yellow", confirmed: "badge-blue",
  shipped: "badge-purple", delivered: "badge-green", cancelled: "badge-red",
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null); // "create" | "detail"
  const [detailOrder, setDetailOrder] = useState(null);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [deleteId, setDeleteId] = useState(null);
  const [saving, setSaving] = useState(false);

  // Order form state
  const [customerId, setCustomerId] = useState("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState([{ product_id: "", quantity: 1 }]);

  const load = () => getOrders().then((r) => setOrders(r.data)).finally(() => setLoading(false));

  useEffect(() => {
    load();
    getProducts().then((r) => setProducts(r.data));
    getCustomers().then((r) => setCustomers(r.data));
  }, []);

  const filtered = orders.filter((o) => {
    const s = search.toLowerCase();
    return String(o.id).includes(s) || o.customer?.name?.toLowerCase().includes(s) || o.status.includes(s);
  });

  const openCreate = () => {
    setCustomerId(""); setNotes(""); setItems([{ product_id: "", quantity: 1 }]);
    setModal("create");
  };

  const openDetail = async (id) => {
    try {
      const r = await getOrder(id);
      setDetailOrder(r.data); setModal("detail");
    } catch { toast.error("Failed to load order"); }
  };

  const addItem = () => setItems([...items, { product_id: "", quantity: 1 }]);
  const removeItem = (i) => setItems(items.filter((_, idx) => idx !== i));
  const updateItem = (i, field, val) => {
    const next = [...items];
    next[i] = { ...next[i], [field]: val };
    setItems(next);
  };

  const calcTotal = () => {
    return items.reduce((sum, item) => {
      const p = products.find((x) => String(x.id) === String(item.product_id));
      return sum + (p ? p.price * (parseInt(item.quantity) || 0) : 0);
    }, 0);
  };

  const handleCreate = async () => {
    if (!customerId) { toast.error("Select a customer"); return; }
    if (items.some((i) => !i.product_id || !i.quantity || i.quantity < 1)) {
      toast.error("Each item needs a product and valid quantity"); return;
    }
    setSaving(true);
    try {
      await createOrder({
        customer_id: parseInt(customerId),
        notes,
        items: items.map((i) => ({ product_id: parseInt(i.product_id), quantity: parseInt(i.quantity) })),
      });
      toast.success("Order created!"); setModal(null); load();
      // Refresh products (stock changed)
      getProducts().then((r) => setProducts(r.data));
    } catch (e) {
      toast.error(e.response?.data?.detail || "Error creating order");
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try {
      await deleteOrder(deleteId); toast.success("Order deleted"); setDeleteId(null); load();
    } catch (e) { toast.error(e.response?.data?.detail || "Error deleting order"); }
  };

  const handleStatusChange = async (orderId, status) => {
    try {
      await updateOrderStatus(orderId, status);
      toast.success("Status updated");
      if (detailOrder?.id === orderId) {
        const r = await getOrder(orderId);
        setDetailOrder(r.data);
      }
      load();
    } catch { toast.error("Failed to update status"); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-heading">Orders</div>
          <div className="page-sub">{orders.length} total orders</div>
        </div>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={16} /> New Order</button>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">All Orders</span>
          <div className="search-wrap">
            <Search size={14} />
            <input placeholder="Search by ID, customer, status…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>
        <div className="table-wrap">
          {loading ? (
            <div className="spinner"><div className="spin" /></div>
          ) : filtered.length === 0 ? (
            <div className="empty-state"><ShoppingCart size={40} /><p>No orders yet</p></div>
          ) : (
            <table>
              <thead>
                <tr><th>#</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Date</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filtered.map((o) => (
                  <tr key={o.id}>
                    <td><span className="mono">#{o.id}</span></td>
                    <td><strong>{o.customer?.name || "—"}</strong></td>
                    <td>{o.items?.length || 0} item{o.items?.length !== 1 ? "s" : ""}</td>
                    <td><strong>₹{Number(o.total_amount).toLocaleString()}</strong></td>
                    <td><span className={`badge ${STATUS_COLORS[o.status]}`}>{o.status}</span></td>
                    <td style={{ color: "var(--text3)", fontSize: 12 }}>{new Date(o.created_at).toLocaleDateString()}</td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => openDetail(o.id)}><Eye size={13} /> View</button>
                        <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(o.id)}><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Create Order Modal */}
      {modal === "create" && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <div className="modal" style={{ maxWidth: 600 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">New Order</span>
              <button className="btn btn-ghost btn-sm" onClick={() => setModal(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Customer *</label>
                <select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
                  <option value="">— Select customer —</option>
                  {customers.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.email})</option>)}
                </select>
              </div>

              <div style={{ marginBottom: 12 }}>
                <label style={{ display: "block", marginBottom: 10 }}>Order Items *</label>
                {items.map((item, i) => {
                  const prod = products.find((p) => String(p.id) === String(item.product_id));
                  return (
                    <div className="order-item-row" key={i}>
                      <div>
                        <select value={item.product_id} onChange={(e) => updateItem(i, "product_id", e.target.value)}>
                          <option value="">— Select product —</option>
                          {products.map((p) => (
                            <option key={p.id} value={p.id} disabled={p.stock_quantity === 0}>
                              {p.name} (stock: {p.stock_quantity})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <input
                          type="number" min="1" max={prod?.stock_quantity || 9999}
                          value={item.quantity}
                          onChange={(e) => updateItem(i, "quantity", e.target.value)}
                        />
                      </div>
                      <button className="btn btn-danger btn-sm" onClick={() => removeItem(i)} disabled={items.length === 1}>
                        <X size={13} />
                      </button>
                    </div>
                  );
                })}
                <button className="btn btn-ghost btn-sm" onClick={addItem} style={{ marginTop: 4 }}>
                  <Plus size={13} /> Add Item
                </button>
              </div>

              <div style={{ background: "var(--bg3)", borderRadius: 8, padding: "12px 14px", marginBottom: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                  <span style={{ color: "var(--text2)" }}>Estimated Total</span>
                  <strong style={{ fontFamily: "'DM Mono', monospace", color: "var(--accent)" }}>₹{calcTotal().toLocaleString()}</strong>
                </div>
              </div>

              <div className="form-group">
                <label>Notes</label>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional order notes…" style={{ minHeight: 60 }} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleCreate} disabled={saving}>{saving ? "Placing…" : "Place Order"}</button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {modal === "detail" && detailOrder && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <div className="modal" style={{ maxWidth: 580 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">Order <span className="mono">#{detailOrder.id}</span></span>
              <button className="btn btn-ghost btn-sm" onClick={() => setModal(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 18 }}>
                <div>
                  <div style={{ fontSize: 11, color: "var(--text3)", fontWeight: 600, textTransform: "uppercase", marginBottom: 4 }}>Customer</div>
                  <div style={{ fontWeight: 600 }}>{detailOrder.customer?.name}</div>
                  <div style={{ fontSize: 13, color: "var(--text2)" }}>{detailOrder.customer?.email}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: "var(--text3)", fontWeight: 600, textTransform: "uppercase", marginBottom: 4 }}>Status</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span className={`badge ${STATUS_COLORS[detailOrder.status]}`}>{detailOrder.status}</span>
                    <select
                      value={detailOrder.status}
                      onChange={(e) => handleStatusChange(detailOrder.id, e.target.value)}
                      style={{ width: "auto", padding: "4px 8px", fontSize: 12 }}
                    >
                      {["pending","confirmed","shipped","delivered","cancelled"].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: "var(--text3)", fontWeight: 600, textTransform: "uppercase", marginBottom: 4 }}>Date</div>
                  <div style={{ fontSize: 13 }}>{new Date(detailOrder.created_at).toLocaleString()}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: "var(--text3)", fontWeight: 600, textTransform: "uppercase", marginBottom: 4 }}>Total</div>
                  <div style={{ fontFamily: "'DM Mono', monospace", fontWeight: 700, fontSize: 18, color: "var(--accent)" }}>₹{Number(detailOrder.total_amount).toLocaleString()}</div>
                </div>
              </div>

              {detailOrder.notes && (
                <div style={{ background: "var(--bg3)", borderRadius: 8, padding: "10px 14px", marginBottom: 16, fontSize: 13, color: "var(--text2)" }}>
                  📝 {detailOrder.notes}
                </div>
              )}

              <div style={{ fontSize: 11, color: "var(--text3)", fontWeight: 600, textTransform: "uppercase", marginBottom: 10 }}>Items</div>
              <table>
                <thead>
                  <tr><th>Product</th><th>Qty</th><th>Unit Price</th><th>Subtotal</th></tr>
                </thead>
                <tbody>
                  {detailOrder.items.map((item) => (
                    <tr key={item.id}>
                      <td>{item.product?.name || `Product #${item.product_id}`}</td>
                      <td>{item.quantity}</td>
                      <td className="mono">₹{Number(item.unit_price).toLocaleString()}</td>
                      <td className="mono"><strong>₹{(item.quantity * item.unit_price).toLocaleString()}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setModal(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <div className="modal-backdrop" onClick={() => setDeleteId(null)}>
          <div className="modal" style={{ maxWidth: 400 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header"><span className="modal-title">Cancel Order</span></div>
            <div className="modal-body"><p style={{ color: "var(--text2)", fontSize: 14 }}>Delete this order? Stock will be restored automatically.</p></div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setDeleteId(null)}>Back</button>
              <button className="btn btn-danger" onClick={handleDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
