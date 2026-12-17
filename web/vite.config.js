// Only the built site gets the policy: the development server needs inline styles.
const CSP = [
  "default-src 'none'", "script-src 'self'", "style-src 'self'", "font-src 'self' data:",
  "img-src 'self' data:", "connect-src 'none'", "base-uri 'none'", "form-action 'none'",
].join('; ');

export default {
  base: './',
  plugins: [{
    name: 'content-security-policy',
    apply: 'build',
    transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' }],
  }],
};
