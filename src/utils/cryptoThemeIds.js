export const normalizeCryptoThemeId = (themeId) => {
  if (themeId === 'bitcoin') return 'crypto-bitcoin';
  if (themeId === 'ethereum') return 'crypto-ethereum';
  return themeId;
};
