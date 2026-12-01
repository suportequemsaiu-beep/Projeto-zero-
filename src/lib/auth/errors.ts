/**
 * Converte erros do Supabase Auth em mensagens em português, sem revelar
 * detalhes internos (ex.: não confirmamos se um e-mail existe ou não).
 */
export function authErrorMessage(error: { code?: string; status?: number; message?: string } | null | undefined): string {
  if (!error) return "Não foi possível concluir. Tente novamente.";
  switch (error.code) {
    case "invalid_credentials":
      return "E-mail ou senha incorretos.";
    case "email_not_confirmed":
      return "Confirme seu e-mail pelo link que enviamos antes de entrar.";
    case "user_already_exists":
    case "email_exists":
      // Mensagem neutra para não confirmar a existência da conta.
      return "Não foi possível criar a conta com esses dados. Se você já tem conta, entre ou recupere a senha.";
    case "weak_password":
      return "Senha fraca. Use pelo menos 8 caracteres, misturando letras e números.";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente de novo.";
    case "same_password":
      return "A nova senha precisa ser diferente da atual.";
    case "signup_disabled":
      return "Novos cadastros estão desativados no momento.";
    case "otp_expired":
    case "flow_state_expired":
    case "flow_state_not_found":
    case "bad_code_verifier":
      return "Este link expirou ou já foi usado. Solicite um novo.";
    case "session_not_found":
    case "refresh_token_not_found":
      return "Sua sessão expirou. Entre novamente.";
    default:
      if (error.status === 429) return "Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente de novo.";
      return "Não foi possível concluir agora. Tente novamente em instantes.";
  }
}
