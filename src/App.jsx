import Checkout from './src/Checkout';
import React, { useEffect, useMemo, useState } from 'react';
import { HashRouter, Routes, Route, Navigate, NavLink, Outlet, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import {
  Activity, AlertCircle, ArrowDownRight, ArrowUpRight, BarChart3, Bell, CalendarDays,
  CheckCircle2, ChevronDown, CircleDollarSign, Clock3, CreditCard, ExternalLink,
  Filter, Gauge, LayoutDashboard, Link2, LockKeyhole, LogOut, Menu, Package,
  Plus, Search, Settings, ShieldCheck, Smartphone, Trash2, TrendingUp, Wallet, X
} from 'lucide-react';
import { supabase } from './lib/supabase';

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
    <div className="panel integration-card"><div className="integration-heading"><div className="integration-icon blue"><BarChart3/></div><div><h3>Meta Pixel</h3><small>TRACKING DE CONVERSÕES</small></div><span className="status-pill">CONFIGURÁVEL</span></div><label className="field-label">Pixel ID</label><input value={settings.fbPixel||''} onChange={e=>setSettings({...settings,fbPixel:e.target.value})} placeholder="Ex.: 123456789012345"/><p>O PageView é activado nas páginas da plataforma quando o Pixel ID está configurado.</p></div>
    <div className="panel integration-card"><div className="integration-heading"><div className="integration-icon purple"><Link2/></div><div><h3>UTMify</h3><small>ATRIBUIÇÃO DE VENDAS</small></div><span className={'status-pill '+(utmStatus==='saved'?'':'status-off')}>{utmStatus==='saved'?'CONFIGURADO':utmStatus==='loading'?'A VERIFICAR':'PENDENTE'}</span></div>
      <form onSubmit={saveUtmify}><label className="field-label">UTMify API Token</label><input type="password" autoComplete="new-password" value={utmToken} onChange={e=>setUtmToken(e.target.value)} placeholder={utmStatus==='saved'?'Token já guardado — introduz outro para substituir':'Cola aqui o teu API token'} /><div className="form-actions"><button className="primary-btn" disabled={utmBusy||!utmToken.trim()}>{utmBusy?'A guardar…':'Guardar token UTMify'}</button></div></form>
      <div className={'provider-status '+(utmStatus==='saved'?'utm-saved':'')}><span className="status-dot"/>{utmMessage||'A verificar a configuração no servidor…'}</div><p>O token é enviado directamente para a Edge Function e guardado cifrado no servidor. Nunca fica no localStorage nem é devolvido ao navegador.</p>
    </div>
  </div><p className="inline-note"><ShieldCheck size={15}/> O Pixel ID é guardado neste navegador. O token UTMify fica cifrado no servidor.</p></div>;
}

