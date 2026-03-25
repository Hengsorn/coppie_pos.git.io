import { useState, useEffect, useCallback } from 'react';
import ProductCard from './components/ProductCard';
import BillPanel from './components/BillPanel';
import { useCart } from './hooks/useCart';
import { PRODUCTS, CATEGORIES } from './data/products';
import { api } from './services/api';

const NAV = [
  { id: 'overview',  label: 'Overview',   icon: '⊞' },
  { id: 'history',   label: 'History',    icon: '🕐' },
  { id: 'payment',   label: 'Payment',    icon: '💳' },
  { id: 'faq',       label: 'Info & FAQ', icon: '❓' },
  { id: 'profile',   label: 'Profile',    icon: '👤' },
];

export default function App() {
  const [activeNav, setActiveNav]       = useState('overview');
  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch]             = useState('');
  const [products, setProducts]         = useState(PRODUCTS);
  const [processing, setProcessing]     = useState(false);
  const [toast, setToast]               = useState(null);
  const [orderSuccess, setOrderSuccess] = useState(false);

  const { cartItems, addToCart, removeItem, updateQty, clearCart, totalItems, totalPrice } = useCart();

  // Try to load from backend; fall back to dummy data silently
  useEffect(() => {
    api.getProducts()
      .then(data => setProducts(data))
      .catch(() => {}); // use dummy data if backend not available
  }, []);

  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2800);
  }, []);

  const handleAdd = (product, qty, size) => {
    addToCart(product, qty, size);
    showToast(`${product.name} added to bill ✓`);
  };

  const handleProcess = async () => {
    if (!cartItems.length) return;
    setProcessing(true);
    const orderData = {
      items: cartItems.map(i => ({
        product_id: i.product.id,
        name: i.product.name,
        qty: i.qty,
        size: i.size,
        unit_price: i.product.price,
      })),
      total_price: totalPrice,
      total_items: totalItems,
    };
    try {
      await api.createOrder(orderData);
      showToast('Transaction processed! 🎉');
    } catch {
      // If backend unavailable, simulate success
      await new Promise(r => setTimeout(r, 900));
      showToast('Order placed successfully! 🎉');
    }
    setOrderSuccess(true);
    clearCart();
    setProcessing(false);
    setTimeout(() => setOrderSuccess(false), 3000);
  };

  const filtered = products.filter(p => {
    const catMatch = activeCategory === 'all' || p.category === activeCategory;
    const searchMatch = p.name.toLowerCase().includes(search.toLowerCase());
    return catMatch && searchMatch;
  });

  return (
    <>
      <style>{CSS}</style>
      <div className="app-root">
        {/* TOAST */}
        {toast && <div className={`toast toast-${toast.type}`}>{toast.msg}</div>}

        <div className="app-shell">
          {/* TOP BAR */}
          <header className="topbar">
            <div className="logo">
              <div className="logo-icon">☕</div>
              <span>Coppie</span>
            </div>
            <div className="search-wrap">
              <span className="search-ico">🔍</span>
              <input
                type="text"
                placeholder="Search products…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <div className="topbar-right">
              <button className="icon-btn" title="Notifications">🔔</button>
              <div className="user-chip">
                <div className="avatar">JD</div>
                <span>John D.</span>
                <span className="chevron">▾</span>
              </div>
            </div>
          </header>

          <div className="main-area">
            {/* SIDEBAR */}
            <nav className="sidebar">
              <ul>
                {NAV.map(n => (
                  <li
                    key={n.id}
                    className={`nav-item${activeNav === n.id ? ' active' : ''}`}
                    onClick={() => setActiveNav(n.id)}
                  >
                    <span className="nav-ico">{n.icon}</span>
                    {n.label}
                    {activeNav === n.id && <span className="active-bar" />}
                  </li>
                ))}
              </ul>
              <button className="logout-btn">↩ Log Out</button>
            </nav>

            {/* CONTENT */}
            <main className="content">
              <h1 className="page-title">Choose Menu</h1>

              {/* Category Filters */}
              <div className="filters">
                {CATEGORIES.map(c => (
                  <button
                    key={c.id}
                    className={`filter-btn${activeCategory === c.id ? ' active' : ''}`}
                    onClick={() => setActiveCategory(c.id)}
                  >
                    <span>{c.icon}</span> {c.label}
                  </button>
                ))}
              </div>

              {/* Grid */}
              {filtered.length === 0
                ? <div className="empty-state">No products found 😔</div>
                : (
                  <div className="product-grid">
                    {filtered.map(p => (
                      <ProductCard key={p.id} product={p} onAdd={handleAdd} />
                    ))}
                  </div>
                )
              }
            </main>

            {/* BILL */}
            <BillPanel
              cartItems={cartItems}
              totalItems={totalItems}
              totalPrice={totalPrice}
              onRemove={removeItem}
              onUpdateQty={updateQty}
              onProcess={handleProcess}
              processing={processing}
            />
          </div>
        </div>
      </div>
    </>
  );
}

