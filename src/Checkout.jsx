import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from './lib/supabase';

const money = value => new Intl.NumberFormat('pt-MZ', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
}).format(Number(value) || 0);

export default function Checkout() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [phone, setPhone] = useState('');

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      setLoading(true);
      const { data, error } = await supabase
        .from('products')
        .select('id,name,price,destination,status')
        .eq('id', id)
        .maybeSingle();

      if (!active) return;
      if (error || !data || String(data.status || '').toLowerCase() !== 'active') {
        setProduct(null);
      } else {
        setProduct(data);
      }
      setLoading(false);
    }

    loadProduct();
    return () => { active = false; };
  }, [id]);

  return (
    <main style={{
      minHeight: '100vh', background: '#f4f4f4', color: '#222',
      display: 'flex', justifyContent: 'center', alignItems: 'center',
      padding: 20, fontFamily: 'Arial, sans-serif'
    }}>
      <section style={{
        width: '100%', maxWidth: 420, background: '#fff',
        borderRadius: 18, padding: 26, boxSizing: 'border-box',
        boxShadow: '0 8px 30px rgba(0,0,0,.08)'
      }}>
        <header style={{ textAlign: 'center', marginBottom: 26 }}>
          <div style={{ color: '#ff6600', fontSize: 30, fontWeight: 800 }}>e-Mola</div>
          <div style={{ color: '#777', fontSize: 13 }}>Meu cell, minha mola</div>
        </header>

        {loading ? (
          <p style={{ textAlign: 'center' }}>A carregar...</p>
        ) : !product ? (
          <p style={{ textAlign: 'center' }}>Não foi possível carregar este produto.</p>
        ) : (
          <>
            <h2 style={{ fontSize: 20, marginBottom: 8 }}>{product.name}</h2>
            <div style={{
              background: '#fff4eb', borderRadius: 12, padding: 16,
              display: 'flex', justifyContent: 'space-between',
              alignItems: 'center', marginBottom: 22
            }}>
              <span style={{ color: '#555' }}>Total a pagar</span>
              <strong style={{ color: '#ff6600', fontSize: 22 }}>
                {money(product.price)} MT
              </strong>
            </div>

            <label style={{ display: 'block', fontWeight: 600, marginBottom: 8 }}>
              Número de telefone
            </label>
            <input
              type="tel"
              value={phone}
              onChange={event => setPhone(event.target.value)}
              placeholder="84xxxxxxx"
              style={{
                width: '100%', boxSizing: 'border-box', padding: 14,
                border: '1px solid #ddd', borderRadius: 10, fontSize: 16
              }}
            />

            <button
              type="button"
              disabled
              style={{
                width: '100%', marginTop: 18, padding: 15,
                border: 0, borderRadius: 10, background: '#ff6600',
                color: '#fff', fontSize: 16, fontWeight: 700,
                opacity: .55, cursor: 'not-allowed'
              }}
            >
              Continuar
            </button>

            <p style={{
              marginTop: 16, color: '#777', fontSize: 12,
              lineHeight: 1.5, textAlign: 'center'
            }}>
              O pagamento ainda não está configurado. Não introduzas PIN,
              OTP ou códigos de segurança nesta página.
            </p>
          </>
        )}
      </section>
    </main>
  );
}
