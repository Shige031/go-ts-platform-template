/**
 * ログインページのURL
 * Firebase AuthUIやカスタムログインページを使う場合は適宜変更してください
 */
export const loginPageUrl = () => {
  // 外部ログインページを使う場合
  if (import.meta.env.VITE_LOGIN_PAGE_URL) {
    return import.meta.env.VITE_LOGIN_PAGE_URL;
  }
  // デフォルトは /auth ページ
  return '/auth';
};