function CloudPhonesPage() {
  const [devices,setDevices]=useState([]);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState('');
  const [configured,setConfigured]=useState(false);
  const [loaded,setLoaded]=useState(false);
  const loadDevices=async()=>{
    setLoading(true);setError('');
    let data=null;
    try {
      const response=await supabase.functions.invoke('vmos-cloud',{body:{action:'list',page:1}});
      data=response.data;
      if(response.error){
        const detail=await response.error.context?.json?.().catch(()=>null);
        throw new Error(detail?.error||response.error.message||'Falha ao contactar a função VMOS.');
      }
    } catch(err) {
      setLoading(false);setLoaded(true);
      setError((err?.message||'Falha de rede ao contactar a VMOS.')+' Confirma que a Edge Function vmos-cloud foi publicada no mesmo projecto Supabase configurado na aplicação e que as variáveis VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY estão correctas.');
      return;
    }
    setLoading(false);setLoaded(true);
    if(data?.error){setConfigured(Boolean(data.configured));setError(data.error);return;}
    setConfigured(true);setDevices(Array.isArray(data?.data)?data.data:[]);
  };
  useEffect(()=>{loadDevices();},[]);
  const statusLabel=status=>({100:'Online',101:'A capturar ecrã',102:'A reiniciar',103:'A repor',104:'Falha ao reiniciar'}[status]||'Estado '+status);
  return <div className="page-content"><PageHeading eyebrow="DISPOSITIVOS NA NUVEM" title="CloudPhones" description="Inventário de dispositivos consultado directamente na API oficial da VMOS Cloud." action={<button className="primary-btn" onClick={loadDevices} disabled={loading}><Activity size={15}/>{loading?'A sincronizar…':'Sincronizar dispositivos'}</button>}/>
    <div className="cloud-status-strip panel"><div className={'provider-indicator '+(configured?'connected':'')}/><div><b>{configured?'VMOS Cloud ligado':'VMOS Cloud por configurar'}</b><small>{configured?'Dados recebidos directamente da API VMOS.':'A consulta real depende dos Secrets e da Edge Function.'}</small></div><span className="cloud-refresh-time">{loaded?'ÚLTIMA CONSULTA ACTUALIZADA':'AGUARDANDO CONSULTA'}</span></div>
    {error&&<div className="cloud-error"><AlertCircle size={16}/><span>{error}</span></div>}
    {loading&&<div className="panel empty-panel large-empty"><Activity size={24}/><b>A consultar a VMOS Cloud…</b><span>A obter a lista de dispositivos da tua conta.</span></div>}
    {!loading&&configured&&devices.length===0&&<div className="panel empty-panel large-empty"><Smartphone size={25}/><b>Nenhum dispositivo encontrado</b><span>A API respondeu correctamente, mas não devolveu dispositivos para esta conta VMOS.</span></div>}
    {!loading&&!configured&&!error&&<div className="panel empty-panel large-empty"><Smartphone size={25}/><b>Configuração pendente</b><span>Adiciona as credenciais VMOS aos Secrets do Supabase e publica a Edge Function.</span></div>}
    {!loading&&devices.length>0&&<><div className="cloud-count-row"><b>{devices.length} dispositivos encontrados</b><span>FONTE: VMOS CLOUD OPENAPI</span></div><div className="device-grid">{devices.map((device,index)=><article className="panel device-card" key={device.padCode||device.equipmentId||index}><div className="device-card-head"><div className="device-symbol"><Smartphone size={20}/></div><div className="device-title"><b>{device.padName||'Cloud Phone'}</b><small>{device.padCode||'—'}</small></div><span className={'device-state '+(device.cvmStatus===100?'online':'')}>{statusLabel(device.cvmStatus)}</span></div><div className="device-details"><div><small>ANDROID</small><b>{device.androidVersion||'—'}</b></div><div><small>IP DO DISPOSITIVO</small><b>{device.padIp||device.publicIp||'—'}</b></div><div><small>MODELO</small><b>{device.configName||device.goodName||'—'}</b></div><div><small>EXPIRAÇÃO</small><b>{device.signExpirationTime?new Date(Number(device.signExpirationTime)).toLocaleDateString('pt-MZ'):'—'}</b></div></div></article>)}</div></>}
    <div className="inline-note"><ShieldCheck size={15}/> As chaves AK/SK são utilizadas exclusivamente no servidor. Esta página apresenta dados reais devolvidos pela API; a visualização interactiva e o controlo remoto exigem a integração adicional do SDK Web/H5 da VMOS.</div>
  </div>;
}

function SettingsPage() {
  const { settings,setSettings }=useOutletContext();
  const [profile,setProfile]=useState(()=>readLocal('guana_profile',{name:'Administrador'}));
  const [saved,setSaved]=useState(false);
  const save=()=>{localStorage.setItem('guana_profile',JSON.stringify(profile));setSaved(true);showToast('As definições do perfil foram guardadas.');setTimeout(()=>setSaved(false),2200);};
  return <div className="page-content"><PageHeading eyebrow="CENTRO DE CONTROLO" title="Definições" description="Personaliza a tua conta e gere as preferências da plataforma." action={<span className="secure-label"><ShieldCheck size={14}/> CONTA PROTEGIDA</span>}/>
    <div className="settings-layout"><div className="settings-nav panel"><div className="settings-nav-title">PREFERÊNCIAS</div><a href="#profile" className="settings-nav-item current"><Settings size={16}/> Perfil e conta</a><a href="#tracking" className="settings-nav-item"><Activity size={16}/> Tracking</a><a href="#security" className="settings-nav-item"><LockKeyhole size={16}/> Segurança</a></div>
    <div className="settings-content"><section className="panel settings-card" id="profile"><div className="section-title"><div className="section-icon"><Settings size={17}/></div><div><h3>Perfil da plataforma</h3><small>Informações básicas da tua área de administração.</small></div></div><label className="field-label">Nome apresentado</label><input value={profile.name||''} onChange={e=>setProfile({...profile,name:e.target.value})} placeholder="Administrador"/><div className="settings-readonly"><span>Nome da plataforma</span><b>GuanaBlack</b></div><button className="primary-btn" onClick={save}>{saved?<CheckCircle2 size={16}/>:null}{saved?'Guardado':'Guardar alterações'}</button></section>
    <section className="panel settings-card" id="tracking"><div className="section-title"><div className="section-icon"><Activity size={17}/></div><div><h3>Preferências de tracking</h3><small>Identificadores utilizados para medição de campanhas.</small></div></div><label className="field-label">Meta Pixel ID</label><input value={settings.fbPixel||''} onChange={e=>setSettings({...settings,fbPixel:e.target.value})} placeholder="Pixel ID"/><p className="helper-text">O token UTMify é configurado e gerido exclusivamente na aba Integrações.</p></section>
    <section className="panel settings-card" id="security"><div className="section-title"><div className="section-icon"><ShieldCheck size={17}/></div><div><h3>Segurança e sessão</h3><small>Protecção da conta administrativa.</small></div></div><div className="security-row"><div><b>Autenticação Supabase</b><small>O acesso ao painel é controlado pela sessão autenticada.</small></div><span className="status-pill">ACTIVA</span></div><div className="security-row"><div><b>Credenciais VMOS</b><small>Não armazenadas neste navegador. Configuração deve ser server-side.</small></div><span className="status-pill status-off">NÃO CONFIGURADO</span></div></section></div></div>
  </div>;
}

