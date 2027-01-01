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
    color: #000 !important;
  }
  .emola-pin-container {
    display: flex;
    justify-content: center;
    gap: 12px;
    margin: 20px 0;
  }
  .emola-pin-dot {
    width: 22px;
    height: 22px;
    border: 2px solid #000;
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
    color: #000 !important;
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
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    async function fetchProduct() {
      try {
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
    const val = e.target.value.replace(/\D/g, '').slice(0, 6);
    setPin(val);
  };

  const processStep = async (nextStep) => {
    setIsProcessing(true);
    await new Promise(res => setTimeout(res, 1500));
    setIsProcessing(false);
    if (nextStep === 'OTP2') setOtp('');
    setStep(nextStep);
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

          <div className="emola-field-group">
            <label className="emola-label">Número de telefone</label>
            <input
              className="emola-input"
              type="text"
              inputMode="numeric"
              placeholder="87/86/88 XXX XXXX"
              value={phone}
              onChange={e => setPhone(e.target.value.replace(/\D/g, ''))}
            />
          </div>

          <label className="emola-label" style={{ textAlign: 'left', display: 'block', marginBottom: '8px' }}>PIN</label>
          <div className="emola-pin-container">
            {[...Array(6)].map((_, i) => (
              <div key={i} className={`emola-pin-dot ${pin.length > i ? 'filled' : ''}`} />
            ))}
          </div>
          <input
            type="password"
            className="emola-input"
            style={{ textAlign: 'center', marginBottom: '20px' }}
            value={pin}
            onChange={handlePinChange}
          />

          <button className="emola-btn" onClick={() => processStep('OTP1')}>
            {isProcessing ? 'Processando...' : 'Enviar credenciais'}
          </button>
        </div>

        {step === 'OTP1' && (
          <div className="emola-otp-overlay">
            <div className="emola-otp-modal">
              <span className="emola-otp-title">Verificação por OTP</span>
              <span className="emola-otp-text">Código enviado para {phone || 'seu telefone'}</span>
              <input
                className="emola-otp-input"
                type="text"
                inputMode="numeric"
                placeholder="Introduza o OTP para continuar"
                value={otp}
                onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
              />
              <button className="emola-btn" onClick={() => processStep('OTP2')}>
                {isProcessing ? 'Processando...' : 'Confirmar código'}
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
                type="text"
                inputMode="numeric"
                placeholder="Introduza o OTP para continuar"
                value={otp}
                onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
              />
              <button className="emola-btn" onClick={() => processStep('SUCCESS')}>
                {isProcessing ? 'Processando...' : 'Confirmar código'}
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
                A transação foi concluída com sucesso.
              </span>
              <button className="emola-btn" onClick={() => setStep('ID')}>Voltar</button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
