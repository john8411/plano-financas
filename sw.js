/* ---------------------------------------------------------------------------
   sw.js — service worker
   É ele que faz três coisas: o app abrir sem internet, o Android oferecer
   "Instalar aplicativo" em vez de "adicionar atalho", e a versão nova chegar
   sozinha quando você publicar uma atualização.
   Para forçar todo mundo a atualizar, mude o número da VERSAO abaixo.
--------------------------------------------------------------------------- */

const VERSAO = "plano-v3";

const ARQUIVOS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable.png"
];

// INSTALAÇÃO: guarda os arquivos no cache do aparelho
self.addEventListener("install", evento => {
  evento.waitUntil(
    caches.open(VERSAO)
      .then(cache => cache.addAll(ARQUIVOS))
      .then(() => self.skipWaiting())        // assume o controle sem esperar
  );
});

// ATIVAÇÃO: apaga os caches das versões antigas
self.addEventListener("activate", evento => {
  evento.waitUntil(
    caches.keys()
      .then(nomes => Promise.all(
        nomes.filter(n => n !== VERSAO).map(n => caches.delete(n))
      ))
      .then(() => self.clients.claim())
  );
});

// BUSCA: estratégia "rede primeiro, cache como reserva"
// Assim você sempre pega a versão mais nova quando tem internet,
// e o app continua abrindo quando não tem.
self.addEventListener("fetch", evento => {
  const req = evento.request;

  // chamadas à API do GitHub (sincronização) nunca passam pelo cache
  if (req.url.includes("api.github.com")) return;
  if (req.method !== "GET") return;

  evento.respondWith(
    fetch(req)
      .then(resposta => {
        // guarda uma cópia atualizada para uso offline
        const copia = resposta.clone();
        caches.open(VERSAO).then(cache => cache.put(req, copia));
        return resposta;
      })
      .catch(() => caches.match(req).then(r => r || caches.match("./index.html")))
  );
});
