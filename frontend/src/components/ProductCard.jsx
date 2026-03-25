import { useState } from 'react';

export default function ProductCard({ product, onAdd }) {
  const [qty, setQty] = useState(1);
  const [size, setSize] = useState('M');
  const soldOut = product.stock === 0;

  const handleAdd = () => {
    onAdd(product, qty, size);
    setQty(1);
  };

  return (
    <div className={`product-card${soldOut ? ' sold-out' : ''}`}>
      <div className="product-header">
        <div className="product-emoji">{product.emoji}</div>
        <div className="product-meta">
          <h3>{product.name}</h3>
          <p className="avail">{product.stock} Available</p>
          <p className="price">${product.price.toFixed(2)}</p>
        </div>
      </div>

      <div className="product-controls">
        <div className="ctrl-col">
          <span className="ctrl-label">AMOUNT</span>
          <div className="qty-row">
            <button className="qty-btn minus" onClick={() => setQty(q => Math.max(1, q - 1))} disabled={soldOut}>−</button>
            <span className="qty-num">{qty}</span>
            <button className="qty-btn plus" onClick={() => setQty(q => q + 1)} disabled={soldOut}>+</button>
          </div>
        </div>
        <div className="ctrl-col">
          <span className="ctrl-label">SIZE</span>
          <div className="size-row">
            {product.sizes.map(s => (
              <button
                key={s}
                className={`size-btn${size === s ? ' active' : ''}`}
                onClick={() => setSize(s)}
                disabled={soldOut}
              >{s}</button>
            ))}
          </div>
        </div>
      </div>

      {soldOut
        ? <button className="btn-soldout" disabled>Sold Out</button>
        : <button className="btn-add" onClick={handleAdd}>Add to Billing</button>
      }
    </div>
  );
}
