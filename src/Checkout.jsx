import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Package, ShieldCheck } from 'lucide-react';
import { supabase } from './lib/supabase';

const money = value => new Intl.NumberFormat('pt-MZ', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
}).format(Number(value) || 0);

export default function Checkout() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [status, setStatus] = useState('loading');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      setStatus('loading');
      setErrorMessage('');
      setProduct(null);

      if (!id) {
        setStatus('not-found');
        return;
      }

      const { data, error } = await supabase
        .from('products')
        .select('id,name,price,destination,status')
        .eq('id', id)
        .maybeSingle();

      if (!active) return;

      if (error) {
        console.error('Erro ao consultar produto:', error);
        setErrorMessage(error.message || 'Erro ao consultar a base de dados.');
        setStatus('error');
        return;
      }

      if (!data) {
        setStatus('not-found');
        return;
      }

      if (String(data.status || '').toLowerCase() !== 'active') {
        setStatus('inactive');
        return;
      }

      setProduct(data);
      setStatus('ready');
    }

    loadProduct();
    return () => { active = false; };
  }, [id]);

  return (
    <main style={{
      minHeight: '100vh', background: '#0b0b0d', color: '#fff',
      display: 'grid', placeItems: 'center', padding: 20,
      fontFamily: 'Arial, sans-serif'
    }}>
      <section style={{
        width: '100%', maxWidth: 440, boxSizing: 'border-box',
        background: '#171719', border: '1px solid #303034',
        borderRadius: 20, padding: 28
      }}>
        <div style={{ color: '#ed354b', marginBottom: 18 }}><Package size={30} /></div>
        <div style={{ color: '#ed354b', fontSize: 11, fontWeight: 700, letterSpacing: 2 }}>
          GUANABLACK CHECKOUT
        </div>
        <h1 style={{ margin: '10px 0 22px' }}>Finalizar pedido</h1>

        {status === 'loading' && <p>A carregar produto...</p>}
        {status === 'not-found' && <p>Produto não encontrado. Confirma se o link de checkout está correcto.</p>}
        {status === 'inactive' && <p>Este produto está actualmente indisponível.</p>}
        {status === 'error' && (
          <div style={{ background: '#332323', color: '#ffb5b5', padding: 14, borderRadius: 10 }}>
            <AlertCircle size={17} />
            <p>Não foi possível carregar o produto.</p>
            <small>{errorMessage}</small>
          </div>
        )}

        {status === 'ready' && product && (
          <>
            <div style={{ background: '#222225', padding: 18, borderRadius: 12 }}>
              <div style={{ color: '#aaa', fontSize: 11, marginBottom: 8 }}>PRODUTO</div>
              <strong>{product.name}</strong>
              <div style={{ color: '#aaa', fontSize: 12, marginTop: 8 }}>
                Referência: {product.id}
              </div>
            </div>
            <div style={{
              display: 'flex', justifyContent: 'space-between',
              borderTop: '1px solid #333', marginTop: 22, paddingTop: 18
            }}>
              <strong>Total</strong>
              <strong style={{ color: '#ed354b' }}>{money(product.price)} MZN</strong>
            </div>
            <div style={{
              background: '#29251c', color: '#f1d28b', padding: 14,
              borderRadius: 10, marginTop: 22, fontSize: 13
            }}>
              <AlertCircle size={16} />
              <p>O pagamento ainda não está configurado. Nenhum pagamento foi iniciado ou confirmado.</p>
            </div>
          </>
        )}

        <Link to="/login" style={{
          display: 'flex', gap: 8, alignItems: 'center', color: '#fff',
          marginTop: 24, textDecoration: 'none'
        }}>
          <ArrowLeft size={16} /> Voltar
        </Link>
        <p style={{ color: '#888', fontSize: 11, marginTop: 22 }}>
          <ShieldCheck size={13} /> Nunca introduzas PIN ou códigos OTP nesta página.
        </p>
      </section>
    </main>
  );
}
