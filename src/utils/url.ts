export const isValidUrl = (url: string): boolean => {
  try {
    const parsedUrl = new URL(url);
    return parsedUrl.protocol === 'http:' || parsedUrl.protocol === 'https:';
  } catch {
    return false;
  }
};

export const normalizeUrl = (url: string): string => {
  try {
    const parsedUrl = new URL(url);
    return parsedUrl.toString();
  } catch {
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      return `https://${url}`;
    }
    return url;
  }
};

export const extractDomain = (url: string): string => {
  try {
    const parsedUrl = new URL(url);
    return parsedUrl.hostname;
  } catch {
    return 'unknown';
  }
};

export const getUrlSource = (): string => {
  if (document.referrer) {
    try {
      const referrer = new URL(document.referrer);
      return referrer.hostname;
    } catch {
      return 'external';
    }
  }
  return 'direct';
};