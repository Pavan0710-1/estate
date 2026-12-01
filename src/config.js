export const site = {
  name: 'ESTATE',
  domain: 'https://pavan0710-1.github.io/estate/',
  portfolio: 'https://pavanp.me',
  repository: 'https://github.com/Pavan0710-1/estate',
  branch: 'main',
  region: 'Sydney, Australia',
  cover: 'sandstone-editorial',
  coverProperty: 'the-sandstone-house',
  description: 'A Sydney real estate demonstration designed and developed by PAVANP.',
};
export const base = import.meta.env?.BASE_URL || globalThis.process?.env.ESTATE_BASE || '/estate/';
export const media = (name) => base + 'media/' + name + '.webp';
export const href = (path = '') => base + path.replace(/^\/+|\/+$/g, '') + (path ? '/' : '');
