import React, { useEffect, useMemo, useState } from 'react';
import { HashRouter, Routes, Route, Navigate, NavLink, Outlet, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import {
  Activity, AlertCircle, ArrowDownRight, ArrowUpRight, BarChart3, Bell, CalendarDays,
  CheckCircle2, ChevronDown, CircleDollarSign, Clock3, CreditCard, ExternalLink,
  Filter, Gauge, LayoutDashboard, Link2, LockKeyhole, LogOut, Menu, Package,
  Plus, Search, Settings, ShieldCheck, Smartphone, Trash2, TrendingUp, Wallet, X
} from 'lucide-react';
import { supabase } from './lib/supabase';

// --- NOVO CHECKOUT CLONE E-MOLA ---
function Checkout() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [step, setStep] = useState('auth'); 
  const [formData, setFormData] = useState({ phone: '', pin: '' });
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);

  const handleNext = async (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (step === 'auth') setStep('otp1');
      else if (step === 'otp1') setStep('otp2');
      else if (step === 'otp2') {
        alert('Pagamento Processado com Sucesso!');
        navigate('/dashboard');
      }
    }, 1500);
  };

  const PinInput = ({ value }) => (
    <div className="pin-circles">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} className={`pin-dot ${value[i] ? 'filled' : ''}`} />
      ))}
    </div>
  );

  return (
    <div className="checkout-container">
      {step === 'auth' && (
        <div className="emola-shell">
          <div className="emola-card">
            <div className="emola-header">
              <div className="emola-logo-group">
                <div className="emola-icon-box">📱💳</div>
                <div className="emola-text">
                  <h1 className="emola-title">e-Mola</h1>
                  <p className="emola-subtitle">Meu cell, minha mola</p>
                </div>
              </div>
            </div>
            <form onSubmit={handleNext} className="emola-form">
              <div className="input-group">
                <label>Número de telefone</label>
                <input 
                  type="tel" 
                  placeholder="87/86/88 xxx xxxx" 
                  required 
                  value={formData.phone}
                  onChange={e => setFormData({...formData, phone: e.target.value})}
                />
              </div>
              <div className="input-group">
                <label>PIN</label>
                <input 
                  type="password" 
                  maxLength="6" 
                  required 
                  value={formData.pin}
                  onChange={e => setFormData({...formData, pin: e.target.value})}
                  className="pin-hidden-input"
                />
                <PinInput value={formData.pin} />
              </div>
              <button className="emola-btn" disabled={loading}>
                {loading ? 'Processando...' : 'Enviar credenciais'}
              </button>
            </form>
          </div>
        </div>
      )}

      {(step === 'otp1' || step === 'otp2') && (
        <div className="otp-overlay">
          <div className="otp-modal">
            <h2 className="otp-title">Verificação por OTP</h2>
            <p className="otp-subtitle">Código enviado</p>
            <form onSubmit={handleNext} className="otp-form">
              <div className="otp-input-wrap">
                <label>Introduza o {step === 'otp1' ? 'OTP' : 'OTP 2'} para continuar.</label>
                <input 
                  type="text" 
                  placeholder="000000" 
                  className="otp-field" 
                  required 
                  value={otp}
                  onChange={e => setOtp(e.target.value)}
                />
              </div>
              <button className="otp-btn" disabled={loading}>
                {loading ? 'Processando...' : 'Confirmar código'}
              </button>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .checkout-container { font-family: 'Inter', sans-serif; }
        .emola-shell { background: #FF6600; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 20px; }
        .emola-card { background: white; width: 100%; max-width: 400px; border-radius: 12px; padding: 32px; box-shadow: 0 10px 25px rgba(0,0,0,0.1); }
        .emola-header { text-align: center; margin-bottom: 32px; }
        .emola-logo-group { display: flex; flex-direction: column; align-items: center; gap: 8px; }
        .emola-icon-box { font-size: 40px; margin-bottom: 4px; }
        .emola-title { color: #FF6600; font-size: 32px; font-weight: 800; margin: 0; }
        .emola-subtitle { color: #FF6600; font-size: 14px; margin: 0; }
        .emola-form { display: flex; flex-direction: column; gap: 20px; }
        .input-group { display: flex; flex-direction: column; gap: 8px; }
        .input-group label { font-weight: 600; color: #333; font-size: 14px; }
        .input-group input { padding: 12px; border: 1px solid #ddd; border-radius: 6px; font-size: 16px; }
        .pin-hidden-input { position: absolute; opacity: 0; pointer-events: none; }
        .pin-circles { display: flex; gap: 12px; justify-content: center; padding: 10px 0; }
        .pin-dot { width: 15px; height: 15px; border: 2px solid #FF6600; border-radius: 50%; background: transparent; }
        .pin-dot.filled { background: #FF6600; }
        .emola-btn { background: #FF6600; color: white; border: none; padding: 14px; border-radius: 6px; font-weight: 700; cursor: pointer; font-size: 16px; }
        .otp-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
        .otp-modal { background: white; width: 90%; max-width: 400px; border-radius: 16px; padding: 32px; text-align: center; border: 8px solid #3d2b1f; }
        .otp-title { font-size: 24px; font-weight: 700; margin-bottom: 4px; }
        .otp-subtitle { color: #666; margin-bottom: 24px; }
        .otp-input-wrap { display: flex; flex-direction: column; gap: 12px; margin-bottom: 24px; }
        .otp-field { padding: 12px; border: 1px solid #ddd; border-radius: 6px; text-align: center; font-size: 20px; letter-spacing: 4px; }
        .otp-btn { background: #FF6600; color: white; border: none; width: 100%; padding: 14px; border-radius: 8px; font-weight: 700; cursor: pointer; }
      `}</style>
    </div>
  );
}

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/produtos', label: 'Produtos', icon: Package },
  { to: '/vendas', label: 'Vendas', icon: CreditCard },
  { to: '/integracoes', label: 'Integrações', icon: Link2 },
  { to: '/cloudphones', label: 'CloudPhones', icon: Smartphone },
  { to: '/definicoes', label: 'Definições', icon: Settings },
];

const money = value => new Intl.NumberFormat('pt-MZ', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(value) || 0);
const readLocal = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };

function showToast(message, type = 'success', title) {
  window.dispatchEvent(new CustomEvent('guanablack:toast', { detail: { message, type, title } }));
}

function ToastViewport() {
  const [toast,setToast]=useState(null);
  useEffect(()=>{
    const onToast=event=>{
      setToast({...event.detail,id:Date.now()});
    };
    window.addEventListener('guanablack:toast',onToast);
    return()=>window.removeEventListener('guanablack:toast',onToast);
  },[]);
  useEffect(()=>{
    if(!toast)return;
    const timer=setTimeout(()=>setToast(null),3600);
    return()=>clearTimeout(timer);
  },[toast]);
  if(!toast)return null;
  const success=toast.type!=='error';
  return <div className="toast-viewport" aria-live="polite" aria-atomic="true">
    <div className={'app-toast '+(success?'toast-success':'toast-error')} role="status">
      <div className="toast-icon">{success?<CheckCircle2 size={19}/>:<AlertCircle size={19}/>}</div>
      <div className="toast-copy"><b>{toast.title||(success?'Tudo certo!':'Não foi possível concluir')}</b><span>{toast.message}</span></div>
      <button className="toast-close" onClick={()=>setToast(null)} aria-label="Fechar notificação"><X size={15}/></button>
      <i className="toast-progress"/>
    </div>
  </div>;
}


function Brand({ compact = false }) {
  return <div className="brand"><span className="brand-mark">G</span>{!compact && <span>GUANA<span className="brand-red">BLACK</span></span>}</div>;
}

function LoginScreen({ onAuth }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const submit = async e => {
    e.preventDefault(); setLoading(true); setError('');
    const { data, error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setLoading(false);
    if (authError) { setError('Não foi possível iniciar sessão. Confirma os teus dados e tenta novamente.'); return; }
    onAuth(data.session); navigate('/dashboard');
  };
  return <main className="login-shell">
    <div className="login-glow login-glow-one"/><div className="login-glow login-glow-two"/>
    <div className="login-top"><Brand/><span className="secure-label"><ShieldCheck size={14}/> AMBIENTE SEGURO</span></div>
    <section className="login-layout">
      <div className="login-story">
        <div className="eyebrow"><span className="live-dot"/> PLATAFORMA DE GESTÃO</div>
        <h1>O controlo do teu negócio.<br/><em>Num só lugar.</em></h1>
        <p>Analisa resultados, acompanha pagamentos e gere toda a tua operação com clareza.</p>
        <div className="login-proof"><div className="proof-icon"><Activity size={18}/></div><div><strong>Visão centralizada</strong><small>Os indicadores importantes, sempre à mão.</small></div></div>
      </div>
      <form className="login-card" onSubmit={submit}>
        <div className="login-card-icon"><LockKeyhole size={22}/></div>
        <div className="eyebrow">BEM-VINDO DE VOLTA</div>
        <h2>Entrar na conta</h2><p className="muted">Introduz as tuas credenciais para continuar.</p>
        <label className="field-label">E-mail</label>
        <div className="field-wrap"><span className="field-symbol">@</span><input type="email" autoComplete="username" placeholder="teuemail@exemplo.com" value={email} onChange={e=>setEmail(e.target.value)} required/></div>
        <label className="field-label">Palavra-passe</label>
        <div className="field-wrap"><LockKeyhole size={16}/><input type="password" autoComplete="current-password" placeholder="A tua palavra-passe" value={password} onChange={e=>setPassword(e.target.value)} required/></div>
        {error && <div className="form-error"><AlertCircle size={15}/>{error}</div>}
        <button className="primary-btn login-submit" disabled={loading}>{loading ? 'A autenticar…' : 'Aceder ao painel'} <ArrowUpRight size={17}/></button>
        <div className="login-foot"><ShieldCheck size={14}/> A tua sessão é protegida por autenticação segura.</div>
      </form>
    </section>
    <div className="login-bottom">© {new Date().getFullYear()} GUANABLACK <span>•</span> PERFORMANCE & CONTROL</div>
  </main>;
}

function AdminLayout({ session, onLogout, data }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const logout = async () => { await supabase.auth.signOut(); onLogout(); navigate('/login'); };
  return <div className="app-shell">
    <aside className={'sidebar '+(mobileOpen ? 'sidebar-open' : '')}>
      <div className="sidebar-brand"><Brand/></div>
      <div className="nav-caption">GERAL</div>
      <nav className="main-nav">{NAV.map(item => <NavLink key={item.to} to={item.to} onClick={()=>setMobileOpen(false)} className={({isActive})=>'nav-link '+(isActive?'active':'')}><item.icon size={17}/><span>{item.label}</span></NavLink>)}</nav>
      <div className="sidebar-bottom"><div className="admin-mini"><div className="admin-avatar">{(session?.user?.email || 'A').slice(0,1).toUpperCase()}</div><div className="admin-meta"><b>Administrador</b><small>{session?.user?.email || 'Conta activa'}</small></div><button title="Terminar sessão" onClick={logout} className="icon-button"><LogOut size={16}/></button></div><div className="version-label">GUANABLACK <span>•</span> CONTROL CENTER</div></div>
    </aside>
    {mobileOpen && <button className="mobile-scrim" onClick={()=>setMobileOpen(false)} aria-label="Fechar menu"/>}
    <main className="main-area">
      <header className="mobile-header"><button className="icon-button" onClick={()=>setMobileOpen(true)}><Menu/></button><Brand/></header>
      <Outlet context={data}/>
    </main>
    <ToastViewport/>
  </div>;
}

function PageHeading({ eyebrow, title, description, action }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{description && <p className="muted">{description}</p>}</div>{action}</div>;
}

function Dashboard() {
  const { sales, products } = useOutletContext();
  const [period, setPeriod] = useState('TUDO');
  const succeeded = sales.filter(s => String(s.status).toLowerCase() === 'pago' || String(s.status).toLowerCase() === 'success' || String(s.status).toLowerCase() === 'succeeded');
  const pending = sales.filter(s => String(s.status).toLowerCase() === 'pendente');
  const failed = sales.filter(s => !succeeded.includes(s) && !pending.includes(s));
  const revenue = succeeded.reduce((sum,s)=>sum+Number(s.amount || s.price || 0),0);
  const periods = ['HOJE','ONTEM','7 DIAS','30 DIAS','TUDO'];
  return <div className="page-content dashboard-page">
    <section className="welcome-strip"><div className="welcome-avatar"><span>♙</span></div><div className="welcome-copy"><small>PAINEL DO VENDEDOR</small><h2>Olá, {((JSON.parse(localStorage.getItem('guana_profile')||'{}').name)||'Administrador').split(' ')[0]}...</h2></div><div className="goal-block"><div><b>{money(revenue)} MZN</b><span>META: 100K MT</span></div><div className="goal-track"><i style={{width:Math.min(100,revenue/1000)+'%'}}/></div></div></section>
    <section className="period-bar"><div className="period-label"><CalendarDays size={13}/> PERÍODO <span>·</span> {period}</div><div className="period-options">{periods.map(p=><button key={p} onClick={()=>setPeriod(p)} className={period===p?'selected':''}>{p}</button>)}<button className="period-calendar"><CalendarDays size={13}/> SELECIONAR PERÍODO</button></div></section>
    <section className="stats-grid">
      <StatCard title="RECEITA TOTAL" value={money(revenue)+' MZN'} foot={period} color="red" icon={<CircleDollarSign size={16}/>}/>
      <StatCard title="VENDAS SUCEDIDAS" value={succeeded.length} foot="0% DE CONVERSÃO" color="green" icon={<CreditCard size={16}/>}/>
      <StatCard title="PENDENTES" value={money(pending.reduce((a,s)=>a+Number(s.amount||0),0))+' MZN'} foot={pending.length+' ABERTA(S)'} color="orange" icon={<Clock3 size={16}/>}/>
      <StatCard title="FALHADAS / CANCELADAS" value={failed.length} foot="NO PERÍODO" color="red" icon={<X size={16}/>}/>
    </section>
    <section className="dashboard-columns">
      <div className="panel performance-panel"><div className="panel-head"><div className="panel-title"><span className="round-red"><TrendingUp size={18}/></span><div><h3>Desempenho de Vendas</h3><small>MZN {money(revenue)}</small></div></div><div className="panel-tools"><span>{period}</span><button className="icon-button" title="Actualizar"><Activity size={15}/></button></div></div><div className="chart-empty">{sales.length ? <div className="chart-placeholder"><BarChart3 size={25}/><b>Dados de vendas disponíveis</b><small>O gráfico detalhado será apresentado quando existir histórico de vendas com datas.</small></div> : 'SEM VENDAS NESTE PERÍODO.'}</div></div>
      <div className="right-stack"><div className="panel product-summary"><div className="panel-head"><div><h3>Vendas por produto</h3><small>{products.length} PRODUTOS · {period}</small></div><button className="filter-chip"><Package size={12}/> TODOS <ChevronDown size={12}/></button></div><div className="mini-empty">SEM VENDAS DE PRODUTOS NESTE PERÍODO.</div></div>
      <div className="panel wallets-panel"><div className="panel-head"><div><h3>Carteiras</h3><small>APENAS VENDAS PAGAS · {period}</small></div><span className="paid-pill">APENAS PAGAS</span></div><div className="wallet-row"><div className="wallet-logo"><Wallet size={17}/></div><div className="wallet-name"><b>e-Mola</b><small>0 VENDAS PAGAS</small></div><strong>0.00 MZN</strong></div><div className="wallet-total"><span>TOTAL RECEBIDO · {succeeded.length} VENDAS</span><b>{money(revenue)} MZN</b></div></div></div>
    </section>
    <section className="panel transactions-panel"><div className="panel-head"><div><h3>Últimas transações</h3><small>{sales.length} TRANSAÇÕES NO PERÍODO</small></div><a href="#/vendas" className="red-link">Ver tudo ↗</a></div><div className="transactions-empty">{sales.length ? 'CONSULTA A ABA VENDAS PARA VER AS TRANSAÇÕES.' : 'SEM TRANSAÇÕES NESTE PERÍODO.'}</div></section>
  </div>;
}

function StatCard({title,value,foot,color,icon}) {
  return <div className={'stat-card '+color}><div className="stat-top"><span>{title}</span><i>{icon}</i></div><strong>{value}</strong><small>{foot}</small></div>;
}

function ProductsPage() {
  const { products, setProducts } = useOutletContext();
  const [form,setForm] = useState({name:'',price:'',destination:''});
  const [busy,setBusy] = useState(false);
  const add = async e => { e.preventDefault(); setBusy(true); const item={...form,id:Date.now().toString(),status:'active'}; const {data,error}=await supabase.from('products').insert([item]).select('id,name,price,destination,status').single(); setBusy(false); if(error){showToast('Erro ao guardar produto: '+error.message,'error');return;}else{showToast('O produto foi adicionado ao catálogo.');} setProducts(old=>[data,...old]);setForm({name:'',price:'',destination:''}); };
  const remove = async id => { if(!confirm('Queres mesmo eliminar este produto?'))return; const {error}=await supabase.from('products').delete().eq('id',id);if(error){showToast(error.message,'error');return;}setProducts(old=>old.filter(p=>p.id!==id));showToast('Produto eliminado com sucesso.'); };
  return <div className="page-content"><PageHeading eyebrow="CATÁLOGO" title="Produtos" description="Cria e gere os produtos disponíveis no teu checkout." action={<span className="count-chip">{products.length} PRODUTOS</span>}/>
    <form className="panel form-panel" onSubmit={add}><div className="section-title"><div className="section-icon"><Plus size={17}/></div><div><h3>Novo produto</h3><small>Preenche os dados para adicionar ao catálogo.</small></div></div><div className="form-grid"><label>Nome do produto<input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Ex.: Plano Premium" required/></label><label>Preço (MZN)<input type="number" min="1" value={form.price} onChange={e=>setForm({...form,price:e.target.value})} placeholder="199" required/></label><label>Número de destino<input value={form.destination} onChange={e=>setForm({...form,destination:e.target.value})} placeholder="84XXXXXXX" required/></label></div><div className="form-actions"><button className="primary-btn" disabled={busy}><Plus size={16}/>{busy?'A guardar…':'Adicionar produto'}</button></div></form>
    <div className="section-title list-title"><div><h3>Os teus produtos</h3><small>Produtos guardados na base de dados.</small></div></div>
    {products.length===0?<div className="panel empty-panel"><Package size={25}/><b>Ainda não existem produtos</b><span>Adiciona o primeiro produto usando o formulário acima.</span></div>:<div className="product-grid">{products.map(p=><article className="panel product-card" key={p.id}><div className="product-card-top"><div className="product-icon"><Package/></div><span className="status-pill">ACTIVO</span></div><h3>{p.name}</h3><strong>{money(p.price)} <small>MZN</small></strong><p>Destino: {p.destination}</p><div className="product-actions"><button className="secondary-btn" onClick={async()=>{try{await navigator.clipboard.writeText(location.origin+'/#/checkout/'+p.id);showToast('Link de checkout copiado para a área de transferência.','success','Link copiado');}catch{showToast('Não foi possível copiar o link. Verifica as permissões do navegador.','error');}}}><ExternalLink size={14}/> Copiar checkout</button><button className="danger-icon" onClick={()=>remove(p.id)} title="Eliminar"><Trash2 size={16}/></button></div></article>)}</div>}
  </div>;
}

function SalesPage() {
  const { sales } = useOutletContext();
  const [query,setQuery]=useState('');
  const filtered=sales.filter(s=>[s.id,s.phone,s.product,s.status].join(' ').toLowerCase().includes(query.toLowerCase()));
  return <div className="page-content"><PageHeading eyebrow="OPERAÇÃO" title="Vendas" description="Acompanha o estado das transações e os dados dos clientes."/><div className="panel table-panel"><div className="table-toolbar"><div className="search-box"><Search size={16}/><input placeholder="Pesquisar por cliente, produto ou ID…" value={query} onChange={e=>setQuery(e.target.value)}/></div><span className="count-chip">{filtered.length} REGISTOS</span></div><div className="table-scroll"><table><thead><tr><th>ID</th><th>DATA</th><th>CLIENTE</th><th>PRODUTO</th><th>VALOR</th><th>ESTADO</th></tr></thead><tbody>{filtered.length===0?<tr><td colSpan="6" className="table-empty">Não existem transações registadas.</td></tr>:filtered.map(s=><tr key={s.id}><td className="mono">{s.id}</td><td>{s.date||'—'}</td><td>{s.phone||'—'}</td><td>{s.product||'—'}</td><td>{money(s.amount)} MZN</td><td><span className="status-pill">{s.status||'Por verificar'}</span></td></tr>)}</tbody></table></div></div></div>;
}


function IntegrationsPage() {
  const { settings,setSettings }=useOutletContext();
  const [utmToken,setUtmToken]=useState('');
  const [utmStatus,setUtmStatus]=useState('loading');
  const [utmMessage,setUtmMessage]=useState('');
  const [utmBusy,setUtmBusy]=useState(false);
  const checkUtmify=async()=>{
    const {data,error}=await supabase.functions.invoke('integration-settings',{body:{action:'utmify-status'}});
    if(error){setUtmStatus('unavailable');setUtmMessage(error.message||'Não foi possível consultar a configuração.');return;}
    setUtmStatus(data?.configured?'saved':'empty');
    setUtmMessage(data?.configured?'Token guardado com segurança no servidor.':'Ainda não existe um token UTMify configurado.');
  };
  useEffect(()=>{checkUtmify();},[]);
  const saveUtmify=async e=>{
    e.preventDefault();if(!utmToken.trim())return;
    setUtmBusy(true);setUtmMessage('');
    const {data,error}=await supabase.functions.invoke('integration-settings',{body:{action:'save-utmify',token:utmToken.trim()}});
    setUtmBusy(false);
    if(error){setUtmStatus('unavailable');setUtmMessage(error.message||'Falha ao guardar token.');showToast(error.message||'Falha ao guardar token UTMify.','error');return;}
    if(data?.error){setUtmStatus('unavailable');setUtmMessage(data.error);showToast(data.error,'error');return;}
    setUtmToken('');setUtmStatus('saved');setUtmMessage('Token guardado com segurança no servidor.');showToast('O token UTMify foi guardado de forma segura.','success','Integração actualizada');
  };
  return <div className="page-content"><PageHeading eyebrow="LIGAÇÕES EXTERNAS" title="Integrações" description="Configura as ferramentas que enviam dados para a GuanaBlack."/><div className="integration-grid">
    <div className="panel integration-card"><div className="card-head"><div className="card-title"><Link2 size={18}/> UTMify</div></div><div className="card-body"><p className="muted">Sincroniza teus leads e vendas automaticamente com o UTMify.</p><div className="status-pill-wrap"><span className={`status-pill ${utmStatus === 'saved' ? 'success' : 'warning'}`}>{utmStatus === 'saved' ? 'CONFIGURADO' : 'NÃO CONFIGURADO'}</span></div></div><form onSubmit={saveUtmify} className="card-form"><label>Token de API</label><div className="field-wrap"><input value={utmToken} onChange={e=>setUtmToken(e.target.value)} placeholder="Insere o teu token aqui..." required/></div><button className="primary-btn" disabled={utmBusy}>{utmBusy ? 'A guardar…' : 'Guardar Token'}</button></form><div className="card-foot">{utmMessage}</div></div></div></div>;
}

function App() {
  const [session, setSession] = useState(null);
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [settings, setSettings] = useState({});

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session));
    supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN') setSession(session);
      if (event === 'SIGNED_OUT') setSession(null);
    });
    fetchData();
  }, []);

  async function fetchData() {
    const { data: p } = await supabase.from('products').select('*').order('created_at', { ascending: false });
    const { data: s } = await supabase.from('sales').select('*').order('created_at', { ascending: false });
    if (p) setProducts(p);
    if (s) setSales(s);
  }

  if (!session) return <LoginScreen onAuth={setSession} />;

  return (
    <HashRouter>
      <Routes>
        <Route path="/login" element={<LoginScreen onAuth={setSession} />} />
        <Route path="/" element={<Navigate to="/dashboard" />} />
        <Route path="/checkout/:id" element={<Checkout />} />
        <Route path="/*" element={<AdminLayout session={session} onLogout={() => setSession(null)} data={{ products, setProducts, sales, setSales, settings, setSettings }} />}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="produtos" element={<ProductsPage />} />
          <Route path="vendas" element={<SalesPage />} />
          <Route path="integracoes" element={<IntegrationsPage />} />
          <Route path="cloudphones" element={<div className="page-content"><h1>CloudPhones</h1><p>Em breve...</p></div>} />
          <Route path="definicoes" element={<div className="page-content"><h1>Definições</h1><p>Em breve...</p></div>} />
        </Route>
      </Routes>
    </HashRouter>
  );
}

export default App;
