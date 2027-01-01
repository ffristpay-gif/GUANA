import React, { useState, useEffect } from 'react';
import { 
  BrowserRouter as Router,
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

const vmosApiCall = async (endpoint, method = 'POST', body = {}, credentials = {}) => {
  if (!credentials.ak || !credentials.sk) {
    throw new Error('API Credentials missing in Settings');
  }
  const timestamp = Date.now();
  const payload = JSON.stringify(body);
  const signString = `${credentials.sk}${timestamp}${endpoint}${payload}`;
  const encoder = new TextEncoder();
  const data = encoder.encode(signString);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const signature = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

  const response = await fetch(`${VMOS_BASE_URL}${endpoint}`, {
    method: method,
    headers: {
      'Content-Type': 'application/json',
      'X-VMOS-AK': credentials.ak,
      'X-VMOS-Sign': signature,
      'X-VMOS-Timestamp': timestamp.toString()
    },
    body: payload
  });

  const result = await response.json();
  if (result.code !== 200) {
    throw new Error(result.msg || 'VMOS API Error');
  }
  return result;
};

// --- COMPONENTS ---

const LoginScreen = ({ onAuth }) => {
  const [pass, setPass] = useState('');
  const [error, setError] = useState(false);
  const navigate = useNavigate();

  const handleLogin = () => {
    if (pass === 'Louren123#') {
      onAuth(true);
      navigate('/dashboard');
    } else {
      setError(true);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4 font-sans relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-red-600/20 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-red-600/10 rounded-full blur-[120px] pointer-events-none"></div>
      
      <div className="bg-zinc-900/50 backdrop-blur-xl p-10 rounded-[32px] border border-zinc-800 w-full max-w-md shadow-[0_20px_50px_rgba(0,0,0,0.5)] text-center z-10">
        <div className="w-24 h-24 bg-gradient-to-br from-red-500 to-red-700 rounded-3xl flex items-center justify-center mx-auto mb-8 rotate-3 shadow-lg shadow-red-600/30">
          <Lock className="text-white" size={48} />
        </div>
        <h2 className="text-4xl font-black text-white mb-3 tracking-tight">
          GUANA <span className="text-red-600">7</span>
        </h2>
        <p className="text-zinc-500 mb-10 font-medium">Acesso Restrito ao Administrador</p>
        
        <div className="space-y-5">
          <div className="relative group">
            <input 
              type="password" 
              className="w-full bg-black/50 border border-zinc-700 p-4 rounded-2xl text-white outline-none focus:border-red-600 focus:ring-2 focus:ring-red-600/20 transition-all placeholder:text-zinc-600"
              placeholder="Senha de Acesso"
              value={pass}
              onChange={e => setPass(e.target.value)}
            />
          </div>
          {error && <p className="text-red-500 text-sm font-medium animate-bounce">Senha incorreta!</p>}
          <button 
            onClick={handleLogin}
            className="w-full bg-red-600 text-white py-4 rounded-2xl font-bold hover:bg-red-700 transition-all shadow-xl shadow-red-900/40 active:scale-95"
          >
            Entrar no Painel
          </button>
        </div>
      </div>
    </div>
  );
};

const AdminDashboard = ({ settings, setSettings, products, setProducts, sales }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [newProduct, setNewProduct] = useState({ name: '', price: '247', destination: '' });

  const addProduct = () => {
    if (!newProduct.name || !newProduct.destination) return;
    setProducts([...products, { ...newProduct, id: Date.now(), status: 'active' }]);
    setNewProduct({ name: '', price: '247', destination: '' });
  };

  const deleteProduct = (id) => setProducts(products.filter(p => p.id !== id));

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
            { id: 'settings', label: 'Definições', icon: Settings },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                activeTab === item.id ? 'bg-zinc-800 text-white border-l-4 border-red-600' : 'text-zinc-500 hover:bg-zinc-900 hover:text-zinc-300'
              }`}
            >
              <item.icon size={20} />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      <main className="flex-1 overflow-y-auto p-8 bg-black">
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-4xl font-black tracking-tight text-white">Painel de Controle</h1>
                <p className="text-zinc-500 font-medium">Acompanhe a performance do seu ecossistema em tempo real.</p>
              </div>
              <div className="flex items-center gap-3 bg-zinc-900/80 p-2 rounded-2xl border border-zinc-800">
                <div className="px-4 py-2 bg-red-600/10 text-red-500 rounded-xl text-xs font-black uppercase tracking-widest border border-red-600/20">
                  Savage 7 Online
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-zinc-900/40 p-6 rounded-[2rem] border border-zinc-800 backdrop-blur-md hover:border-red-600/50 transition-all group">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-yellow-500/10 rounded-2xl text-yellow-500 group-hover:scale-110 transition-transform"><DollarSign size={24} /></div>
                  <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Receita Total</span>
                </div>
                <p className="text-3xl font-black text-white">0.00 <span className="text-sm text-zinc-500 font-medium">MZN</span></p>
                <div className="mt-4 flex items-center gap-1 text-green-500 text-xs font-bold">
                  <TrendingUp size={12} /> <span>+0% este mês</span>
                </div>
              </div>

              <div className="bg-zinc-900/40 p-6 rounded-[2rem] border border-zinc-800 backdrop-blur-md hover:border-red-600/50 transition-all group">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-green-500/10 rounded-2xl text-green-500 group-hover:scale-110 transition-transform"><CheckCircle2 size={24} /></div>
                  <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Vendas Sucedidas</span>
                </div>
                <p className="text-3xl font-black text-white">0</p>
                <div className="mt-4 flex items-center gap-1 text-green-500 text-xs font-bold">
                  <TrendingUp size={12} /> <span>Taxa de conversão: 0%</span>
                </div>
              </div>

              <div className="bg-zinc-900/40 p-6 rounded-[2rem] border border-zinc-800 backdrop-blur-md hover:border-red-600/50 transition-all group">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-orange-500/10 rounded-2xl text-orange-500 group-hover:scale-110 transition-transform"><Clock size={24} /></div>
                  <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Vendas Pendentes</span>
                </div>
                <p className="text-3xl font-black text-white">0</p>
                <div className="mt-4 flex items-center gap-1 text-zinc-500 text-xs font-bold">
                  <span>Aguardando pagamento</span>
                </div>
              </div>

              <div className="bg-zinc-900/40 p-6 rounded-[2rem] border border-zinc-800 backdrop-blur-md hover:border-red-600/50 transition-all group">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-blue-500/10 rounded-2xl text-blue-500 group-hover:scale-110 transition-transform"><Package size={24} /></div>
                  <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Ticket Médio</span>
                </div>
                <p className="text-3xl font-black text-white">0.00 <span className="text-sm text-zinc-500 font-medium">MZN</span></p>
                <div className="mt-4 flex items-center gap-1 text-zinc-500 text-xs font-bold">
                  <span>Média por transação</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-zinc-900/30 p-8 rounded-[2.5rem] border border-zinc-800 h-80 flex flex-col items-center justify-center text-center group hover:border-red-600/50 transition-all relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-red-600/5 to-transparent pointer-events-none"></div>
                <div className="w-20 h-20 bg-zinc-800 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500 shadow-2xl shadow-black">
                  <LayoutDashboard className="text-zinc-600" size={32} />
                </div>
                <p className="font-black text-zinc-500 uppercase tracking-widest text-lg">Análise de Performance</p>
                <p className="text-zinc-600 text-sm mt-2 max-w-xs">Os dados de conversão e volume de vendas serão plotados aqui assim que houver atividade.</p>
              </div>
              <div className="bg-zinc-900/50 p-8 rounded-[2.5rem] border border-zinc-800 backdrop-blur-sm">
                <h3 className="font-black mb-8 text-zinc-400 uppercase text-xs tracking-widest flex items-center gap-2">
                  <div className="w-1 h-4 bg-red-600 rounded-full"></div> Carteiras Ativas
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between p-5 bg-black/60 rounded-2xl border border-zinc-800 hover:border-zinc-700 transition-all group">
                    <span className="font-bold text-zinc-400 group-hover:text-white transition-colors">M-Pesa</span> 
                    <span className="font-black text-white">0.00 MZN</span>
                  </div>
                  <div className="flex justify-between p-5 bg-black/60 rounded-2xl border border-zinc-800 hover:border-zinc-700 transition-all group">
                    <span className="font-bold text-zinc-400 group-hover:text-white transition-colors">e-Mola</span> 
                    <span className="font-black text-white">0.00 MZN</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

        {activeTab === 'products' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-black tracking-tight text-white">Produtos</h1>
                <p className="text-zinc-500 font-medium">Gerencie seus planos e links de pagamento.</p>
              </div>
              <button 
                onClick={addProduct}
                className="bg-red-600 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-red-700 transition-all shadow-lg shadow-red-600/30 active:scale-95"
              >
                <Plus size={20} /> Criar Produto
              </button>
            </div>

            <div className="bg-zinc-900/40 p-8 rounded-[2.5rem] border border-zinc-800 backdrop-blur-xl shadow-2xl">
              <h3 className="text-zinc-400 font-bold mb-6 text-xs uppercase tracking-widest flex items-center gap-2">
                <div className="w-2 h-2 bg-red-600 rounded-full"></div> Novo Produto
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-zinc-500 uppercase ml-1 tracking-wider">Nome do Plano</label>
                  <input className="w-full bg-black/50 border border-zinc-800 p-4 rounded-2xl text-white outline-none focus:border-red-600 focus:ring-4 focus:ring-red-600/10 transition-all placeholder:text-zinc-700" placeholder="Ex: Plano Diamante" value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-zinc-500 uppercase ml-1 tracking-wider">Preço (MZN)</label>
                  <input className="w-full bg-black/50 border border-zinc-800 p-4 rounded-2xl text-white outline-none focus:border-red-600 focus:ring-4 focus:ring-red-600/10 transition-all placeholder:text-zinc-700" placeholder="247" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-zinc-500 uppercase ml-1 tracking-wider">Número Destino</label>
                  <input className="w-full bg-black/50 border border-zinc-800 p-4 rounded-2xl text-white outline-none focus:border-red-600 focus:ring-4 focus:ring-red-600/10 transition-all placeholder:text-zinc-700" placeholder="84XXXXXXX" value={newProduct.destination} onChange={e => setNewProduct({...newProduct, destination: e.target.value})} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {products.map(p => (
                <div key={p.id} className="bg-zinc-900/30 p-8 rounded-[2.5rem] border border-zinc-800 hover:border-red-600/50 transition-all group relative overflow-hidden shadow-xl">
                  <div className="absolute top-0 right-0 p-6">
                    <span className="bg-green-500/10 text-green-500 text-[10px] px-3 py-1 rounded-full font-black uppercase border border-green-500/20">Ativo</span>
                  </div>
                  <div className="bg-gradient-to-br from-red-600 to-red-900 aspect-square w-20 h-20 rounded-3xl mb-6 flex items-center justify-center text-white font-black text-3xl shadow-2xl shadow-red-600/40 group-hover:rotate-6 transition-transform duration-300">
                    {p.name.charAt(0)}
                  </div>
                  <h4 className="font-black text-2xl text-white mb-1">{p.name}</h4>
                  <p className="text-zinc-500 font-bold text-xl mb-8">{p.price} <span className="text-sm font-medium">MZN</span></p>
                  <div className="flex gap-3">
                    <button onClick={() => {
                      navigator.clipboard.writeText(`https://guana7.com/checkout/${p.id}`);
                      alert('Link de checkout copiado!');
                    }} className="flex-1 bg-white text-black p-4 rounded-2xl text-sm font-black hover:bg-zinc-200 transition-all active:scale-95">Copiar Link</button>
                    <button onClick={() => deleteProduct(p.id)} className="bg-zinc-800 p-4 rounded-2xl text-red-500 hover:bg-red-600 hover:text-white transition-all active:scale-95"><Trash2 size={20}/></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'sales' && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-black tracking-tight text-white">Vendas Detalhadas</h1>
                <p className="text-zinc-500 font-medium">Histórico completo de transações e conversões.</p>
              </div>
              <button className="bg-red-600 text-white px-6 py-3 rounded-2xl font-bold text-sm hover:bg-red-700 transition-all shadow-lg shadow-red-600/30 active:scale-95 flex items-center gap-2">
                <ExternalLink size={16} /> Exportar Relatório
              </button>
            </div>
            
            <div className="bg-zinc-900/50 p-4 rounded-3xl border border-zinc-800 flex flex-wrap gap-4 items-center backdrop-blur-sm">
              <div className="relative flex-1 min-w-[250px]">
                <Search className="absolute left-4 top-3.5 text-zinc-500" size={18} />
                <input className="w-full bg-black border border-zinc-700 pl-11 p-3 rounded-xl text-sm outline-none focus:border-red-600 transition-all placeholder:text-zinc-600" placeholder="Pesquisar por ID, Cliente ou Produto..." />
              </div>
              <div className="flex gap-3">
                <button className="bg-black border border-zinc-700 px-4 py-3 rounded-xl flex items-center gap-2 text-sm text-zinc-400 hover:text-white hover:border-zinc-500 transition-all font-medium"><Filter size={16}/> Produto</button>
                <button className="bg-black border border-zinc-700 px-4 py-3 rounded-xl flex items-center gap-2 text-sm text-zinc-400 hover:text-white hover:border-zinc-500 transition-all font-medium"><Filter size={16}/> Status</button>
              </div>
              <button className="bg-zinc-800 px-6 py-3 rounded-xl text-sm font-bold hover:bg-zinc-700 transition-all text-white">Sincronizar</button>
            </div>
    
            <div className="bg-zinc-900/30 rounded-[2.5rem] border border-zinc-800 overflow-hidden backdrop-blur-sm shadow-2xl">
              <table className="w-full text-left border-collapse">
                <thead className="bg-zinc-800/50 text-zinc-500 text-[10px] uppercase font-black tracking-widest">
                  <tr>
                    <th className="p-6 font-semibold">ID Transação</th>
                    <th className="p-6 font-semibold">Data/Hora</th>
                    <th className="p-6 font-semibold">Status</th>
                    <th className="p-6 font-semibold">Valor</th>
                    <th className="p-6 font-semibold">Cliente</th>
                    <th className="p-6 font-semibold">Produto</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {sales.length === 0 ? (
                    <tr><td colSpan="6" className="p-20 text-center text-zinc-600 font-medium italic">Nenhuma transação registrada neste período.</td></tr>
                  ) : (
                    sales.map(s => (
                      <tr key={s.id} className="border-t border-zinc-800/50 hover:bg-zinc-800/40 transition-colors group">
                        <td className="p-6 font-mono text-xs text-zinc-400 group-hover:text-zinc-200">{s.id}</td>
                        <td className="p-6 text-zinc-300">{s.date}</td>
                        <td className="p-6">
                          <span className={`px-3 py-1 rounded-full font-bold uppercase text-[10px] border ${
                            s.status === 'success' ? 'bg-green-500/10 text-green-500 border-green-500/20' : 
                            s.status === 'pending' ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' : 
                            'bg-red-500/10 text-red-500 border-red-500/20'
                          }`}>
                            {s.status === 'success' ? 'Sucedida' : s.status === 'pending' ? 'Pendente' : 'Falhou'}
                          </span>
                        </td>
                        <td className="p-6 font-black text-white">{s.amount} <span className="text-[10px] text-zinc-500">MZN</span></td>
                        <td className="p-6 text-zinc-400 font-medium">{s.phone}</td>
                        <td className="p-6 text-zinc-300 font-medium">{s.product}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold">Definições de API</h1>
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

        {activeTab === 'integrations' && <div className="text-zinc-500">Configurações de Integração ( Dark Mode )</div>}
        {activeTab === 'cloudphones' && <div className="text-zinc-500">Gestão de CloudPhones ( Dark Mode )</div>}
      </main>
    </div>
  );
};

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [settings, setSettings] = useState({ vmosAk: '', vmosSk: '' });
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginScreen onAuth={setIsAuthenticated} />} />
        <Route 
          path="/dashboard" 
          element={isAuthenticated ? <AdminDashboard settings={settings} setSettings={setSettings} products={products} setProducts={setProducts} sales={sales} /> : <Navigate to="/login" />} 
        />
        <Route path="/checkout/:id" element={<CheckoutPage />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
};

const CheckoutPage = () => {
  const { id } = useParams();
  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-6 font-sans">
      <div className="max-w-md w-full bg-zinc-900 border border-zinc-800 rounded-[32px] p-10 text-center shadow-2xl">
        <div className="w-20 h-20 bg-red-600 rounded-3xl mx-auto mb-6 flex items-center justify-center shadow-lg shadow-red-600/30">
          <ShoppingCart size={40} />
        </div>
        <h1 className="text-3xl font-black mb-2">Finalizar Pagamento</h1>
        <p className="text-zinc-500 mb-8">Produto ID: <span className="text-white font-mono">{id}</span></p>
        <div className="space-y-4">
          <div className="bg-black p-6 rounded-2xl border border-zinc-800 text-left">
            <p className="text-zinc-500 text-xs uppercase font-bold mb-1">Valor a pagar</p>
            <p className="text-2xl font-black">247.00 MZN</p>
          </div>
          <button className="w-full bg-red-600 py-4 rounded-2xl font-bold text-lg hover:bg-red-700 transition-all shadow-xl shadow-red-600/20">
            Pagar Agora
          </button>
        </div>
      </div>
    </div>
  );
};

export default App;