/* ─────────────────── CSS ─────────────────── */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&family=Playfair+Display:wght@500;600&display=swap');

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

:root {
  --orange: #e07a3a;
  --orange-lt: #f09b62;
  --orange-pale: #fdeee3;
  --cream: #faf6f1;
  --cream2: #f5ede3;
  --cream3: #ede0d1;
  --white: #ffffff;
  --text-dk: #2d1f12;
  --text-md: #7a6555;
  --text-lt: #b09a88;
  --shadow: 0 4px 20px rgba(120,70,30,0.10);
  --radius: 16px;
  --sidebar-w: 200px;
  --bill-w: 268px;
}

body { font-family: 'DM Sans', sans-serif; background: linear-gradient(135deg,#f8ece0,#faf6f1 55%,#f0e6d8); min-height:100vh; }

.app-root { min-height:100vh; display:flex; align-items:center; justify-content:center; padding:20px; }

.app-shell {
  width:100%; max-width:1200px;
  background:var(--cream);
  border-radius:28px;
  box-shadow:0 24px 80px rgba(120,60,20,0.18);
  overflow:hidden;
  display:flex; flex-direction:column;
  min-height:700px; max-height:92vh;
}

/* Top Bar */
.topbar {
  display:flex; align-items:center; gap:14px;
  padding:16px 26px;
  background:var(--white);
  border-bottom:1px solid var(--cream3);
  flex-shrink:0;
}
.logo { display:flex; align-items:center; gap:8px; min-width:var(--sidebar-w); font-family:'Playfair Display',serif; font-size:1.25rem; color:var(--orange); }
.logo-icon { width:30px;height:30px;background:var(--orange);border-radius:9px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:15px;box-shadow:0 3px 10px rgba(224,122,58,.35); }
.search-wrap { flex:1; position:relative; }
.search-wrap input { width:100%;padding:9px 14px 9px 38px;border-radius:11px;border:1.5px solid var(--cream3);background:var(--cream);font-family:'DM Sans',sans-serif;font-size:.87rem;color:var(--text-dk);outline:none;transition:border-color .2s; }
.search-wrap input:focus { border-color:var(--orange-lt); }
.search-wrap input::placeholder { color:var(--text-lt); }
.search-ico { position:absolute;left:12px;top:50%;transform:translateY(-50%);font-size:14px;color:var(--text-lt); }
.topbar-right { display:flex;align-items:center;gap:10px; }
.icon-btn { width:36px;height:36px;border-radius:9px;border:1.5px solid var(--cream3);background:var(--cream);cursor:pointer;font-size:15px;display:flex;align-items:center;justify-content:center;transition:background .2s; }
.icon-btn:hover { background:var(--cream2); }
.user-chip { display:flex;align-items:center;gap:7px;background:var(--cream);border:1.5px solid var(--cream3);border-radius:20px;padding:3px 10px 3px 3px;cursor:pointer; }
.avatar { width:28px;height:28px;border-radius:50%;background:linear-gradient(135deg,var(--orange-lt),var(--orange));color:#fff;font-size:11px;font-weight:600;display:flex;align-items:center;justify-content:center; }
.user-chip span { font-size:.82rem;color:var(--text-md); }
.chevron { font-size:10px!important;color:var(--text-lt)!important; }

/* Layout */
.main-area { display:flex; flex:1; min-height:0; }

/* Sidebar */
.sidebar { width:var(--sidebar-w);flex-shrink:0;background:var(--white);border-right:1px solid var(--cream3);padding:20px 14px;display:flex;flex-direction:column; }
.sidebar ul { list-style:none;display:flex;flex-direction:column;gap:2px;flex:1; }
.nav-item { display:flex;align-items:center;gap:9px;padding:10px 12px;border-radius:10px;cursor:pointer;font-size:.88rem;color:var(--text-md);position:relative;transition:all .16s;user-select:none; }
.nav-item:hover { background:var(--cream);color:var(--text-dk); }
.nav-item.active { background:var(--orange-pale);color:var(--orange);font-weight:500; }
.active-bar { position:absolute;right:-14px;top:50%;transform:translateY(-50%);width:3px;height:32px;background:var(--orange);border-radius:3px 0 0 3px; }
.nav-ico { font-size:14px; }
.logout-btn { background:none;border:none;cursor:pointer;display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:10px;font-family:'DM Sans',sans-serif;font-size:.86rem;color:var(--text-lt);transition:all .16s; }
.logout-btn:hover { color:var(--orange);background:var(--orange-pale); }

/* Content */
.content { flex:1;padding:26px 22px;overflow-y:auto;display:flex;flex-direction:column;gap:18px; }
.content::-webkit-scrollbar { width:4px; }
.content::-webkit-scrollbar-thumb { background:var(--cream3);border-radius:4px; }
.page-title { font-family:'Playfair Display',serif;font-size:1.7rem;color:var(--text-dk);letter-spacing:-.4px; }

/* Filters */
.filters { display:flex;gap:8px;flex-wrap:wrap; }
.filter-btn { display:flex;align-items:center;gap:6px;padding:7px 14px;border-radius:11px;border:1.5px solid var(--cream3);background:var(--white);cursor:pointer;font-family:'DM Sans',sans-serif;font-size:.83rem;color:var(--text-md);transition:all .16s; }
.filter-btn:hover { border-color:var(--orange-lt);color:var(--orange); }
.filter-btn.active { background:var(--orange-pale);border-color:var(--orange-lt);color:var(--orange);font-weight:500; }

/* Grid */
.product-grid { display:grid;grid-template-columns:1fr 1fr;gap:13px; }
.empty-state { text-align:center;padding:60px 20px;color:var(--text-lt);font-size:1rem; }

/* Product Card */
.product-card {
  background:rgba(255,255,255,.78);
  border-radius:var(--radius);
  padding:15px;
  box-shadow:var(--shadow);
  border:1px solid rgba(255,255,255,.85);
  backdrop-filter:blur(6px);
  transition:transform .18s,box-shadow .18s;
  animation:fadeUp .4s ease both;
}
.product-card:hover { transform:translateY(-2px);box-shadow:0 10px 32px rgba(120,70,30,.14); }
.product-card.sold-out { opacity:.68; }

.product-header { display:flex;align-items:center;gap:11px;margin-bottom:12px; }
.product-emoji { width:58px;height:58px;border-radius:12px;background:var(--cream2);display:flex;align-items:center;justify-content:center;font-size:26px;flex-shrink:0;border:1px solid var(--cream3); }
.product-meta h3 { font-size:.93rem;font-weight:600;color:var(--text-dk);margin-bottom:2px; }
.avail { font-size:.76rem;color:var(--text-lt);margin-bottom:3px; }
.price { font-size:1rem;font-weight:600;color:var(--orange); }

.product-controls { display:flex;gap:14px;align-items:flex-end; }
.ctrl-col { display:flex;flex-direction:column;gap:5px; }
.ctrl-label { font-size:.7rem;font-weight:600;letter-spacing:.5px;color:var(--text-lt); }
.qty-row { display:flex;align-items:center;gap:7px; }
.qty-btn { width:27px;height:27px;border-radius:50%;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:400;transition:all .15s;border:1.5px solid var(--cream3);background:var(--white);color:var(--text-md); }
.qty-btn.plus { background:var(--orange);border-color:var(--orange);color:#fff;box-shadow:0 3px 10px rgba(224,122,58,.35); }
.qty-btn:disabled { opacity:.4;cursor:not-allowed; }
.qty-btn:hover:not(:disabled):not(.plus) { background:var(--cream2); }
.qty-btn.plus:hover:not(:disabled) { background:var(--orange-lt); }
.qty-num { font-size:.88rem;font-weight:500;min-width:16px;text-align:center; }

.size-row { display:flex;gap:5px; }
.size-btn { width:27px;height:27px;border-radius:50%;border:1.5px solid var(--cream3);background:var(--white);cursor:pointer;font-size:.72rem;font-weight:600;color:var(--text-md);display:flex;align-items:center;justify-content:center;font-family:'DM Sans',sans-serif;transition:all .15s; }
.size-btn.active { background:var(--orange);border-color:var(--orange);color:#fff; }
.size-btn:hover:not(.active):not(:disabled) { background:var(--cream2); }
.size-btn:disabled { opacity:.4;cursor:not-allowed; }

.btn-add { margin-top:12px;width:100%;padding:9px;border-radius:11px;border:1.5px solid var(--orange);background:transparent;color:var(--orange);font-family:'DM Sans',sans-serif;font-size:.87rem;font-weight:500;cursor:pointer;transition:all .18s; }
.btn-add:hover { background:var(--orange);color:#fff;box-shadow:0 4px 14px rgba(224,122,58,.30); }
.btn-soldout { margin-top:12px;width:100%;padding:9px;border-radius:11px;border:none;background:var(--cream3);color:var(--text-lt);font-family:'DM Sans',sans-serif;font-size:.87rem;font-weight:500;cursor:not-allowed; }

/* Bill Panel */
.bill-panel { width:var(--bill-w);flex-shrink:0;background:var(--white);border-left:1px solid var(--cream3);padding:22px 16px;display:flex;flex-direction:column;gap:0;overflow-y:auto; }
.bill-panel::-webkit-scrollbar { width:4px; }
.bill-panel::-webkit-scrollbar-thumb { background:var(--cream3);border-radius:4px; }
.bill-header { display:flex;align-items:baseline;justify-content:space-between;margin-bottom:16px; }
.bill-header h2 { font-family:'Playfair Display',serif;font-size:1.15rem;color:var(--text-dk); }
.bill-no { font-size:.76rem;color:var(--text-lt); }

.bill-items { flex:1;display:flex;flex-direction:column;gap:9px;overflow-y:auto;min-height:0; }
.bill-empty { display:flex;flex-direction:column;align-items:center;justify-content:center;padding:40px 0;color:var(--text-lt);gap:8px;font-size:.9rem; }
.bill-empty span { font-size:2rem; }

.bill-item { background:var(--cream);border-radius:12px;padding:11px;border:1px solid var(--cream3);animation:fadeUp .3s ease both; }
.bill-item-top { display:flex;align-items:center;gap:9px;margin-bottom:8px; }
.bill-thumb { width:40px;height:40px;border-radius:9px;background:var(--cream2);display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0; }
.bill-item-info { flex:1; }
.bill-item-name { font-size:.83rem;font-weight:600;color:var(--text-dk);margin-bottom:2px; }
.bill-item-price { font-size:.88rem;font-weight:600;color:var(--orange); }
.remove-btn { background:none;border:none;cursor:pointer;color:var(--text-lt);font-size:11px;padding:3px 6px;border-radius:6px;transition:all .15s;align-self:flex-start; }
.remove-btn:hover { background:#fee2e2;color:#ef4444; }

.bill-item-footer { display:flex;gap:10px;border-top:1px dashed var(--cream3);padding-top:8px; }
.bill-meta-pair { display:flex;flex-direction:column;gap:2px; }
.meta-label { font-size:.69rem;color:var(--text-lt); }
.meta-val { font-size:.8rem;font-weight:500;color:var(--text-dk); }
.subtotal { color:var(--orange); }
.bill-qty { display:flex;align-items:center;gap:5px; }
.bill-qty button { width:20px;height:20px;border-radius:50%;border:1px solid var(--cream3);background:var(--white);cursor:pointer;font-size:13px;display:flex;align-items:center;justify-content:center;color:var(--text-md);transition:background .15s; }
.bill-qty button:hover { background:var(--cream2); }
.bill-qty span { font-size:.8rem;font-weight:600;min-width:14px;text-align:center; }

.bill-footer { padding-top:14px;border-top:1px solid var(--cream3);margin-top:12px; }
.total-rows { display:flex;flex-direction:column;gap:7px;margin-bottom:14px; }
.total-row { display:flex;justify-content:space-between;align-items:center;font-size:.86rem;color:var(--text-md); }
.total-num { font-weight:600;color:var(--text-dk); }
.total-price { font-size:1.1rem;font-weight:700;color:var(--orange); }
.process-btn { width:100%;padding:13px;border-radius:13px;border:none;background:linear-gradient(135deg,var(--orange-lt),var(--orange));color:#fff;font-family:'DM Sans',sans-serif;font-size:.93rem;font-weight:600;cursor:pointer;box-shadow:0 6px 20px rgba(224,122,58,.38);transition:all .2s; }
.process-btn:hover:not(:disabled) { transform:translateY(-1px);box-shadow:0 8px 26px rgba(224,122,58,.48); }
.process-btn:disabled { opacity:.6;cursor:not-allowed;transform:none; }
.process-btn.loading { animation:pulse 1s infinite; }

/* Toast */
.toast { position:fixed;top:22px;right:22px;z-index:999;background:var(--text-dk);color:#fff;padding:11px 20px;border-radius:12px;font-size:.88rem;font-weight:500;box-shadow:0 8px 24px rgba(0,0,0,.20);animation:slideIn .3s ease; }
.toast-success { background:linear-gradient(135deg,#2d7a4a,#3a9e60); }
.toast-error { background:#c0392b; }

@keyframes fadeUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
@keyframes slideIn { from{opacity:0;transform:translateX(20px)} to{opacity:1;transform:translateX(0)} }
@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.7} }

.product-card:nth-child(1){animation-delay:.04s}
.product-card:nth-child(2){animation-delay:.08s}
.product-card:nth-child(3){animation-delay:.12s}
.product-card:nth-child(4){animation-delay:.16s}
.product-card:nth-child(5){animation-delay:.20s}
.product-card:nth-child(6){animation-delay:.24s}
.product-card:nth-child(7){animation-delay:.28s}
.product-card:nth-child(8){animation-delay:.32s}
`;
