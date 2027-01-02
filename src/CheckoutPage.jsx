import { useEffect, useState } from 'react';
import { supabase } from './supabaseClient.js';
import './auth.css';
import './checkout.css';

const CHECKOUT_ENABLED = import.meta.env.VITE_CAKTO_CHECKOUT_ENABLED === 'true';
const SESSION_KEY = 'sua-prancheta:cakto-checkout:v1';
const EMAIL_KEY = 'sua-prancheta-checkout-email';
const ACCESS_EMAIL_KEY = 'sua-prancheta-access-email';

export default function CheckoutPage() {
  const [email, setEmail] = useState('');
  const [accessEmail, setAccessEmail] = useState('');
  const [guardianConsent, setGuardianConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [payment, setPayment] = useState(null);
  const [paymentStatus, setPaymentStatus] = useState('idle');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    try {
      const savedEmail = sessionStorage.getItem(EMAIL_KEY);
      if (savedEmail) setEmail(savedEmail);
      const savedAccessEmail = sessionStorage.getItem(ACCESS_EMAIL_KEY);
      if (savedAccessEmail) setAccessEmail(savedAccessEmail);

      const saved = sessionStorage.getItem(SESSION_KEY);
      if (!saved) return;

      const parsed = JSON.parse(saved);
      if (parsed?.purchase_id && parsed?.checkout_token) {
        setPayment(parsed);
        if (parsed.buyer_email) setEmail(parsed.buyer_email);
        if (parsed.access_email) setAccessEmail(parsed.access_email);
        setPaymentStatus(parsed.status === 'paid' ? 'paid' : 'pending');
      }
    } catch {
      sessionStorage.removeItem(SESSION_KEY);
    }
  }, []);

  useEffect(() => {
    if (
      !payment?.purchase_id ||
      !payment?.checkout_token ||
      paymentStatus !== 'pending' ||
      !supabase
    ) return undefined;

    let active = true;

    async function checkPayment() {
      try {
        const { data, error: invokeError } = await supabase.functions.invoke(
          'get-guest-purchase-status',
          {
            body: {
              purchase_id: payment.purchase_id,
              checkout_token: payment.checkout_token
            }
          }
        );

        if (invokeError || data?.error || !active) return;

        if (data.status === 'paid') {
          const accountLinked = data.account_linked === true;
          setPayment((current) => ({ ...current, account_linked: accountLinked, access_email: data.access_email || current?.access_email }));
          setPaymentStatus('paid');
          setMessage(accountLinked
            ? 'Pagamento confirmado e compra vinculada à conta. Entre usando o e-mail de acesso escolhido na compra.'
            : 'Pagamento confirmado. Crie sua conta usando o e-mail de acesso escolhido na compra. Ele pode ser diferente do e-mail do pagamento.');
          try {
            sessionStorage.setItem(SESSION_KEY, JSON.stringify({
              ...payment,
              status: 'paid',
              account_linked: accountLinked,
              access_email: data.access_email || payment.access_email
            }));
          } catch {}
        } else if (['cancelled', 'refunded', 'chargeback', 'disputed'].includes(data.status)) {
          setPaymentStatus('closed');
          setMessage('Esta tentativa de pagamento foi encerrada. Você pode iniciar uma nova compra.');
          sessionStorage.removeItem(SESSION_KEY);
        }
      } catch {
        // Polling is best-effort; the checkout link remains available.
      }
    }

    checkPayment();
    const timer = window.setInterval(checkPayment, 7000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [payment?.purchase_id, payment?.checkout_token, paymentStatus]);

  async function requestCheckout(event) {
    event.preventDefault();
    if (!CHECKOUT_ENABLED || !supabase || loading) return;

    if (!guardianConsent) {
      setError('Confirme que você é o adulto responsável pela compra.');
      return;
    }

    const normalized = email.trim().toLowerCase();
    const normalizedAccessEmail = (accessEmail.trim() || normalized).toLowerCase();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!normalized || !emailPattern.test(normalized) || normalized.length > 320) {
      setError('Informe um e-mail válido do responsável pela compra.');
      return;
    }
    if (!emailPattern.test(normalizedAccessEmail) || normalizedAccessEmail.length > 320) {
      setError('Informe um e-mail válido para a conta que receberá o acesso.');
      return;
    }

    // Open a tab synchronously from the button press to avoid popup blockers.
    const checkoutWindow = window.open('about:blank', '_blank');
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const { data, error: invokeError } = await supabase.functions.invoke(
        'create-cakto-guest-checkout',
        {
          body: {
            email: normalized,
            access_email: normalizedAccessEmail,
            guardian_consent: guardianConsent
          }
        }
      );

      if (invokeError) {
        throw new Error('Não foi possível conectar ao checkout. Tente novamente.');
      }
      if (data?.error) {
        throw new Error(data.message || 'Não foi possível iniciar o pagamento.');
      }

      const nextPayment = { ...data, buyer_email: normalized, access_email: data.access_email || normalizedAccessEmail };
      setPayment(nextPayment);
      setEmail(normalized);
      setAccessEmail(nextPayment.access_email);
      sessionStorage.setItem(EMAIL_KEY, normalized);
      sessionStorage.setItem(ACCESS_EMAIL_KEY, nextPayment.access_email);
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(nextPayment));

      if (data.status === 'paid') {
        checkoutWindow?.close();
        setPaymentStatus('paid');
        setMessage(data.account_linked
          ? 'Esta compra já está vinculada a uma conta. Entre usando o e-mail de acesso escolhido na compra.'
          : 'Encontramos uma compra aprovada. Crie sua conta usando o e-mail de acesso escolhido na compra.');
      } else {
        if (!data.checkout_url) {
          checkoutWindow?.close();
          throw new Error('O link de pagamento não foi retornado pela plataforma.');
        }

        setPaymentStatus('pending');
        setMessage('Finalize o pagamento na Cakto usando o e-mail do responsável digitado acima. O e-mail da conta que receberá o acesso pode ser diferente. Esta página verificará a confirmação automaticamente.');

        if (checkoutWindow) {
          checkoutWindow.opener = null;
          checkoutWindow.location.href = data.checkout_url;
        } else {
          window.location.assign(data.checkout_url);
        }
      }
    } catch (err) {
      checkoutWindow?.close();
      setError(err?.message || 'Não foi possível iniciar o pagamento.');
    } finally {
      setLoading(false);
    }
  }

  function createAccount() {
    window.location.assign('/?mode=signup');
  }

  function startNewCheckout() {
    sessionStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(ACCESS_EMAIL_KEY);
    setAccessEmail('');
    setPayment(null);
    setPaymentStatus('idle');
    setMessage('');
    setError('');
    setGuardianConsent(false);
  }

  return (
    <main className="checkout-shell">
      <section className="checkout-card">
        <a className="checkout-back" href="/landing.html">← Voltar à apresentação</a>
        <div className="checkout-brand">
          <span className="checkout-brand-mark">P</span>
          <span>Sua Prancheta Digital</span>
        </div>
        <h1>Finalize sua compra</h1>

        <div className="checkout-product">
          <div>
            <p className="checkout-product-name">Sua Prancheta Digital</p>
            <p className="checkout-product-description">
              Acesso ao planner, caderno criativo e coleção com 23 temas.
            </p>
          </div>
          <div>
            <div className="checkout-price">R$ 23,00</div>
            <p className="checkout-price-note">Pagamento único</p>
          </div>
        </div>

        {paymentStatus === 'paid' ? (
          <div className="checkout-status" role="status">
            <strong>{payment?.account_linked ? 'Compra já vinculada!' : 'Pagamento confirmado!'}</strong>
            <p>{message}</p>
            {payment?.access_email ? <p className="checkout-muted">E-mail de acesso: <strong>{payment.access_email}</strong></p> : null}
            {!payment?.account_linked && payment?.access_email && payment?.access_email !== payment?.buyer_email ? <p className="checkout-muted">Se a compra for para outra pessoa, encaminhe o link de acesso enviado pela Cakto e informe a ela o e-mail escolhido acima.</p> : null}
            {payment?.account_linked ? (
              <a className="checkout-primary checkout-open-link" href="/?mode=login">
                Entrar na minha conta
              </a>
            ) : (
              <button
                className="checkout-primary"
                type="button"
                style={{ marginTop: 14 }}
                onClick={createAccount}
              >
                Criar minha conta
              </button>
            )}
            {!payment?.account_linked ? (
              <a className="checkout-login-link" href="/?mode=login">Já tenho uma conta? Entrar</a>
            ) : null}
          </div>
        ) : paymentStatus === 'pending' ? (
          <div className="checkout-pix">
            <strong>Pagamento aguardando confirmação</strong>
            <p className="checkout-muted">{message}</p>
            {payment?.checkout_url ? (
              <a
                className="checkout-primary checkout-open-link"
                href={payment.checkout_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                Abrir checkout novamente
              </a>
            ) : null}
            <p className="checkout-muted">
              Depois de pagar, mantenha esta página aberta. O acesso é liberado após a confirmação enviada pela plataforma.
            </p>
          </div>
        ) : (
          <form className="checkout-form" onSubmit={requestCheckout}>
            <label>
              E-mail do responsável pela compra
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                autoCapitalize="none"
                inputMode="email"
                maxLength={320}
                placeholder="seuemail@exemplo.com"
                required
                disabled={!CHECKOUT_ENABLED || loading}
              />
            </label>

            <label>
              E-mail da conta que receberá o acesso
              <input
                type="email"
                value={accessEmail}
                onChange={(event) => setAccessEmail(event.target.value)}
                autoComplete="email"
                autoCapitalize="none"
                inputMode="email"
                maxLength={320}
                placeholder="Pode ser diferente do e-mail do pagamento"
                disabled={!CHECKOUT_ENABLED || loading}
              />
              <span className="checkout-muted">Escolha o e-mail que será usado para criar ou acessar a conta da Prancheta. Se a compra for um presente, informe um endereço administrado pelo responsável pela criança.</span>
            </label>

            <label className="checkout-consent">
              <input
                type="checkbox"
                checked={guardianConsent}
                onChange={(event) => setGuardianConsent(event.target.checked)}
                disabled={!CHECKOUT_ENABLED || loading}
                required
              />
              <span>
                Confirmo que sou maior de 18 anos e pai, mãe ou responsável legal pela criança que utilizará a Prancheta.
              </span>
            </label>

            <button className="checkout-primary" type="submit" disabled={!CHECKOUT_ENABLED || loading}>
              {loading
                ? 'Preparando pagamento…'
                : CHECKOUT_ENABLED
                  ? 'Continuar para o pagamento'
                  : 'Checkout em preparação'}
            </button>
            <p className="checkout-muted">No checkout da Cakto, informe o mesmo e-mail do responsável pela compra. O outro campo define qual conta receberá a licença.</p>

            {!CHECKOUT_ENABLED ? (
              <div className="checkout-not-ready">
                O checkout está em fase de configuração. Nenhuma cobrança pode ser realizada nesta página ainda.
              </div>
            ) : null}
          </form>
        )}

        {error ? <p className="checkout-error" role="alert">{error}</p> : null}
        {paymentStatus === 'closed' && message ? (
          <p className="checkout-status" role="status">{message}</p>
        ) : null}

        <p className="checkout-muted">
          Para ativar a Prancheta, crie ou entre na conta usando o e-mail de acesso escolhido acima. Ele pode ser diferente do e-mail usado para pagar. A licença só é liberada depois da confirmação do pagamento pela Cakto.
        </p>
        <div className="checkout-footer">
          <p className="checkout-muted">
            Seus registros ficam no seu aparelho. Não há sincronização entre aparelhos nem backup automático na nuvem.
          </p>
          <p className="checkout-muted">
            As condições finais da oferta e os documentos legais precisam estar publicados antes da ativação das compras.
          </p>
          <a href="/landing.html">Voltar à apresentação do produto</a>
          <p className="checkout-muted">
            Atendimento: <a href="mailto:simplicioj960@gmail.com">simplicioj960@gmail.com</a>
          </p>
        </div>
      </section>
    </main>
  );
}
