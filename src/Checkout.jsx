import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle2, Delete, Lock, MessageCircle, ShieldCheck } from 'lucide-react';
// IMPORTANTE: Usando a conexão centralizada do seu projeto
import { supabase } from './lib/supabase'; 

const PIN_LENGTH = 6;

const PIN_KEYS = [
  { key: '1', letters: '' },
  { key: '2', letters: 'ABC' },
  { key: '3', letters: 'DEF' },
  { key: '4', letters: 'GHI' },
  { key: '5', letters: 'JKL' },
  { key: '6', letters: 'MNO' },
  { key: '7', letters: 'PQRS' },
  { key: '8', letters: 'TUV' },
  { key: '9', letters: 'WXYZ' },
];

const formatPrice = (value) => {
  const n = Number(value);
  return Number.isNaN(n) ? `${value} MZN` : `${n.toFixed(2).replace('.', ',')} MZN`;
};

const formatPhoneDisplay = (digits) =>
  digits.startsWith('258') ? `+${digits}` : `+258 ${digits}`;

const styles = `
  .ck-shell {
    min-height: 100vh;
    background: linear-gradient(180deg, #FF7A15 0%, #FF6400 100%);
    font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  .ck-banner {
    width: 100%;
    text-align: center;
    padding: 14px 16px;
    color: #1F2937;
    font-weight: 700;
    font-size: 15px;
    box-sizing: border-box;
  }
  .ck-card {
    background: #fff;
    width: 100%;
    max-width: 430px;
    margin: 8px 16px 0;
    border-radius: 16px;
    padding: 20px;
    box-shadow: 0 10px 30px rgba(0,0,0,0.15);
    box-sizing: border-box;
  }
  .ck-product-head {
    display: flex;
    align-items: flex-start;
    gap: 12px;
  }
  .ck-thumb {
    width: 64px;
    height: 64px;
    border-radius: 12px;
    background: linear-gradient(135deg, #FFD9B3, #FFB273);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 28px;
    flex-shrink: 0;
  }
  .ck-product-info { flex: 1; min-width: 0; }
  .ck-product-name {
    font-size: 17px;
    font-weight: 700;
    color: #111827;
    line-height: 1.25;
  }
  .ck-product-emojis { font-size: 15px; margin-top: 4px; }
  .ck-product-price {
    font-size: 19px;
    font-weight: 800;
    color: #FF6A00;
    margin-top: 6px;
  }
  .ck-badge {
    border: 1px solid #D1D5DB;
    border-radius: 6px;
    color: #6B7280;
    font-size: 10px;
    font-weight: 600;
    padding: 3px 6px;
    background: #fff;
    flex-shrink: 0;
  }
  .ck-label {
    display: block;
    font-size: 14px;
    font-weight: 600;
    color: #111827;
    margin: 18px 0 8px;
  }
  .ck-required { color: #EF4444; }
  .ck-phone-group {
    display: flex;
    align-items: stretch;
    border: 1px solid #E5E7EB;
    border-radius: 10px;
    overflow: hidden;
    background: #fff;
  }
  .ck-phone-prefix {
    padding: 13px 14px;
    border-right: 1px solid #E5E7EB;
    color: #374151;
    font-weight: 600;
    font-size: 14px;
    background: #FAFAFA;
    white-space: nowrap;
  }
  .ck-phone-input {
    flex: 1;
    border: none;
    outline: none;
    padding: 13px 14px;
    font-size: 15px;
    color: #111827;
    min-width: 0;
  }
  .ck-secure-banner {
    margin-top: 14px;
    background: #FFF3E8;
    border-radius: 10px;
    padding: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    color: #FF6A00;
    font-weight: 600;
    font-size: 14px;
  }
  .ck-btn {
    margin-top: 16px;
    width: 100%;
    border: none;
    cursor: pointer;
    background: linear-gradient(180deg, #FF8A2A, #FF6A00);
    color: #fff;
    font-size: 17px;
    font-weight: 700;
    padding: 16px;
    border-radius: 14px;
    box-shadow: 0 6px 16px rgba(255,106,0,0.35);
    transition: filter .15s;
  }
  .ck-btn:hover { filter: brightness(1.05); }
  .ck-btn:disabled {
    background: linear-gradient(180deg, #FFB273, #FF9A4D);
    box-shadow: none;
    cursor: not-allowed;
  }
  .ck-error { color: #DC2626; font-size: 13px; margin-top: 8px; }
  .ck-info { color: #16A34A; font-size: 13px; margin-top: 8px; text-align: center; }
  .ck-otp-icon {
    width: 64px;
    height: 64px;
    border-radius: 50%;
    background: #FFE8D9;
    color: #FF6A00;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 20px auto 14px;
  }
  .ck-otp-title {
    font-size: 20px;
    font-weight: 700;
    color: #111827;
    text-align: center;
    margin: 0;
  }
  .ck-otp-sub {
    font-size: 14px;
    color: #6B7280;
    text-align: center;
    margin: 8px 0 0;
  }
  .ck-otp-phone {
    font-size: 16px;
    font-weight: 700;
    color: #111827;
    text-align: center;
    margin: 2px 0 0;
  }
  .ck-otp-input {
    width: 100%;
    box-sizing: border-box;
    border: 1px solid #E5E7EB;
    border-radius: 10px;
    padding: 14px 10px;
    text-align: center;
    font-size: 22px;
    letter-spacing: 12px;
    text-indent: 6px;
    color: #111827;
    outline: none;
  }
  .ck-otp-input:focus { border-color: #FF6A00; }
  .ck-otp-input::placeholder { color: #9CA3AF; letter-spacing: 12px; }
  .ck-links { margin-top: 6px; }
  .ck-link {
    display: block;
    width: 100%;
    text-align: center;
    background: none;
    border: none;
    cursor: pointer;
    font-size: 14px;
    padding: 8px 0;
  }
  .ck-link-primary { color: #C2570D; font-weight: 600; }
  .ck-link-secondary { color: #4B5563; }
  .ck-footer {
    display: flex;
    align-items: center;
    gap: 6px;
    justify-content: center;
    color: #fff;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: .4px;
    padding: 18px 16px 28px;
  }
  .ck-success-icon {
    display: flex;
    justify-content: center;
    margin: 24px 0 12px;
    color: #FF6A00;
  }
  .ck-pin-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.45);
    z-index: 40;
  }
  .ck-pin-sheet {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    margin: 0 auto;
    max-width: 480px;
    background: #fff;
    border-radius: 20px 20px 0 0;
    padding: 14px 20px 24px;
    z-index: 50;
    box-shadow: 0 -8px 30px rgba(0,0,0,0.2);
    font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
  }
  .ck-pin-handle {
    width: 40px;
    height: 4px;
    border-radius: 2px;
    background: #D1D5DB;
    margin: 0 auto 14px;
  }
  .ck-pin-lock {
    width: 56px;
    height: 56px;
    border-radius: 50%;
    background: #FFE8D9;
    color: #FF6A00;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 12px;
  }
  .ck-pin-title {
    font-size: 20px;
    font-weight: 800;
    color: #111827;
    text-align: center;
    margin: 0;
    letter-spacing: .3px;
  }
  .ck-pin-sub {
    font-size: 14px;
    color: #6B7280;
    text-align: center;
    margin: 6px 0 0;
  }
  .ck-pin-dots {
    display: flex;
    justify-content: center;
    gap: 14px;
    margin: 20px 0 22px;
  }
  .ck-pin-dot {
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: #E5E7EB;
    box-sizing: border-box;
  }
  .ck-pin-dot.active { background: #fff; border: 2px solid #FF6A00; }
  .ck-pin-dot.filled { background: #FF6A00; }
  .ck-keypad {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
  }
  .ck-key {
    background: #fff;
    border: none;
    border-radius: 12px;
    cursor: pointer;
    box-shadow: 0 1px 4px rgba(0,0,0,0.10);
    padding: 12px 0 10px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: 62px;
  }
  .ck-key:active { background: #FFF3E8; }
  .ck-key-digit {
    font-size: 22px;
    font-weight: 600;
    color: #111827;
    line-height: 1;
  }
  .ck-key-letters {
    font-size: 9px;
    color: #9CA3AF;
    letter-spacing: 1.5px;
    margin-top: 4px;
    font-weight: 600;
  }
  .ck-btn-pin { margin-top: 18px; }
  .ck-pin-cancel {
    display: block;
    width: 100%;
    text-align: center;
    background: none;
    border: none;
    color: #6B7280;
    font-size: 15px;
    margin-top: 12px;
    cursor: pointer;
    padding: 8px 0;
  }
`;

