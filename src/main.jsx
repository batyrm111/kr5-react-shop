import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link, useParams } from 'react-router-dom';
import { getProducts, getProductById } from './api/productsApi';
import './index.css';

const CART_KEY = 'shopproject.kr4.cart';
const money = n => new Intl.NumberFormat('ru-RU').format(n) + ' ₽';

function Header({ count }) {
  return <header className="header"><Link to="/" className="brand"><span className="brand-mark">S</span> ShopProject</Link>
    <nav><Link to="/">Главная</Link><Link to="/catalog">Каталог</Link><Link to="/order">Оформление</Link><Link to="/cart">Корзина <span className="count">{count}</span></Link></nav></header>;
}
function ProductCard({ product, add }) {
  return <article className="product-card"><Link className="product-visual" to={`/catalog/${product.id}`}><span>{product.image}</span><small>{product.category}</small></Link>
    <div className="product-info"><Link className="product-title" to={`/catalog/${product.id}`}>{product.title}</Link><p>{product.description}</p>
      <div className="product-bottom"><strong>{money(product.price)}</strong><button disabled={!product.isAvailable} onClick={()=>add(product)}>{product.isAvailable?'В корзину':'Нет в наличии'}</button></div>
    </div></article>;
}
function CatalogPage({ products, add }) {
  const [query,setQuery]=useState(''), [category,setCategory]=useState('Все категории'), [sort,setSort]=useState('default'), [min,setMin]=useState(''), [max,setMax]=useState('');
  const categories=['Все категории',...new Set(products.map(p=>p.category))];
  const visible=useMemo(()=>products.filter(p=>p.title.toLowerCase().includes(query.toLowerCase())&&(category==='Все категории'||p.category===category)&&(min===''||p.price>=Number(min))&&(max===''||p.price<=Number(max)))
    .sort((a,b)=>sort==='cheap'?a.price-b.price:sort==='expensive'?b.price-a.price:sort==='name'?a.title.localeCompare(b.title,'ru'):0),[products,query,category,sort,min,max]);
  const reset=()=>{setQuery('');setCategory('Все категории');setSort('default');setMin('');setMax('');};
  return <main className="container"><div className="page-heading"><div><span className="eyebrow">SHOPPROJECT · КР №5</span><h1>Каталог техники</h1><p>Продолжение учебного магазина из предыдущих контрольных работ.</p></div><span className="result-count">{visible.length} товаров</span></div>
    <div className="controls"><input aria-label="Поиск" placeholder="🔎 Найти товар по названию..." value={query} onChange={e=>setQuery(e.target.value)}/>
      <select value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select>
      <select value={sort} onChange={e=>setSort(e.target.value)}><option value="default">Без сортировки</option><option value="cheap">Сначала дешевле</option><option value="expensive">Сначала дороже</option><option value="name">По названию</option></select>
      <input type="number" min="0" placeholder="Цена от ₽" value={min} onChange={e=>setMin(e.target.value)}/><input type="number" min="0" placeholder="Цена до ₽" value={max} onChange={e=>setMax(e.target.value)}/>
      <button className="secondary" onClick={reset}>Сбросить</button></div>
    {visible.length?<div className="products-grid">{visible.map(p=><ProductCard key={p.id} product={p} add={add}/>)}</div>:<div className="empty"><span>🔍</span><h2>Ничего не найдено</h2><p>Измените запрос или сбросьте фильтры.</p><button className="secondary" onClick={reset}>Сбросить фильтры</button></div>}
  </main>;
}
function HomePage({ products, add }) {
  return <main className="container"><section className="hero"><div><span className="eyebrow">УЧЕБНЫЙ ИНТЕРНЕТ-МАГАЗИН</span><h1>ShopProject.<br/><em>Техника для жизни.</em></h1><p>Каталог электроники, поиск, фильтры и оформление заявки — теперь в SPA на React.</p><Link className="primary-link" to="/catalog">Перейти в каталог <span>→</span></Link></div><div className="hero-art"><div className="orbit orbit-one"></div><div className="orbit orbit-two"></div><span>💻</span><span className="float-icon">🎧</span><span className="float-icon second">📱</span></div></section>
    <div className="section-title"><div><span className="eyebrow">ПОПУЛЯРНЫЕ ТОВАРЫ</span><h2>Техника из каталога</h2></div><Link to="/catalog">Весь каталог →</Link></div><div className="products-grid">{products.slice(0,4).map(p=><ProductCard key={p.id} product={p} add={add}/>)}</div>
    <section className="benefits"><div><b>✦</b><strong>Каталог товаров</strong><p>Данные загружаются из JSON через API/mock-слой</p></div><div><b>↗</b><strong>Удобный выбор</strong><p>Поиск, фильтрация по цене и категории, сортировка</p></div><div><b>♡</b><strong>Корзина и заявка</strong><p>Количество, промокод и проверка формы</p></div></section></main>;
}
function ProductPage({ products, add }) {
  const {productId}=useParams(); const [product,setProduct]=useState(null),[loading,setLoading]=useState(true);
  useEffect(()=>{getProductById(productId).then(setProduct).finally(()=>setLoading(false));},[productId]);
  if(loading)return <main className="container state-page"><div className="loader"></div><p>Загружаем товар…</p></main>;
  if(!product)return <NotFoundPage message="Товар не найден"/>;
  return <main className="container"><Link className="back-link" to="/catalog">← Вернуться в каталог</Link><section className="detail"><div className="detail-visual">{product.image}</div><div><span className="eyebrow">{product.category}</span><h1>{product.title}</h1><div className="rating">★ {product.rating} <span>Рейтинг покупателей</span></div><p className="detail-description">{product.description}</p><div className="availability"><i className={product.isAvailable?'green':'red'}></i>{product.isAvailable?'В наличии':'Временно отсутствует'}</div><h2 className="detail-price">{money(product.price)}</h2><button className="big-button" disabled={!product.isAvailable} onClick={()=>add(product)}>Добавить в корзину</button></div></section></main>;
}
function OrderPage({ products, cart, clearCart }) {
  const [form,setForm]=useState({name:'',email:'',phone:'',agree:false});const [errors,setErrors]=useState({}),[success,setSuccess]=useState(false);
  const update=(k,v)=>{setForm({...form,[k]:v});setSuccess(false)};
  function submit(e){e.preventDefault();const err={};if(form.name.trim().length<2)err.name='Введите имя (не менее 2 символов)';if(!/^[^\s@]+@[^\s@]+\\.[^\s@]+$/.test(form.email))err.email='Введите корректный e-mail';if(!/^[+\\d\s()-]{7,20}$/.test(form.phone))err.phone='Введите корректный телефон';if(!form.agree)err.agree='Необходимо согласие на обработку данных';setErrors(err);if(!Object.keys(err).length){const requests=JSON.parse(localStorage.getItem('shopproject.kr4.requests')||'[]');requests.push({ ...form,items:cart,date:new Date().toISOString(),total:cart.reduce((s,p)=>s+p.price*p.qty,0)});localStorage.setItem('shopproject.kr4.requests',JSON.stringify(requests));setSuccess(true);clearCart();setForm({name:'',email:'',phone:'',agree:false});}}
  return <main className="container form-layout"><div><span className="eyebrow">МЫ НА СВЯЗИ</span><h1>Оформление заявки</h1><p className="form-intro">Заполните форму — заказ сохранится в браузере в учебном режиме.</p><div className="contact-note"><span>✉</span><div><b>Данные заявки</b><p>Это демонстрационный проект: данные не отправляются на сервер.</p></div></div></div><form className="order-form" onSubmit={submit} noValidate><h2>Ваши контакты</h2>
  <label>Имя<input value={form.name} onChange={e=>update('name',e.target.value)} placeholder="Как к вам обращаться"/></label>{errors.name&&<small className="error">{errors.name}</small>}
  <label>E-mail<input type="email" value={form.email} onChange={e=>update('email',e.target.value)} placeholder="name@example.com"/></label>{errors.email&&<small className="error">{errors.email}</small>}
  <label>Телефон<input value={form.phone} onChange={e=>update('phone',e.target.value)} placeholder="+7 (999) 123-45-67"/></label>{errors.phone&&<small className="error">{errors.phone}</small>}
  <label className="agree"><input type="checkbox" checked={form.agree} onChange={e=>update('agree',e.target.checked)}/> Согласен(на) на обработку персональных данных</label>{errors.agree&&<small className="error">{errors.agree}</small>}
  <button className="big-button" type="submit">Подготовить заявку →</button>{success&&<div className="success">✓ Заявка сохранена в браузере. Корзина очищена.</div>}<p className="form-footnote">Данные сохраняются в localStorage, реальной отправки на сервер нет.</p></form></main>;
}
function CartPage({ cart, change, promo, setPromo, promoApplied, setPromoApplied }) {
  const subtotal=cart.reduce((s,i)=>s+i.price*i.qty,0),discount=promoApplied&&promo.trim().toUpperCase()==='SHOP10'?Math.round(subtotal*.1):0,total=subtotal-discount;
  return <main className="container"><span className="eyebrow">ВАШ ВЫБОР</span><h1>Корзина</h1>{cart.length?<><div className="cart-list">{cart.map(p=><div className="cart-row" key={p.id}><span className="cart-emoji">{p.image}</span><div className="cart-name"><b>{p.title}</b><small>{money(p.price)} за шт.</small></div><div className="qty"><button onClick={()=>change(p.id,-1)}>−</button><span>{p.qty}</span><button onClick={()=>change(p.id,1)}>+</button></div><strong>{money(p.price*p.qty)}</strong><button className="remove" onClick={()=>change(p.id,-p.qty)}>×</button></div>)}</div><div className="promo"><input value={promo} onChange={e=>{setPromo(e.target.value);setPromoApplied(false)}} placeholder="Промокод SHOP10"/><button className="secondary" onClick={()=>setPromoApplied(promo.trim().toUpperCase()==='SHOP10')}>Применить</button>{promoApplied&&discount>0&&<span className="success">Скидка 10% применена</span>}{promoApplied&&discount===0&&<span className="error">Промокод не подходит</span>}</div><div className="cart-total"><span>Товары: {money(subtotal)}{discount>0&&<> · Скидка: −{money(discount)}</>}</span><strong>{money(total)}</strong><Link className="primary-link" to="/order">Оформить заявку →</Link></div></>:<div className="empty"><span>🛒</span><h2>Корзина пока пуста</h2><p>Добавьте товары из каталога, чтобы они появились здесь.</p><Link className="primary-link" to="/catalog">Открыть каталог →</Link></div>}</main>;
}
function NotFoundPage({ message='Страница не найдена' }) { return <main className="container not-found"><span>404</span><h1>{message}</h1><p>Похоже, такой страницы нет. Вернитесь в каталог и продолжите выбор.</p><Link className="primary-link" to="/">На главную →</Link></main>; }
function App(){const [products,setProducts]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[cart,setCart]=useState(()=>{try{return JSON.parse(localStorage.getItem(CART_KEY)||'[]')}catch{return []}}),[promo,setPromo]=useState(''),[promoApplied,setPromoApplied]=useState(false);
  useEffect(()=>{getProducts().then(setProducts).catch(()=>setError('Не удалось загрузить товары. Попробуйте обновить страницу.')).finally(()=>setLoading(false));},[]);
  useEffect(()=>localStorage.setItem(CART_KEY,JSON.stringify(cart)),[cart]);
  const add=p=>setCart(old=>{const found=old.find(i=>i.id===p.id);return found?old.map(i=>i.id===p.id?{...i,qty:Math.min(99,i.qty+1)}:i):[...old,{...p,qty:1}]});
  const change=(id,n)=>setCart(old=>old.map(i=>i.id===id?{...i,qty:Math.min(99,i.qty+n)}:i).filter(i=>i.qty>0));
  const clearCart=()=>setCart([]);
  if(loading)return <div className="app-loading"><div className="loader"/><p>ShopProject загружается…</p></div>;
  return <><Header count={cart.reduce((s,i)=>s+i.qty,0)}/>{error?<main className="container empty"><h2>Ошибка загрузки</h2><p>{error}</p><button onClick={()=>location.reload()}>Повторить</button></main>:<Routes><Route path="/" element={<HomePage products={products} add={add}/>}/><Route path="/catalog" element={<CatalogPage products={products} add={add}/>}/><Route path="/catalog/:productId" element={<ProductPage products={products} add={add}/>}/><Route path="/order" element={<OrderPage products={products} cart={cart} clearCart={clearCart}/>}/><Route path="/cart" element={<CartPage cart={cart} change={change} promo={promo} setPromo={setPromo} promoApplied={promoApplied} setPromoApplied={setPromoApplied}/>}/><Route path="*" element={<NotFoundPage/>}/></Routes>}<footer><div className="footer-inner"><Link to="/" className="brand"><span className="brand-mark">S</span> ShopProject</Link><span>Учебный SPA-магазин · Контрольная работа №5</span><span>© 2026</span></div></footer></>;
}
createRoot(document.getElementById('root')).render(<BrowserRouter><App/></BrowserRouter>);
