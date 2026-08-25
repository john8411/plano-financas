# Plano — Finanças · instalação e sincronização

## Por que "Adicionar à tela inicial" não virou um app

Você abriu o arquivo direto do celular, então o endereço era `file:///.../financas.html`.
Nesse modo o Chrome só cria um **atalho de favorito** — abre dentro do navegador, com
barra de endereço, sem ícone próprio.

Para o Android oferecer **"Instalar aplicativo"** de verdade, três condições precisam
existir ao mesmo tempo, e nenhuma delas funciona em `file://`:

| Requisito | O que faz | Arquivo |
|---|---|---|
| Endereço `https://` | O Android só instala app de origem segura | GitHub Pages |
| Manifesto | Define nome, ícone, cor e modo tela cheia | `manifest.webmanifest` |
| Service worker | Faz abrir offline e receber atualizações | `sw.js` |

Este pacote já tem os três. Falta publicar.

---

## Passo 1 — Publicar (5 minutos, uma vez só)

No GitHub, crie um repositório novo (pode ser `plano-financas`) e mande estes arquivos
para a raiz:

```
index.html
manifest.webmanifest
sw.js
icon-192.png
icon-512.png
icon-maskable.png
```

Pelo VS Code, no terminal:

```bash
git init
git add .
git commit -m "app de financas"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/plano-financas.git
git push -u origin main
```

Depois, no site do GitHub: **Settings → Pages → Source: `main` / `/ (root)` → Save**.

Em um a dois minutos o endereço fica no ar:
`https://SEU-USUARIO.github.io/plano-financas/`

> **Não coloque `meus-dados.json` no repositório.** Ele tem os seus valores. O código
> publicado é só a casca do app — abre vazio para quem não é você.

Crie um `.gitignore` com:

```
meus-dados.json
*.json
!manifest.webmanifest
```

---

## Passo 2 — Instalar no celular e no PC

**Android:** abra o endereço no Chrome. Vai aparecer uma faixa **"Instalar aplicativo"**.
Se não aparecer, use **⋮ → Instalar aplicativo** (não é mais "Adicionar à tela inicial").
O ícone entra na gaveta de apps, abre em tela cheia e funciona sem internet.

**Windows:** abra no Edge ou Chrome → **⋮ → Aplicativos → Instalar este site como um aplicativo**.
Ele ganha janela própria, ícone na barra de tarefas e entra no menu Iniciar.

---

## Passo 3 — Ligar a sincronização

Os dados vão para um **Gist privado** da sua conta do GitHub. Sem servidor, sem
mensalidade, sem cadastro novo.

**Gerar o token:**

1. GitHub → foto de perfil → **Settings**
2. Menu esquerdo, lá no fim → **Developer settings**
3. **Personal access tokens → Tokens (classic) → Generate new token (classic)**
4. Nome: `app financas`. Validade: 1 ano (anote a data — ele expira)
5. Marque **somente** a caixa `gist`. Nenhuma outra.
6. **Generate token** e copie. Ele só aparece uma vez.

**No app:**

1. Aba **Ajustes → Sincronização**
2. Cole o token, deixe o campo do Gist **vazio**, clique em **Conectar**
   → o app cria o Gist privado sozinho e mostra o ID
3. No segundo aparelho: cole **o mesmo token** e **o ID do Gist** → Conectar

Daí em diante: envia sozinho 4 segundos depois de cada alteração e busca a versão
mais recente toda vez que o app abre.

**Como ele resolve conflito:** cada gravação leva um carimbo de hora. Quem salvou por
último vence. Se você mexeu nos dois aparelhos offline, o que sincronizar depois
sobrescreve o outro — use **Trazer da nuvem** para escolher na mão.

---

## Passo 4 — Carregar os seus dados (uma vez)

O app publicado abre vazio. Para trazer o seu plano:

1. **Ajustes → Importar backup** → escolha `meus-dados.json`
2. Ligue a sincronização (passo 3)
3. No outro aparelho, só conectar: os dados chegam pela nuvem

---

## Segurança, sem enfeite

- **O endereço é público.** Qualquer pessoa que descobrir o link abre o app — mas vazio.
  Seus números nunca ficam no código; ficam no Gist privado e no seu aparelho.
- **O token fica só no aparelho**, numa chave separada do estado. Ele **não** vai junto
  quando você exporta um backup.
- **Se o token vazar**, quem tiver acesso lê e escreve os seus Gists — nada além disso.
  Para revogar: GitHub → Settings → Developer settings → Tokens → **Delete**.
- **Não instale este app em computador compartilhado** com a sincronização ligada.

---

## Publicar uma versão nova

Mude o número da `VERSAO` no topo do `sw.js` (`plano-v3` → `plano-v4`), dê `git push`.
Na próxima abertura o app se atualiza sozinho nos dois aparelhos.
