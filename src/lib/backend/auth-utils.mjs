export function normalizeEmailOrNull(email) {
  const normalized = email.trim().toLowerCase();

  if (!normalized || !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(normalized)) {
    return null;
  }

  return normalized;
}

export function hasPassword(password) {
  return password.length > 0;
}

export function mapAuthErrorCode(code) {
  switch (code) {
    case 'invalid_credentials':
    case 'user_not_found':
      return 'invalid_credentials';
    case 'email_not_confirmed':
      return 'email_not_confirmed';
    case 'weak_password':
    case 'password_too_short':
      return 'weak_password';
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return 'rate_limited';
    default:
      return 'unknown';
  }
}
