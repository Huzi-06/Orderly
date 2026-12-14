import { useEffect, useRef, useState } from 'react';
import './App.css';

const products = [
  { id: 'KB101', name: 'Mechanical Keyboard', price: 99, type: 'keyboard', category: 'MAKE EVERY KEYSTROKE COUNT', description: 'A satisfying click. A smoother workflow.', color: 'Graphite', tag: 'The desk essential' },
  { id: 'HUB201', name: 'USB-C Hub', price: 39, type: 'hub', category: 'LESS CLUTTER. MORE POSSIBILITY.', description: 'All your connections, in one little hub.', color: 'Space gray', tag: 'Small but mighty' },
  { id: 'MOUSE301', name: 'Wireless Mouse', price: 49, type: 'mouse', category: 'FIND YOUR FLOW', description: 'Precision that feels second nature.', color: 'Slate', tag: 'Your daily companion' },
];
const money = (amount) => `$${amount.toFixed(2)}`;

function Icon({ name, size = 20 }) {
  const paths = { bag: <><path d="M5 7h14l1 14H4L5 7Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></>, arrow: <><path d="M4 12h15M13 6l6 6-6 6"/></>, box: <><path d="m12 3 9 5-9 5-9-5 9-5ZM3 8v9l9 5 9-5V8M12 13v9M7 5.8l9 5"/></>, check: <path d="m5 12 4 4L19 6"/>, cloud: <path d="M7 18h11a4 4 0 0 0 0-8h-1a6 6 0 0 0-11-2 5 5 0 0 0 1 10Z"/>, orderly: <><circle cx="12" cy="12" r="9"/><path d="m7.5 12 3.5 3.5 6-7"/></>, refresh: <><path d="M20 7v5h-5M4 17v-5h5"/><path d="M6 7a7 7 0 0 1 12-1l2 6M4 12l2 6a7 7 0 0 0 12-1"/></> };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] || paths.bag}</svg>;
}

function ProductArt({ type, mini = false }) {
  return <div className={`product-art ${type}-art ${mini ? 'mini-art' : ''}`} aria-hidden="true">
    {type === 'keyboard' && <div className="keyboard-device"><div className="key-grid">{Array.from({ length: 60 }, (_, i) => <i key={i} className={i === 0 ? 'accent-key' : ''}>{!mini && (i < 12 ? ['esc','1','2','3','4','5','6','7','8','9','0','⌫'][i] : i < 24 ? 'QWERTYUIOP[]'[i - 12] : i < 36 ? 'ASDFGHJKL;↵⌃'[i - 24] : '')}</i>)}</div><div className="spacebar"/></div>}
    {type === 'hub' && <div className="hub-scene"><div className="hub-cable"/><div className="hub-plug"/><div className="hub-device"><span>Orderly</span><div className="hub-ports"><i/><i/><b/><b/></div></div></div>}
    {type === 'mouse' && <div className="mouse-device"><div className="mouse-seam"/><div className="mouse-wheel"/><span>o.</span></div>}
  </div>;
}

function App() {
  const [cart, setCart] = useState([]);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const timer = useRef(null);
  useEffect(() => () => clearInterval(timer.current), []);
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const addToCart = (product) => {
    setCart(current => current.some(item => item.productId === product.id)
      ? current.map(item => item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item)
      : [...current, { productId: product.id, name: product.name, price: product.price, quantity: 1 }]);
    setAnnouncement(`${product.name} added to your cart.`);
    setError('');
  };
  const changeQuantity = (id, delta) => setCart(current => current.map(item => item.productId === id ? { ...item, quantity: item.quantity + delta } : item).filter(item => item.quantity > 0));
  const placeOrder = async () => {
    if (!cart.length || loading) return;
    setLoading(true);
    setError('');
    clearInterval(timer.current);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/orders`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: cart }) });
      if (!response.ok) throw new Error('Unable to place your order. Please try again.');
      const data = await response.json();
      setOrder(data);
      setCart([]);
      let attempts = 0;
      timer.current = setInterval(async () => {
        attempts += 1;
        if (attempts >= 30) clearInterval(timer.current);
        try {
          const statusResponse = await fetch(`${import.meta.env.VITE_API_URL}/orders/${encodeURIComponent(data.orderID)}`);
          if (!statusResponse.ok) return;
          const update = await statusResponse.json();
          setOrder(current => ({ ...current, ...update }));
          if (['COMPLETED', 'FAILED'].includes(update.status)) clearInterval(timer.current);
        } catch { /* Keep the last known order status available. */ }
      }, 1000);
    } catch (err) { setError(err.message === 'Failed to fetch' ? 'We couldn’t connect. Please try placing your order again.' : err.message); }
    finally { setLoading(false); }
  };

  return <>
    <div className="announcement-bar">A little less clutter. A lot more focus. <span>Meet your new desk essentials <span aria-hidden="true">↗</span></span></div>
    <header className="site-header"><a href="#" className="brand"><span className="brand-mark"><Icon name="orderly" size={23}/></span>Orderly<span className="brand-period">.</span></a><nav aria-label="Main navigation"><a href="#collection" className="active">The collection</a><a href="#about">Our approach</a></nav><a href="#cart" className="cart-link"><Icon name="bag"/><span>Your cart</span><b>{count}</b></a></header>
    <main>
      <section className="hero"><div className="hero-copy"><div className="eyebrow"><span/> GOOD TOOLS. GREAT DAYS.</div><h1>Make room for<br/>your <em>best work.</em></h1><p>Thoughtful essentials for the way you work.<br/>Less distraction. More doing what you love.</p><a className="primary-button" href="#collection">Explore the collection <Icon name="arrow"/></a></div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><span className="hero-coordinate">THE EVERYDAY EDIT / 001</span><div className="hero-keyboard"><ProductArt type="keyboard"/></div><div className="hero-mouse"><ProductArt type="mouse"/></div><div className="hero-note"><span className="note-star">✳</span><span>Better together.<br/><strong>Built for your everyday.</strong></span></div><span className="art-caption">A considered workspace starts here.</span></div></section>
      <div className="values-strip"><span><Icon name="check" size={17}/> Thoughtfully selected</span><span><Icon name="box" size={17}/> Everyday essentials</span><span><Icon name="cloud" size={18}/> A cloud-powered experience</span></div>
      <div className="shop-layout"><section id="collection" className="collection"><div className="section-heading"><div><div className="eyebrow">THE COLLECTION</div><h2>Small upgrades. Big difference.</h2></div><span className="product-count">03 essentials</span></div><div className="products">{products.map((product, index) => <article className="product-card" key={product.id}><div className={`product-visual visual-${product.type}`}><span className="product-tag">{product.tag}</span><span className="product-number">0{index + 1}</span><ProductArt type={product.type}/><span className="color-label"><i/>{product.color}</span></div><div className="product-info"><p className="product-category">{product.category}</p><h3>{product.name}</h3><p className="product-description">{product.description}</p><div className="product-bottom"><div className="price">${product.price}<span>.00</span></div><button className="add-button" onClick={() => addToCart(product)} disabled={loading} aria-label={`Add ${product.name} to cart`}>Add to cart <span>+</span></button></div></div></article>)}</div><div className="collection-note"><span>↳</span> A few good things. Everything you need to get in the zone.</div></section>
      <aside className="cart-panel" id="cart"><div className="cart-heading"><h2>Your cart <span>{count}</span></h2><Icon name="bag"/></div><p className="cart-subtitle">Your next great workday starts here.</p>{cart.length === 0 ? <div className="empty-cart"><div className="empty-cart-icon"><Icon name="bag" size={30}/><span>+</span></div><h3>A little empty, for now.</h3><p>Find something you love?<br/>Give it a place on your desk.</p><a href="#collection">Explore the essentials <span>↗</span></a></div> : <div className="cart-items">{cart.map(item => <div className="cart-item" key={item.productId}><div className="cart-thumbnail"><ProductArt type={products.find(product => product.id === item.productId).type} mini/></div><div className="cart-item-info"><h3>{item.name}</h3><div className="cart-item-bottom"><div className="quantity-control"><button disabled={loading} onClick={() => changeQuantity(item.productId, -1)} aria-label={`Decrease ${item.name} quantity`}>−</button><span>{item.quantity}</span><button disabled={loading} onClick={() => changeQuantity(item.productId, 1)} aria-label={`Increase ${item.name} quantity`}>+</button></div><strong>{money(item.price * item.quantity)}</strong></div></div></div>)}</div>}<div className="cart-summary"><div><span>Subtotal</span><span>{money(total)}</span></div><div className="total-row"><strong>Total</strong><strong>{money(total)}</strong></div><button className="primary-button checkout" onClick={placeOrder} disabled={!cart.length || loading}>{loading ? 'Placing your order…' : 'Place order'}<Icon name="arrow"/></button><p className="checkout-note"><Icon name="cloud" size={14}/> Seamlessly processed in the cloud</p>{error && <p className="error-message" role="alert">{error}</p>}</div>{order && <div className="order-status" role="status"><div><Icon name={order.status === 'COMPLETED' ? 'check' : 'refresh'}/><strong>{order.status === 'COMPLETED' ? 'You’re all set!' : 'Order received'}</strong></div><p>Status: {order.status || 'PENDING'}</p><p className="order-id">Order {order.orderID}</p>{Number.isFinite(Number(order.total)) && <p>Total: {money(Number(order.total))}</p>}</div>}</aside></div>
      <section className="about" id="about"><div className="about-symbol">✳</div><div><div className="eyebrow">LESS, BUT BETTER</div><h2>A good day starts with a good setup.</h2><p>We keep things simple. A considered collection of useful tools,<br className="desktop-break"/> designed to make your everyday feel a little more effortless.</p></div><a href="#collection" aria-label="Browse the collection"><Icon name="arrow" size={28}/></a></section>
    </main><footer><a href="#" className="brand">Orderly.</a><span>Good things for your everyday.</span><span className="footer-tech"><i/> Built on AWS · Serverless by design</span></footer><div className="sr-only" role="status">{announcement}</div>
  </>;
}
export default App;
