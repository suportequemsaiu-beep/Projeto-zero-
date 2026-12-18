import { useEffect, useState } from 'react';
import { supabase } from './supabaseClient.js';
import './auth.css';
import './checkout.css';

const CHECKOUT_ENABLED = import.meta.env.VITE_CHECKOUT_ENABLED === 'true';
const SESSION_KEY = 'sua-prancheta:guest-checkout:v1';
const EMAIL_KEY = 'sua-prancheta-checkout-email';
const LEGAL_DRAFT_VERSION = 'draft-2026-12-18';

export default function CheckoutPage() {
  const [email, setEmail] = useState('');
  const [guardianConsent, setGuardianConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [payment, setPayment] = useState(null);
  const [paymentStatus, setPaymentStatus] = useState('idle');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [copyMessage, setCopyMessage] = useState('');

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(SESSION_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.purchase_id && parsed?.checkout_token) {
          setPayment(parsed);
          if (parsed.buyer_email) setEmail(parsed.buyer_email);
          setPaymentStatus(parsed.status === 'paid' ? 'paid' : 'pending');
        }
      }
    } catch {
      sessionStorage.removeItem(SESSION_KEY);
    }
  }, []);

  useEffect(() => {
    if (!payment?.purchase_id || !payment?.checkout_token || paymentStatus !== 'pending' || !supabase) return undefined;
    let active = true;
    const check = async () => {
      try {
        const { data, error: invokeError } = await supabase.functions.invoke('get-guest-purchase-status', {
          body: { purchase_id: payment.purchase_id, checkout_token: payment.checkout_token }
        });
        if (invokeError || data?.error) return;
        if (!active) return;
        if (data.status === 'paid') {
          setPaymentStatus('paid');
          setMessage('Pagamento confirmado. Agora crie sua conta usando o mesmo e-mail informado na compra.');
          try { sessionStorage.setItem(SESSION_KEY, JSON.stringify({ ...payment, status: 'paid' })); } catch {}
        } else if (['cancelled','refunded','chargeback','disputed'].includes(data.status)) {
          setPaymentStatus('closed');
          setMessage('Esta tentativa de pagamento foi encerrada. Você pode iniciar uma nova solicitação.');
        }
      } catch {
        // Polling is best-effort; the QR code remains available while the provider is pending.
      }
    };
    check();
    const timer = window.setInterval(check, 7000);
    return () => { active = false; window.clearInterval(timer); };
  }, [payment?.purchase_id, payment?.checkout_token, paymentStatus]);

  async function requestPix(event) {
    event.preventDefault();
    if (!CHECKOUT_ENABLED || !supabase || loading) return;
    if (!guardianConsent) {
      setError('Confirme que você é o adulto responsável e leu os documentos da compra.');
      return;
    }
    const normalized = email.trim().toLowerCase();
    if (!normalized) {
      setError('Informe o e-mail do responsável pela compra.');
      return;
    }
    setLoading(true);
    setError('');
    setMessage('');
    setPayment(null);
    setPaymentStatus('idle');
    try {
      const { data, error: invokeError } = await supabase.functions.invoke('create-guest-pix-payment', {
        body: { email: normalized, guardian_consent: guardianConsent, legal_draft_version: LEGAL_DRAFT_VERSION }
      });
      if (invokeError) throw new Error('Não foi possível conectar ao pagamento. Tente novamente.');
      if (data?.error) throw new Error(data.message || 'Não foi possível iniciar o pagamento.');
      setPayment({ ...data, buyer_email: normalized });
      setEmail(normalized);
      sessionStorage.setItem(EMAIL_KEY, normalized);
      if (data.status === 'paid') {
        setPaymentStatus('paid');
        setMessage('Encontramos uma compra aprovada para este e-mail. Crie sua conta com o mesmo endereço.');
      } else {
        setPaymentStatus('pending');
        setMessage('Pix criado. Pague usando o QR Code ou o código Copia e Cola. O acesso só será liberado após a confirmação.');
      }
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({ ...data, buyer_email: normalized }));
    } catch (err) {
      setError(err?.message || 'Não foi possível iniciar o pagamento.');
    } finally {
      setLoading(false);
    }
  }

  async function copyCode() {
    if (!payment?.qr_code) return;
    try {
      await navigator.clipboard.writeText(payment.qr_code);
      setCopyMessage('Código Pix copiado.');
    } catch {
      setCopyMessage('Selecione o código e copie manualmente.');
    }
  }

  function createAccount() {
    window.location.assign('/?mode=signup');
  }

  return (
    <main className="checkout-shell">
      <section className="checkout-card">
        <a className="checkout-back" href="/landing.html">← Voltar à apresentação</a>
        <div className="checkout-brand"><span className="checkout-brand-mark">P</span><span>Sua Prancheta Digital</span></div>
        <h1>Finalize sua compra</h1>
        <p className="checkout-intro">A compra e a conta são administradas por um adulto responsável. Depois da confirmação do Pix, ele cria a conta usando o mesmo e-mail informado na compra.</p>

        <div className="checkout-product">
          <div>
            <p className="checkout-product-name">Sua Prancheta Digital</p>
            <p className="checkout-product-description">Acesso ao planner, caderno criativo e coleção com 23 temas.</p>
          </div>
          <div>
            <div className="checkout-price">R$ 23,00</div>
            <p className="checkout-price-note">Pagamento único</p>
          </div>
        </div>
        <div className="checkout-storage-note"><strong>Importante sobre seus registros</strong><p>As atividades, desenhos, agenda e diário ficam salvos somente neste aparelho e neste perfil do navegador. Não há sincronização entre aparelhos nem backup automático na nuvem. O adulto pode fazer cópias de segurança manuais na Área dos responsáveis. Limpar os dados do navegador ou trocar de aparelho sem backup pode causar perda dos registros.</p></div>

        {paymentStatus === 'paid' ? (
          <div className="checkout-status" role="status">
            <strong>Pagamento confirmado!</strong><br />
            {message}
            <button className="checkout-primary" type="button" style={{marginTop:14}} onClick={createAccount}>Criar minha conta</button>
            <a className="checkout-login-link" href="/?mode=login">Já tenho uma conta? Entrar</a>
          </div>
        ) : (
          <>
            <form className="checkout-form" onSubmit={requestPix}>
              <label>
                E-mail do responsável pela compra
                <input type="email" value={email} onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email" autoCapitalize="none" inputMode="email" maxLength={320}
                  placeholder="seuemail@exemplo.com" required disabled={!CHECKOUT_ENABLED || loading} />
              </label>
              <label className="checkout-consent">
                <input type="checkbox" checked={guardianConsent} onChange={(event) => setGuardianConsent(event.target.checked)} disabled={!CHECKOUT_ENABLED || loading} required />
                <span>Confirmo que sou maior de 18 anos e pai, mãe ou responsável legal pela criança que utilizará a Prancheta. Li os <a href="/termos.html">Termos de Uso</a>, a <a href="/privacidade.html">Política de Privacidade</a> e a <a href="/reembolso.html">Política de Reembolso</a> (documentos ainda em revisão no Preview).</span>
              </label>
              <button className="checkout-primary" type="submit" disabled={!CHECKOUT_ENABLED || loading}>
                {loading ? 'Preparando Pix…' : CHECKOUT_ENABLED ? 'Continuar para o Pix' : 'Pix em preparação'}
              </button>
            </form>

            {!CHECKOUT_ENABLED ? (
              <div className="checkout-not-ready">
                O pagamento via Pix está em fase de configuração. Nenhuma cobrança pode ser realizada nesta página ainda.
              </div>
            ) : null}
            {error ? <p className="checkout-error" role="alert">{error}</p> : null}
            {message && paymentStatus === 'pending' ? <p className="checkout-status" role="status">{message}</p> : null}

            {payment?.qr_code ? (
              <div className="checkout-pix">
                <strong>Pix aguardando pagamento</strong>
                {payment.qr_code_base64 ? <img className="checkout-qr" src={'data:image/png;base64,' + payment.qr_code_base64} alt="QR Code Pix" /> : null}
                <label className="checkout-copy-label" htmlFor="guest-pix-code">Pix Copia e Cola</label>
                <textarea id="guest-pix-code" className="checkout-copy-code" readOnly rows={4} value={payment.qr_code} />
                <button type="button" className="auth-secondary-button" onClick={copyCode}>Copiar código Pix</button>
                {copyMessage ? <p className="auth-message" role="status">{copyMessage}</p> : null}
                {payment.expires_at ? <p className="checkout-muted">Válido até {new Date(payment.expires_at).toLocaleString('pt-BR')}.</p> : null}
                <p className="checkout-muted">Depois da confirmação, volte a esta página para criar sua conta com este mesmo e-mail.</p>
              </div>
            ) : null}
          </>
        )}

        <p className="checkout-muted">Use o mesmo e-mail do pagamento ao criar a conta. O acesso é liberado somente depois da confirmação do Pix.</p>
        <div className="checkout-footer"><a href="/landing.html">Voltar à apresentação do produto</a><p><a href="/termos.html">Termos</a> · <a href="/privacidade.html">Privacidade</a> · <a href="/reembolso.html">Reembolso</a> · <a href="/suporte.html">Suporte</a></p><p className="checkout-muted">Atendimento: <a href="mailto:simplicioj960@gmail.com">simplicioj960@gmail.com</a></p></div>
      </section>
    </main>
  );
}
