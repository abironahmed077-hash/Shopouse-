export const ADMIN_EMAIL = (process.env.NEXT_PUBLIC_ADMIN_EMAIL || '').trim().toLowerCase();

export function isAdminEmail(email) {
  return !!email && !!ADMIN_EMAIL && email.trim().toLowerCase() === ADMIN_EMAIL;
}
