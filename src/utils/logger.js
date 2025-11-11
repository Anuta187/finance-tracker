const isProd = import.meta.env.PROD;

export const logger = {
  info: (...args) => { if (!isProd) console.info('[INFO]', ...args); },
  warn: (...args) => { if (!isProd) console.warn('[WARN]', ...args); },
  error: (...args) => {
    if (!isProd) console.error('[ERROR]', ...args);
  },
};
