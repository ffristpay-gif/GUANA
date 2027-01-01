import React, { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
import { 
  HashRouter as Router,
  Routes,
  Route,
  Navigate,
  useNavigate,
  useParams
} from 'react-router-dom';
import { 
  LayoutDashboard, 
  Package, 
  Link as LinkIcon, 
  Smartphone, 
  ShoppingCart, 
  Settings, 
  CheckCircle2, 
  Loader2, 
  X, 
  Plus, 
  Trash2,
  ExternalLink,
  Lock,
  Search,
  Filter,
  AlertCircle,
  TrendingUp,
  Clock,
  DollarSign
} from 'lucide-react';

/**
 * GUANA 7 - SYSTEM UPDATED
 * Lógica de Checkout: Fluxo Sincronizado VMOS (Login -> OTP1 -> Saldo -> Transfer -> OTP2)
 */

// --- UTILS & CONSTANTS ---
const VMOS_BASE_URL = 'https://api.vmoscloud.com';

// VMOS requests that require a secret key must be handled server-side.

// --- COMPONENTS ---

const LoginScreen = ({ onAuth }) => {
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async () => {
    setLoading(true);
    setError('');
    const { data, error: loginError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: pass
    });
    setLoading(false);
    if (loginError) {
      setError('Não foi possível entrar. Verifique o e-mail e a palavra-passe.');
      return;
    }
    onAuth(data.user);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4 font-sans relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-red-600/20 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-red-600/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="bg-zinc-900/50 backdrop-blur-xl p-10 rounded-[32px] border border-zinc-800 w-full max-w-md shadow-[0_20px_50px_rgba(0,0,0,0.5)] text-center z-10">
        <div className="w-24 h-24 bg-gradient-to-br from-red-500 to-red-700 rounded-3xl flex items-center justify-center mx-auto mb-8 rotate-3 shadow-lg shadow-red-600/30">
          <Lock className="text-white" size={48} />
        </div>
        <h2 className="text-4xl font-black text-white mb-3 tracking-tight">GUANA <span className="text-red-600">7</span></h2>
        <p className="text-zinc-500 mb-10 font-medium">Acesso Restrito ao Administrador</p>
        <div className="space-y-5">
          <input type="email" autoComplete="username" className="w-full bg-black/50 border border-zinc-700 p-4 rounded-2xl text-white outline-none focus:border-red-600 placeholder:text-zinc-600" placeholder="E-mail do administrador" value={email} onChange={e => setEmail(e.target.value)} />
          <input type="password" autoComplete="current-password" className="w-full bg-black/50 border border-zinc-700 p-4 rounded-2xl text-white outline-none focus:border-red-600 placeholder:text-zinc-600" placeholder="Palavra-passe" value={pass} onChange={e => setPass(e.target.value)} />
          {error && <p className="text-red-500 text-sm font-medium">{error}</p>}
          <button disabled={loading || !email || !pass} onClick={handleLogin} className="w-full bg-red-600 text-white py-4 rounded-2xl font-bold hover:bg-red-700 disabled:opacity-50">
            {loading ? 'A entrar...' : 'Entrar no Painel'}
          </button>
        </div>
      </div>
    </div>
  );
};

