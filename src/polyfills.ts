// Polyfills pour libs qui attendent un objet global (ex: sockjs-client)
// Angular 16+ ne fournit plus de polyfills Node par défaut.

// global
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const win: any = window as any;
if (typeof win.global === 'undefined') {
  win.global = win;
}

// process (optionnel, évite certaines erreurs si des libs lisent process.env)
if (typeof win.process === 'undefined') {
  win.process = { env: {} };
}


