import { useEffect, useState } from 'react';
import { supabase } from './supabaseClient.js';
import './auth.css';

const PRODUCTION_APP_URL = 'https://sua-prancheta-digital.vercel.app';

export default function AuthScreen({ recoveryMode = false, onRecoveryComplete, initialMode = 'login', allowSignup = false, initialMessage = '' }) {
  const [mode, setMode] = useState(recoveryMode ? 'update' : (allowSignup && initialMode === 'signup' ? 'signup' : 'login'));
  const [displayName, setDisplayName] = useState('');
  const [guardianConfirmed, setGuardianConfirmed] = useState(false);
  const [email, setEmail] = useState(() => { try { return sessionStorage.getItem('sua-prancheta-access-email') || sessionStorage.getItem('sua-prancheta-checkout-email') || ''; } catch { return ''; } });
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState(initialMessage);

  useEffect(() => {
    if (recoveryMode) setMode('update');
  }, [recoveryMode]);

  function switchMode(nextMode) {
    setMode(nextMode);
    setError('');
    setMessage('');
    setPassword('');
    setGuardianConfirmed(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (loading) return;

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const normalizedEmail = email.trim().toLowerCase();

      if (mode === 'signup') {
        if (!guardianConfirmed) {
          setError('A criação da conta deve ser feita por pai, mãe ou responsável legal maior de 18 anos.');
          return;
        }
        if (password.length < 8) {
          setError('Use uma senha com pelo menos 8 caracteres.');
          return;
        }

        const { data, error: signUpError } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            data: { display_name: displayName.trim() || null, guardian_confirmed: true, legal_documents_version: 'draft-2026-12-18' },
            emailRedirectTo: `${PRODUCTION_APP_URL}/?email-confirmed=1`
          }
        });

        if (signUpError) throw signUpError;

        if (data.session) {
          setMessage('Conta criada. Conferindo se existe uma compra aprovada para este e-mail de acesso.');
        } else {
          setMessage('Conta criada. Confira o e-mail informado para confirmar o cadastro e depois entre para ativar a licença da Prancheta.');
          setMode('login');
          setPassword('');
        }
      } else if (mode === 'login') {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password
        });
        if (signInError) throw signInError;
      } else if (mode === 'recovery') {
        const { error: recoveryError } = await supabase.auth.resetPasswordForEmail(normalizedEmail, {
          redirectTo: `${PRODUCTION_APP_URL}/`
        });
        if (recoveryError) throw recoveryError;
        setMessage('Se esse e-mail estiver cadastrado, você receberá as instruções para redefinir a senha.');
      } else if (mode === 'update') {
        if (password.length < 8) {
          setError('Use uma senha com pelo menos 8 caracteres.');
          return;
        }
        const { error: updateError } = await supabase.auth.updateUser({ password });
        if (updateError) throw updateError;
        setMessage('Senha atualizada com sucesso.');
        setPassword('');
        if (recoveryMode && typeof onRecoveryComplete === 'function') {
          onRecoveryComplete();
        } else {
          setMode('login');
        }
      }
    } catch (submissionError) {
      setError(submissionError?.message || 'Não foi possível concluir. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  const isRecovery = mode === 'recovery' || mode === 'update';
  const title = mode === 'signup'
    ? 'Crie sua conta'
    : mode === 'recovery'
      ? 'Recuperar senha'
      : mode === 'update'
        ? 'Escolha uma nova senha'
        : 'Entre na sua conta';

  return (
    <main className="auth-shell">
      <section className="auth-card" aria-labelledby="auth-title">
        <div className="auth-brand">
          <span className="auth-brand-mark" aria-hidden="true">P</span>
          <span>Sua Prancheta Digital</span>
        </div>
        <p className="auth-kicker">Organização e criatividade em um só lugar</p>
        <h1 id="auth-title">{title}</h1>
        <p className="auth-intro">
          {mode === 'signup'
            ? 'Use o e-mail escolhido para receber o acesso no checkout. Ele pode ser diferente do e-mail usado no pagamento. Depois de confirmar o endereço, sua conta receberá a licença.'
            : mode === 'recovery'
              ? 'Informe o e-mail usado na sua conta.'
              : mode === 'update'
                ? 'Digite uma senha nova para proteger sua conta.'
                : 'Entre para verificar sua compra e acessar a Prancheta.'}
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === 'signup' ? (
            <label>
              Nome (opcional)
              <input type="text" value={displayName} onChange={(event) => setDisplayName(event.target.value)}
                autoComplete="name" maxLength={80} placeholder="Como podemos chamar você?" />
            </label>
          ) : null}

          {mode === 'signup' ? (
            <label className="auth-consent">
              <input type="checkbox" checked={guardianConfirmed} onChange={(event) => setGuardianConfirmed(event.target.checked)} required />
              <span>Confirmo que sou maior de 18 anos e pai, mãe ou responsável legal pela criança que utilizará a Prancheta. Estou criando esta conta para administrar o acesso. Li os <a href="/termos.html">Termos de Uso</a> e a <a href="/privacidade.html">Política de Privacidade</a>, ainda em revisão no Preview.</span>
            </label>
          ) : null}

          {mode !== 'update' ? (
            <label>
              E-mail
              <input type="email" value={email} onChange={(event) => setEmail(event.target.value)}
                autoComplete="email" autoCapitalize="none" inputMode="email"
                maxLength={320} placeholder="seuemail@exemplo.com" required />
            </label>
          ) : null}

          {mode !== 'recovery' ? (
            <label>
              {mode === 'update' ? 'Nova senha' : 'Senha'}
              <input type="password" value={password} onChange={(event) => setPassword(event.target.value)}
                autoComplete={mode === 'signup' || mode === 'update' ? 'new-password' : 'current-password'}
                minLength={mode === 'login' ? undefined : 8} maxLength={128}
                placeholder={mode === 'login' ? 'Sua senha' : 'Pelo menos 8 caracteres'} required />
            </label>
          ) : null}

          {error ? <p className="auth-error" role="alert">{error}</p> : null}
          {message ? <p className="auth-message" role="status">{message}</p> : null}

          <button className="auth-primary-button" type="submit" disabled={loading}>
            {loading ? 'Aguarde…' : mode === 'signup' ? 'Criar conta' : mode === 'recovery' ? 'Enviar instruções' : mode === 'update' ? 'Salvar nova senha' : 'Entrar'}
          </button>
        </form>
        <div className="auth-legal-links"><a href="/termos.html">Termos</a> · <a href="/privacidade.html">Privacidade</a> · <a href="/reembolso.html">Reembolso</a> · <a href="/suporte.html">Suporte</a></div>

        {!isRecovery ? (
          <div className="auth-mode-switch">
            {mode === 'login' ? (
              <>
                {allowSignup ? <button type="button" className="auth-text-button" onClick={() => switchMode('signup')}>Criar uma conta</button> : null}
                <button type="button" className="auth-text-button" onClick={() => switchMode('recovery')}>Esqueci minha senha</button>
              </>
            ) : (
              <button type="button" className="auth-text-button" onClick={() => switchMode('login')}>Já tenho uma conta</button>
            )}
          </div>
        ) : (
          <button type="button" className="auth-text-button auth-back-button" onClick={() => switchMode('login')}>Voltar para entrar</button>
        )}

      </section>
    </main>
  );
}