const AdminDashboard = ({ settings, setSettings, products, setProducts, sales, setSales }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [newProduct, setNewProduct] = useState({ name: '', price: '247', destination: '' });

  const addProduct = async () => {
    if (!newProduct.name || !newProduct.destination) return;
    const product = { ...newProduct, id: Date.now().toString(), status: 'active' };
    const { data, error } = await supabase.from('products').insert([product]).select('id,name,price,destination,status').single();
    if (error) {
      alert('Não foi possível guardar o produto: ' + error.message);
      return;
    }
    setProducts(current => [data, ...current]);
    setNewProduct({ name: '', price: '247', destination: '' });
  };

  const deleteProduct = async (id) => {
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) {
      alert('Não foi possível remover o produto: ' + error.message);
      return;
    }
    setProducts(current => current.filter(p => p.id !== id));
  };

  return (
    <div className="flex h-screen bg-black text-white font-sans">
      <aside className="w-64 bg-zinc-950 border-r border-zinc-800 flex flex-col">
        <div className="p-6 text-2xl font-black tracking-tighter border-b border-zinc-800 flex items-center gap-2">
          <div className="bg-red-600 w-8 h-8 rounded flex items-center justify-center text-sm">S</div>
          Savage <span className="text-red-600">7</span>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'products', label: 'Produtos', icon: Package },
            { id: 'integrations', label: 'Integrações', icon: LinkIcon },
            { id: 'cloudphones', label: 'CloudPhones', icon: Smartphone },
            { id: 'sales', label: 'Vendas', icon: ShoppingCart },
            { id: 'vmos', label: 'VMOS', icon: Settings },
            { id: 'settings', label: 'Definições', icon: Settings },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                activeTab === item.id ? 'bg-red-600/10 text-white border-l-4 border-red-600 shadow-sm' : 'text-zinc-500 hover:bg-zinc-900 hover:text-zinc-300'
              }`}
            >
              <item.icon size={20} />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      <main className="flex-1 overflow-y-auto p-8 bg-black">
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-between items-end">
              <div className="space-y-2">
                <h1 className="text-5xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white to-zinc-500">Olá, Administrador</h1>
                <p className="text-zinc-500 font-medium text-lg">Seu centro de comando de alta performance.</p>
              </div>
              <div className="flex gap-4">
                <div className="bg-zinc-900/40 p-6 rounded-3xl border border-zinc-800 backdrop-blur-md min-w-[180px] shadow-2xl relative overflow-hidden group">
                  <div className="absolute -right-4 -top-4 w-16 h-16 bg-yellow-500/10 rounded-full blur-xl group-hover:bg-yellow-500/20 transition-all"></div>
                  <p className="text-zinc-500 text-xs uppercase font-black mb-2 tracking-widest">Receita Total</p>
                  <p className="text-3xl font-black text-yellow-500 tracking-tight">0.00 <span className="text-sm text-zinc-600">MZN</span></p>
                </div>
                <div className="bg-zinc-900/40 p-6 rounded-3xl border border-zinc-800 backdrop-blur-md min-w-[180px] shadow-2xl relative overflow-hidden group">
                  <div className="absolute -right-4 -top-4 w-16 h-16 bg-green-500/10 rounded-full blur-xl group-hover:bg-green-500/20 transition-all"></div>
                  <p className="text-zinc-500 text-xs uppercase font-black mb-2 tracking-widest">Vendas Sucedidas</p>
                  <p className="text-3xl font-black text-green-500 tracking-tight">{sales.length}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 bg-gradient-to-b from-zinc-900/50 to-black p-1 rounded-[3rem] border border-zinc-800 shadow-2xl">
                <div className="bg-black/40 h-full rounded-[2.9rem] p-8 flex flex-col items-center justify-center text-center group transition-all">
                  <div className="w-20 h-20 bg-zinc-800 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500 shadow-inner">
                    <LayoutDashboard className="text-zinc-600" size={32} />
                  </div>
                  <p className="font-black text-zinc-500 uppercase tracking-[0.2em] text-sm">Análise de Performance</p>
                  <p className="text-zinc-600 text-sm mt-2 max-w-xs">Os dados de conversão e tráfego em tempo real serão renderizados aqui.</p>
                </div>
              </div>
              <div className="bg-zinc-900/40 p-8 rounded-[3rem] border border-zinc-800 backdrop-blur-xl shadow-2xl">
                <h3 className="font-black mb-8 text-zinc-400 uppercase text-xs tracking-[0.2em] flex items-center gap-2">
                  <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></div>
                  Carteiras Ativas
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between p-5 bg-black/60 rounded-2xl border border-zinc-800 hover:border-red-600/50 transition-all cursor-pointer group">
                    <span className="font-bold text-zinc-400 group-hover:text-white transition-colors">M-Pesa</span> <span className="font-black text-white">0.00 MZN</span>
                  </div>
                  <div className="flex justify-between p-5 bg-black/60 rounded-2xl border border-zinc-800 hover:border-red-600/50 transition-all cursor-pointer group">
                    <span className="font-bold text-zinc-400 group-hover:text-white transition-colors">e-Mola</span> <span className="font-black text-white">0.00 MZN</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-between items-center">
              <h1 className="text-4xl font-black tracking-tighter">Produtos <span className="text-red-600">.</span></h1>
              <button 
                onClick={addProduct}
                className="bg-red-600 text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-2 hover:bg-red-700 transition-all shadow-xl shadow-red-600/30 active:scale-95 group"
              >
                <Plus size={20} className="group-hover:rotate-90 transition-transform" /> Adicionar Produto
              </button>
            </div>

            <div className="bg-zinc-900/40 p-8 rounded-[2.5rem] border border-zinc-800 backdrop-blur-xl shadow-2xl">
              <h3 className="text-zinc-400 font-black mb-6 text-xs uppercase tracking-[0.2em]">Configuração de Novo Produto</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-zinc-500 uppercase ml-1 tracking-widest">Nome do Produto</label>
                  <input className="w-full bg-black border border-zinc-800 p-4 rounded-2xl text-white outline-none focus:border-red-600 focus:ring-4 focus:ring-red-600/10 transition-all placeholder:text-zinc-700" placeholder="Ex: Plano Premium" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-zinc-500 uppercase ml-1 tracking-widest">Valor (MZN)</label>
                  <input className="w-full bg-black border border-zinc-800 p-4 rounded-2xl text-white outline-none focus:border-red-600 focus:ring-4 focus:ring-red-600/10 transition-all placeholder:text-zinc-700" placeholder="247" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-zinc-500 uppercase ml-1 tracking-widest">Destinatário (Número)</label>
                  <input className="w-full bg-black border border-zinc-800 p-4 rounded-2xl text-white outline-none focus:border-red-600 focus:ring-4 focus:ring-red-600/10 transition-all placeholder:text-zinc-700" placeholder="84XXXXXXX" value={newProduct.destination} onChange={e => setNewProduct({...newProduct, destination: e.target.value})} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {products.map(p => (
                <div key={p.id} className="bg-zinc-900/30 p-8 rounded-[3rem] border border-zinc-800 hover:border-red-600/40 transition-all group relative overflow-hidden shadow-2xl">
                  <div className="absolute top-0 right-0 p-6">
                    <span className="bg-green-500/10 text-green-500 text-[10px] px-3 py-1 rounded-full font-black uppercase border border-green-500/20">Ativo</span>
                  </div>
                  <div className="bg-gradient-to-br from-red-600 to-red-900 aspect-square w-24 h-24 rounded-3xl mb-8 flex items-center justify-center text-white font-black text-5xl shadow-2xl shadow-red-600/40 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500">
                    {p.name.charAt(0)}
                  </div>
                  <h4 className="font-black text-3xl mb-2 tracking-tight">{p.name}</h4>
                  <p className="text-zinc-400 font-bold text-xl mb-8">{p.price} <span className="text-sm font-medium opacity-50">MZN</span></p>
                  <div className="flex gap-4">
                    <button onClick={() => {
                      navigator.clipboard.writeText(`https://guanablack.online/#/checkout/${p.id}`);
                      alert('Link de Checkout copiado!');
                    }} className="flex-1 bg-white text-black p-4 rounded-2xl text-sm font-black hover:bg-zinc-200 transition-all active:scale-95 shadow-lg">
                      Copiar Link
                    </button>
                    <button onClick={() => deleteProduct(p.id)} className="bg-zinc-800 p-4 rounded-2xl text-red-500 hover:bg-red-600 hover:text-white transition-all active:scale-95">
                      <Trash2 size={20}/>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

        {activeTab === 'sales' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-between items-center">
              <h1 className="text-3xl font-black tracking-tight">Vendas Detalhadas</h1>
              <button className="bg-red-600 text-white px-6 py-3 rounded-2xl font-bold text-sm hover:bg-red-700 transition-all shadow-lg shadow-red-600/20">Relatório de Vendas</button>
            </div>
            
            <div className="bg-zinc-900/50 p-4 rounded-2xl border border-zinc-800 flex flex-wrap gap-4 items-center backdrop-blur-sm">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-4 top-3 text-zinc-500" size={18} />
                <input className="w-full bg-black border border-zinc-700 pl-11 p-3 rounded-xl text-sm outline-none focus:border-red-600 transition-all" placeholder="Pesquisar venda..." />
              </div>
              <div className="flex gap-2">
                <button className="bg-black border border-zinc-700 p-3 rounded-xl flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-all"><Filter size={16}/> Produto</button>
                <button className="bg-black border border-zinc-700 p-3 rounded-xl flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-all"><Filter size={16}/> Status</button>
              </div>
              <button className="bg-zinc-800 px-6 py-3 rounded-xl text-sm font-bold hover:bg-zinc-700 transition-all">Atualizar Dados</button>
            </div>

            <div className="bg-zinc-900/30 rounded-[2rem] border border-zinc-800 overflow-hidden backdrop-blur-sm">
              <table className="w-full text-left border-collapse">
                <thead className="bg-zinc-800/50 text-zinc-500 text-xs uppercase font-black tracking-wider">
                  <tr>
                    <th className="p-5 font-semibold">ID Venda</th>
                    <th className="p-5 font-semibold">Data</th>
                    <th className="p-5 font-semibold">Status</th>
                    <th className="p-5 font-semibold">Valor</th>
                    <th className="p-5 font-semibold">Cliente</th>
                    <th className="p-5 font-semibold">Produto</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {sales.length === 0 ? (
                    <tr><td colSpan="6" className="p-12 text-center text-zinc-600 font-medium">SEM VENDAS NESTE PERÍODO</td></tr>
                  ) : (
                    sales.map(s => (
                      <tr key={s.id} className="border-t border-zinc-800/50 hover:bg-zinc-800/30 transition-colors">
                        <td className="p-5 font-mono text-xs text-zinc-400">{s.id}</td>
                        <td className="p-5 text-zinc-300">{s.date}</td>
                        <td className="p-5"><span className="bg-red-500/10 text-red-500 px-3 py-1 rounded-full font-bold uppercase text-[10px] border border-red-500/20">Falhou</span></td>
                        <td className="p-5 font-bold text-white">{s.amount} MZN</td>
                        <td className="p-5 text-zinc-400">{s.phone}</td>
                        <td className="p-5 text-zinc-300">{s.product}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'integrations' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h1 className="text-3xl font-black tracking-tight">Integrações</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-zinc-900/50 p-8 rounded-[2rem] border border-zinc-800 space-y-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="p-3 bg-blue-600 rounded-2xl"><LinkIcon size={24} className="text-white"/></div>
                  <h2 className="text-xl font-bold">Facebook Pixel</h2>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-500 uppercase">Pixel ID</label>
                  <input 
                    className="w-full bg-black border border-zinc-700 p-4 rounded-xl text-white outline-none focus:border-red-600 transition-all"
                    placeholder="Ex: 1234567890"
                    value={settings.fbPixel || ''}
                    onChange={e => setSettings({...settings, fbPixel: e.target.value})}
                  />
                </div>
                <p className="text-zinc-500 text-xs">Rastreie conversões e otimize seus anúncios de Facebook/Instagram.</p>
              </div>

              <div className="bg-zinc-900/50 p-8 rounded-[2rem] border border-zinc-800 space-y-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="p-3 bg-purple-600 rounded-2xl"><ExternalLink size={24} className="text-white"/></div>
                  <h2 className="text-xl font-bold">Utmify</h2>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-500 uppercase">API Token</label>
                  <input 
                    className="w-full bg-black border border-zinc-700 p-4 rounded-xl text-white outline-none focus:border-red-600 transition-all"
                    placeholder="Ex: utm_token_abc123"
                    value={settings.utmifyToken || ''}
                    onChange={e => setSettings({...settings, utmifyToken: e.target.value})}
                  />
                </div>
                <p className="text-zinc-500 text-xs">Sincronize seus parâmetros de UTM para análise de tráfego avançada.</p>
              </div>
            </div>
          </div>
        )}

        {(activeTab === 'settings' || activeTab === 'vmos') && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h1 className="text-3xl font-black tracking-tight">Definições de API</h1>
            <div className="bg-zinc-900 p-8 rounded-2xl border border-zinc-800 max-w-2xl space-y-6">
              <div className="space-y-2">
                <label className="block text-sm font-bold text-zinc-400">VMOS AccessKeyID (AK)</label>
                <input className="w-full bg-black border border-zinc-700 p-3 rounded-xl text-white outline-none focus:border-red-600 transition-all" value={settings.vmosAk} onChange={e => setSettings({...settings, vmosAk: e.target.value})} />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-bold text-zinc-400">VMOS SecretAccessKey (SK)</label>
                <input type="password" className="w-full bg-black border border-zinc-700 p-3 rounded-xl text-white outline-none focus:border-red-600 transition-all" value={settings.vmosSk} onChange={e => setSettings({...settings, vmosSk: e.target.value})} />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'cloudphones' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-between items-center">
              <h1 className="text-4xl font-black tracking-tighter">CloudPhones <span className="text-red-600">.</span></h1>
              <button className="bg-red-600 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-red-700 transition-all shadow-lg shadow-red-600/20">
                <Plus size={20} /> Novo Dispositivo
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-zinc-900/40 p-6 rounded-[2rem] border border-zinc-800 hover:border-zinc-700 transition-all group">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="p-3 bg-zinc-800 rounded-2xl text-zinc-400 group-hover:text-red-500 transition-colors">
                      <Smartphone size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-white">Device-VMOS-{i}02</h4>
                      <span className="text-[10px] text-green-500 font-black uppercase">Online</span>
                    </div>
                  </div>
                  <div className="space-y-3 mb-6">
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-500">OS</span>
                      <span className="text-zinc-300 font-medium">Android 11</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-zinc-500">IP</span>
                      <span className="text-zinc-300 font-medium">192.168.1.10{i}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="flex-1 bg-zinc-800 p-3 rounded-xl text-xs font-bold hover:bg-zinc-700 transition-all">Acessar</button>
                    <button className="bg-zinc-800 p-3 rounded-xl text-red-500 hover:bg-red-600 hover:text-white transition-all">
                      <Trash2 size={16}/>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

const App = () => {
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [settings, setSettings] = useState(() => JSON.parse(localStorage.getItem('guana_settings')) || { vmosAk: '', vmosSk: '', fbPixel: '', utmifyToken: '' });
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState(() => JSON.parse(localStorage.getItem('guana_sales')) || []);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active) {
        setSession(data.session);
        setAuthReady(true);
      }
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('guana_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('guana_sales', JSON.stringify(sales));
  }, [sales]);

  useEffect(() => {
    let active = true;
    const loadProducts = async () => {
      const { data, error } = await supabase
        .from('products')
        .select('id,name,price,destination,status')
        .eq('status', 'active')
        .order('created_at', { ascending: false });
      if (!active) return;
      if (error) {
        console.error('Erro ao carregar produtos:', error.message);
        return;
      }
      setProducts(data || []);
    };
    loadProducts();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!settings.fbPixel) return;
    const script = document.createElement('script');
    script.async = true;
    script.innerHTML = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${settings.fbPixel}');fbq('track','PageView');`;
    document.head.appendChild(script);
    return () => script.remove();
  }, [settings.fbPixel]);

  if (!authReady) return <div className="min-h-screen bg-black text-white flex items-center justify-center">A carregar...</div>;

  return (
    <Router>
      <Routes>
        <Route path="/login" element={session ? <Navigate to="/dashboard" /> : <LoginScreen onAuth={setSession} />} />
        <Route path="/dashboard" element={session ? <AdminDashboard settings={settings} setSettings={setSettings} products={products} setProducts={setProducts} sales={sales} setSales={setSales} /> : <Navigate to="/login" />} />
        <Route path="/checkout/:id" element={<CheckoutPage products={products} />} />
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
};

const CheckoutPage = ({ products }) => {
  const { id } = useParams();
  const product = products.find(p => p.id === id);

  if (!product) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full bg-zinc-900 border border-zinc-800 rounded-[32px] p-10 text-center shadow-2xl">
          <AlertCircle size={48} className="mx-auto mb-4 text-red-600" />
          <h1 className="text-2xl font-black mb-2">Produto não encontrado</h1>
          <p className="text-zinc-500 mb-8">O link de pagamento pode ter expirado ou o produto foi removido.</p>
            <a href="#/login" className="inline-block bg-red-600 px-6 py-3 rounded-xl font-bold">Voltar ao Início</a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-6 font-sans">
      <div className="max-w-md w-full bg-zinc-900 border border-zinc-800 rounded-[32px] p-10 text-center shadow-2xl">
        <div className="w-20 h-20 bg-red-600 rounded-3xl mx-auto mb-6 flex items-center justify-center shadow-lg shadow-red-600/30">
          <ShoppingCart size={40} />
        </div>
        <h1 className="text-3xl font-black mb-2">Finalizar Pagamento</h1>
        <p className="text-zinc-500 mb-8">Você está adquirindo: <span className="text-white font-bold">{product.name}</span></p>
        <div className="space-y-4">
          <div className="bg-black p-6 rounded-2xl border border-zinc-800 text-left">
            <p className="text-zinc-500 text-xs uppercase font-bold mb-1">Valor a pagar</p>
            <p className="text-2xl font-black">{product.price} <span className="text-sm text-zinc-500">MZN</span></p>
          </div>
            <button onClick={() => alert('Processando pagamento...')} className="w-full bg-red-600 py-4 rounded-2xl font-bold text-lg hover:bg-red-700 transition-all shadow-xl shadow-red-600/20 active:scale-95">
             Pagar Agora
           </button>
        </div>
      </div>
    </div>
  );
};

export default App;