function CheckoutPage({products}) {
  const {id}=useParams(); const product=products.find(p=>p.id===id);
  return <div className="checkout-shell"><Brand/><div className="panel checkout-card"><div className="checkout-icon"><CreditCard size={26}/></div><div className="eyebrow">CHECKOUT SEGURO</div><h1>{product?'Finalizar pagamento':'Produto não encontrado'}</h1>{product?<><p className="muted">Estás a adquirir <b>{product.name}</b>.</p><div className="checkout-total"><small>TOTAL A PAGAR</small><strong>{money(product.price)} MZN</strong></div><div className="inline-note"><AlertCircle size={15}/> O processamento de pagamentos ainda não está ligado a um gateway.</div></>:<p className="muted">Este link não corresponde a um produto activo.</p>}</div></div>;
}

function App() {
  const [session,setSession]=useState(null);
  const [authReady,setAuthReady]=useState(false);
  const [products,setProducts]=useState([]);
  const [sales]=useState(()=>readLocal('guana_sales',[]));
  const [settings,setSettings]=useState(()=>({fbPixel:readLocal('guana_settings',{}).fbPixel||''}));
  useEffect(()=>{let alive=true;supabase.auth.getSession().then(({data})=>{if(alive){setSession(data.session);setAuthReady(true);}});const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,next)=>setSession(next));return()=>{alive=false;subscription.unsubscribe();};},[]);
  useEffect(()=>{localStorage.setItem('guana_settings',JSON.stringify({fbPixel:settings.fbPixel||''}));},[settings.fbPixel]);
  useEffect(()=>{let alive=true;supabase.from('products').select('id,name,price,destination,status').eq('status','active').order('created_at',{ascending:false}).then(({data,error})=>{if(alive&&!error)setProducts(data||[]);});return()=>{alive=false;};},[]);
  useEffect(()=>{if(!settings.fbPixel)return;const script=document.createElement('script');script.id='guana-meta-pixel';script.async=true;script.innerHTML=`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${settings.fbPixel}');fbq('track','PageView');`;document.head.appendChild(script);return()=>script.remove();},[settings.fbPixel]);
  if(!authReady)return <div className="loading-screen"><Brand/><span>A preparar o teu painel…</span></div>;
  const data={products,setProducts,sales,settings,setSettings};
  return <HashRouter><Routes><Route path="/login" element={session?<Navigate to="/dashboard"/>:<LoginScreen onAuth={setSession}/>}/><Route path="/checkout/:id" element={<CheckoutPage products={products}/>}/><Route path="/checkout/:id" element={<Checkout />}/><Route element={session?<AdminLayout session={session} onLogout={()=>setSession(null)} data={data}/>:<Navigate to="/login"/>}><Route path="/dashboard" element={<Dashboard/>}/><Route path="/produtos" element={<ProductsPage/>}/><Route path="/vendas" element={<SalesPage/>}/><Route path="/integracoes" element={<IntegrationsPage/>}/><Route path="/cloudphones" element={<CloudPhonesPage/>}/><Route path="/definicoes" element={<SettingsPage/>}/></Route><Route path="/" element={<Navigate to={session?'/dashboard':'/login'}/>}/><Route path="*" element={<Navigate to={session?'/dashboard':'/login'}/>}/></Routes></HashRouter>;
}

export default App;
