const CRYPTO_CARD_BACKGROUNDS = {
  'crypto-bitcoin': '#F7931A',
  'crypto-ethereum': '#627EEA',
  'crypto-dogecoin': '#DCCB9F',
};

export const getCryptoCardPreviewStyle = (themeId) => {
  const backgroundColor = CRYPTO_CARD_BACKGROUNDS[themeId];

  return backgroundColor
    ? { backgroundSize: '75% auto', backgroundColor }
    : {};
};
