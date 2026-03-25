export default function BillPanel({ cartItems, totalItems, totalPrice, onRemove, onUpdateQty, onProcess, processing }) {
  return (
    <aside className="bill-panel">
      <div className="bill-header">
        <h2>Bill Details</h2>
        <span className="bill-no">#234199</span>
      </div>

      <div className="bill-items">
        {cartItems.length === 0 && (
          <div className="bill-empty">
            <span>🛒</span>
            <p>No items yet</p>
          </div>
        )}
        {cartItems.map(item => (
          <div className="bill-item" key={item.key}>
            <div className="bill-item-top">
              <div className="bill-thumb">{item.product.emoji}</div>
              <div className="bill-item-info">
                <p className="bill-item-name">{item.product.name}</p>
                <p className="bill-item-price">${item.product.price.toFixed(2)}</p>
              </div>
              <button className="remove-btn" onClick={() => onRemove(item.key)} title="Remove">✕</button>
            </div>
            <div className="bill-item-footer">
              <div className="bill-meta-pair">
                <span className="meta-label">Amount</span>
                <div className="bill-qty">
                  <button onClick={() => onUpdateQty(item.key, -1)}>−</button>
                  <span>{item.qty}</span>
                  <button onClick={() => onUpdateQty(item.key, 1)}>+</button>
                </div>
              </div>
              <div className="bill-meta-pair">
                <span className="meta-label">Size</span>
                <span className="meta-val">{item.size}</span>
              </div>
              <div className="bill-meta-pair">
                <span className="meta-label">Subtotal</span>
                <span className="meta-val subtotal">${(item.qty * item.product.price).toFixed(2)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bill-footer">
        <div className="total-rows">
          <div className="total-row">
            <span>Amount Order</span>
            <span className="total-num">{totalItems}</span>
          </div>
          <div className="total-row">
            <span>Total Price</span>
            <span className="total-price">${totalPrice.toFixed(2)}</span>
          </div>
        </div>
        <button
          className={`process-btn${processing ? ' loading' : ''}`}
          onClick={onProcess}
          disabled={cartItems.length === 0 || processing}
        >
          {processing ? '⏳ Processing…' : 'Process Transaction'}
        </button>
      </div>
    </aside>
  );
}
