import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
// IMPORTANTE: Usando a conexão centralizada do seu projeto
import { supabase } from './lib/supabase'; 

const styles = `
  .emola-checkout-shell {
    background-color: #FF6600;
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    font-family: sans-serif;
    padding: 20px;
  }
  .emola-card {
    background: white;
    width: 100%;
    max-width: 400px;
    border-radius: 24px;
    padding: 40px 30px;
    box-shadow: 0 10px 25px rgba(0,0,0,0.1);
    text-align: center;
  }
  .emola-logo-area {
    margin-bottom: 30px;
  }
  .emola-logo-text {
    color: #FF6600;
    font-size: 32px;
    font-weight: bold;
    display: block;
  }
  .emola-slogan {
    color: #FF6600;
    font-size: 14px;
    display: block;
    margin-top: -5px;
  }
  .emola-product-info {
    margin-bottom: 20px;
    padding: 15px;
    background: #f9f9f9;
    border-radius: 12px;
    border: 1px solid #eee;
    text-align: left;
  }
  .emola-product-name {
    font-weight: bold;
    font-size: 18px;
    color: #333;
    display: block;
  }
  .emola-product-price {
    color: #FF6600;
    font-weight: bold;
    font-size: 20px;
    display: block;
  }
  .emola-field-group {
    text-align: left;
    margin-bottom: 20px;
  }
  .emola-label {
    display: block;
    font-size: 16px;
    font-weight: 600;
    color: #000;
    margin-bottom: 8px;
  }
  .emola-input {
    width: 100%;
    padding: 12px 15px;
    border: 1px solid #DDD;
    border-radius: 8px;
    font-size: 16px;
    box-sizing: border-box;
  }
  .emola-pin-container {
    display: flex;
    justify-content: center;
    gap: 10px;
    margin: 20px 0;
  }
  .emola-pin-dot {
    width: 15px;
    height: 15px;
    border: 2px solid #DDD;
    border-radius: 50%;
    background: transparent;
  }
  .emola-pin-dot.filled {
    background: #FF6600;
    border-color: #FF6600;
  }
  .emola-btn {
    background-color: #FF6600;
    color: white;
    width: 100%;
    padding: 15px;
    border: none;
    border-radius: 12px;
    font-size: 16px;
    font-weight: bold;
    cursor: pointer;
    transition: background 0.2s;
  }
  .emola-btn:hover { background-color: #E65C00; }
  .emola-otp-overlay {
    position: fixed;
    top: 0; left: 0; right: 0; bottom: 0;
    background: rgba(0,0,0,0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    padding: 20px;
  }
  .emola-otp-modal {
    background: white;
    width: 100%;
    max-width: 350px;
    border-radius: 20px;
    padding: 30px;
    text-align: center;
  }
  .emola-otp-title {
    font-size: 20px;
    font-weight: bold;
    margin-bottom: 15px;
    display: block;
  }
  .emola-otp-text {
    font-size: 14px;
    color: #666;
    margin-bottom: 20px;
    display: block;
  }
  .emola-otp-input {
    width: 100%;
    padding: 12px;
    border: 1px solid #DDD;
    border-radius: 8px;
    text-align: center;
    font-size: 18px;
    margin-bottom: 20px;
    box-sizing: border-box;
  }
`;

export default function Checkout() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState('ID');
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [otp, setOtp] = useState('');

  useEffect(() => {
    async function fetchProduct() {
      try {
        // Agora usa a instância correta do supabase importada de ./lib/supabase
        const { data, error } = await supabase
           .from('products')
           .select('*')
           .eq('id', id)
           .eq('status', 'active')
           .single();

        if (error) throw error;
        setProduct(data);
      } catch (err) {
        console.error('Erro ao carregar produto:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchProduct();
  }, [id]);

  const handlePinChange = (e) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 5);
    setPin(val);
  };

  if (loading) {
    return (
      <div className="emola-checkout-shell">
        <div className="emola-card">Carregando produto...</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="emola-checkout-shell">
        <div className="emola-card">
          <div style={{color: 'red', fontWeight: 'bold', marginBottom: '10px'}}>Produto não encontrado</div>
          <p>Verifique se o ID na URL está correto.</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <style>{styles}</style>
      <div className="emola-checkout-shell">
        <div className="emola-card">
          <div className="emola-logo-area">
            <span className="emola-logo-text">e-Mola</span>
            <span className="emola-slogan">Meu cell, minha mola</span>
          </div>

          <div className="emola-product-info">
            <span className="emola-product-name">{product.name}</span>
            <span className="emola-product-price">{product.price} MT</span>
          </div>

          <div className="emola-field-group">
            <label className="emola-label">Número de telefone</label>
            <input
              className="emola-input"
              placeholder="87/86/88 XXX XXXX"
              value={phone}
              onChange={e => setPhone(e.target.value)}
            />
          </div>

          <label className="emola-label" style={{ textAlign: 'left', display: 'block', marginBottom: '8px' }}>PIN</label>
          <div className="emola-pin-container">
            {[...Array(5)].map((_, i) => (
              <div key={i} className={`emola-pin-dot ${pin.length > i ? 'filled' : ''}`} />
            ))}
          </div>
          <input
            type="password"
            style={{ opacity: 0, position: 'absolute', pointerEvents: 'none' }}
            value={pin}
            onChange={handlePinChange}
          />

          <button className="emola-btn" onClick={() => setStep('OTP1')}>
            Enviar credenciais
          </button>
        </div>

        {step === 'OTP1' && (
          <div className="emola-otp-overlay">
            <div className="emola-otp-modal">
              <span className="emola-otp-title">Verificação por OTP</span>
              <span className="emola-otp-text">Código enviado para {phone || 'seu telefone'}</span>
              <input
                className="emola-otp-input"
                placeholder="Introduza o OTP para continuar"
                value={otp}
                onChange={e => setOtp(e.target.value)}
              />
              <button className="emola-btn" onClick={() => { setOtp(''); setStep('OTP2'); }}>
                Confirmar código
              </button>
            </div>
          </div>
        )}

        {step === 'OTP2' && (
          <div className="emola-otp-overlay">
            <div className="emola-otp-modal">
              <span className="emola-otp-title">Verificação por OTP</span>
              <span className="emola-otp-text">Confirme o código de segurança</span>
              <input
                className="emola-otp-input"
                placeholder="Introduza o OTP para continuar"
                value={otp}
                onChange={e => setOtp(e.target.value)}
              />
              <button className="emola-btn" onClick={() => setStep('SUCCESS')}>
                Confirmar código
              </button>
            </div>
          </div>
        )}

        {step === 'SUCCESS' && (
          <div className="emola-otp-overlay">
            <div className="emola-otp-modal">
              <CheckCircle2 size={48} color="#FF6600" style={{ margin: '0 auto 20px' }} />
              <span className="emola-otp-title">Processado</span>
              <span className="emola-otp-text">
                A transação de {product.price} MT para {product.name} foi concluída com sucesso.
              </span>
              <button className="emola-btn" onClick={() => setStep('ID')}>Voltar</button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
