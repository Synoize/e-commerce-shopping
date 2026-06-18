export const parseExpiresIn = (val, defaultMs) => {
  if (!val) return defaultMs;
  const match = val.match(/^(\d+)([dhms])$/);
  if (!match) return defaultMs;
  const num = parseInt(match[1], 10);
  const unit = match[2];
  switch (unit) {
    case 'd': return num * 24 * 60 * 60 * 1000;
    case 'h': return num * 60 * 60 * 1000;
    case 'm': return num * 60 * 1000;
    case 's': return num * 1000;
    default: return defaultMs;
  }
};