export default function Checkout() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState('PHONE');
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [otp1, setOtp1] = useState('');
  const [otp2, setOtp2] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [processing, setProcessing] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(9 * 60);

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

  useEffect(() => {
    const timer = setInterval(() => setSecondsLeft(s => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(timer);
  }, []);

  const priceLabel = product ? formatPrice(product.price) : '';
  const phoneDigits = phone.replace(/\D/g, '');
  const timeLabel = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(secondsLeft % 60).padStart(2, '0')}`;

  const pressPinKey = (key) => {
    setPin(prev => (key === 'back'
      ? prev.slice(0, -1)
      : (prev.length < PIN_LENGTH ? prev + key : prev)));
  };

  const handlePay = () => {
    if (phoneDigits.length < 8) {
      setError('Introduz um número eMola válido.');
      return;
    }
    setError('');
    setPin('');
    setStep('PIN');
  };

  const handlePinConfirm = async () => {
    if (pin.length !== PIN_LENGTH || processing) return;
    setProcessing(true);
    await new Promise(res => setTimeout(res, 800));
    setProcessing(false);
    setOtp1('');
    setOtp2('');
    setStep('OTP1');
  };

  const handlePinCancel = () => {
    setPin('');
    setStep('PHONE');
  };

  const handleOtp1Confirm = () => {
    if (otp1.replace(/\D/g, '').length !== 6) {
      setError('Introduz o código de 6 dígitos recebido por SMS.');
      return;
    }
    setError('');
    setStep('OTP2');
  };

  const handleResend = () => {
    setOtp1('');
    setInfo('Código reenviado por SMS.');
    window.setTimeout(() => setInfo(''), 3000);
  };

  const handleOtp2Confirm = () => {
    if (otp2.replace(/\D/g, '').length !== 6) {
      setError('Introduz o código de 6 dígitos recebido por SMS.');
      return;
    }
    setError('');
    setStep('SUCCESS');
  };

  const handleReset = () => {
    setPhone('');
    setPin('');
    setOtp1('');
    setOtp2('');
    setError('');
    setInfo('');
    setSecondsLeft(9 * 60);
    setStep('PHONE');
  };

  if (loading) {
    return (
      <>
        <style>{styles}</style>
        <div className="ck-shell">
          <div className="ck-card" style={{ textAlign: 'center', padding: '40px 20px' }}>
            Carregando produto...
          </div>
        </div>
      </>
    );
  }

  if (!product) {
    return (
      <>
        <style>{styles}</style>
        <div className="ck-shell">
          <div className="ck-card">
            <div style={{color: 'red', fontWeight: 'bold', marginBottom: '10px'}}>Produto não encontrado</div>
            <p>Verifique se o ID na URL está correto.</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{styles}</style>
      <div className="ck-shell">
        <div className="ck-banner">Aviso: Esta oferta expira em {timeLabel}</div>

        <div className="ck-card">
          <div className="ck-product-head">
            <div className="ck-thumb">🍆</div>
            <div className="ck-product-info">
              <div className="ck-product-name">{product.name}</div>
              <div className="ck-product-emojis">🍆🔞</div>
              <div className="ck-product-price">{priceLabel}</div>
            </div>
            <span className="ck-badge">MZ MZ</span>
          </div>

          {step === 'PHONE' && (
            <div>
              <label className="ck-label">Número eMola <span className="ck-required">*</span></label>
              <div className="ck-phone-group">
                <span className="ck-phone-prefix">MZ +258</span>
                <input
                  className="ck-phone-input"
                  inputMode="numeric"
                  placeholder="86/87 xxxxxxxx"
                  value={phone}
                  onChange={e => { setPhone(e.target.value.replace(/\D/g, '')); setError(''); }}
                />
              </div>
              {error && <div className="ck-error">{error}</div>}
              <div className="ck-secure-banner">
                <ShieldCheck size={16} /> Pagamento seguro
              </div>
              <button className="ck-btn" onClick={handlePay}>Pagar {priceLabel}</button>
            </div>
          )}

          {(step === 'OTP1' || step === 'OTP2') && (
            <div>
              <div className="ck-otp-icon"><MessageCircle size={26} /></div>
              <h2 className="ck-otp-title">
                {step === 'OTP1' ? 'Confirme o seu número' : 'Confirme o segundo código'}
              </h2>
              <p className="ck-otp-sub">
                {step === 'OTP1'
                  ? 'Enviámos um código SMS para'
                  : 'Enviámos um segundo código SMS para'}
              </p>
              <p className="ck-otp-phone">{formatPhoneDisplay(phoneDigits)}</p>

              <label className="ck-label">Código de acesso</label>
              <input
                className="ck-otp-input"
                inputMode="numeric"
                maxLength={6}
                placeholder="000000"
                value={step === 'OTP1' ? otp1 : otp2}
                onChange={e => {
                  const val = e.target.value.replace(/\D/g, '').slice(0, 6);
                  if (step === 'OTP1') setOtp1(val); else setOtp2(val);
                  setError('');
                }}
              />
              {error && <div className="ck-error">{error}</div>}
              {info && <div className="ck-info">{info}</div>}

              <button className="ck-btn" onClick={step === 'OTP1' ? handleOtp1Confirm : handleOtp2Confirm}>
                Confirmar acesso
              </button>

              <div className="ck-links">
                <button className="ck-link ck-link-primary" onClick={handleResend}>
                  Não recebeste? Reenviar código
                </button>
                <button className="ck-link ck-link-secondary" onClick={() => { setError(''); setStep('PHONE'); }}>
                  Usar outro número
                </button>
              </div>
            </div>
          )}

          {step === 'SUCCESS' && (
            <div>
              <div className="ck-success-icon"><CheckCircle2 size={44} /></div>
              <h2 className="ck-otp-title">Transação concluída</h2>
              <p className="ck-otp-sub">O teu pagamento de {priceLabel} foi confirmado. Obrigado!</p>
              <button className="ck-btn" onClick={handleReset}>Nova compra</button>
            </div>
          )}
        </div>

        <div className="ck-footer">
          <Lock size={13} /> TRANSACÃO 100% SEGURA E ENCRIPTADA
        </div>

        {step === 'PIN' && (
          <>
            <div className="ck-pin-overlay" />
            <div className="ck-pin-sheet">
              <div className="ck-pin-handle" />
              <div className="ck-pin-lock"><Lock size={22} /></div>
              <h3 className="ck-pin-title">O SEU PIN eMOLA</h3>
              <p className="ck-pin-sub">Insira o seu PIN para verificar a transação</p>

              <div className="ck-pin-dots">
                {Array.from({ length: PIN_LENGTH }).map((_, i) => (
                  <span
                    key={i}
                    className={`ck-pin-dot ${pin.length > i ? 'filled' : (pin.length === i ? 'active' : '')}`}
                  />
                ))}
              </div>

              <div className="ck-keypad">
                {PIN_KEYS.map(k => (
                  <button key={k.key} className="ck-key" onClick={() => pressPinKey(k.key)}>
                    <span className="ck-key-digit">{k.key}</span>
                    {k.letters && <span className="ck-key-letters">{k.letters}</span>}
                  </button>
                ))}
                <span className="ck-key-empty" aria-hidden="true" />
                <button className="ck-key" onClick={() => pressPinKey('0')}>
                  <span className="ck-key-digit">0</span>
                </button>
                <button className="ck-key" onClick={() => pressPinKey('back')} aria-label="Apagar">
                  <Delete size={22} color="#374151" />
                </button>
              </div>

              <button
                className="ck-btn ck-btn-pin"
                disabled={pin.length !== PIN_LENGTH || processing}
                onClick={handlePinConfirm}
              >
                {processing ? 'A confirmar…' : 'Confirmar'}
              </button>
              <button className="ck-pin-cancel" onClick={handlePinCancel}>Cancelar</button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
