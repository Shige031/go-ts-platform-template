/** 絶対パスが同一オリジンであるかをチェックする */
export const parseValidTo = (toParam: string | null): URL | null => {
  if (!toParam) return null;
  try {
    const url = new URL(toParam);
    return url.origin === window.location.origin ? url : null;
  } catch {
    return null;
  }
};
