
raw
Readme · MD
<div align="center">
# ✦ PaperArts
 
### Loja de papelaria digital — downloads de PDFs personalizados
 
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white&style=flat-square)](https://reactjs.org)
[![Firebase](https://img.shields.io/badge/Firebase-Firestore-FFCA28?logo=firebase&logoColor=black&style=flat-square)](https://firebase.google.com)
[![Cloudinary](https://img.shields.io/badge/Storage-Cloudinary-3448C5?logo=cloudinary&logoColor=white&style=flat-square)](https://cloudinary.com)
 
</div>
---
 
## ✨ Funcionalidades
 
**Para usuários**
- Cadastro e login com e-mail/senha
- Navegação por categorias (Agendas, Cartões SUS, Cadernetas, Painéis de Festa…)
- Pesquisa de produtos por nome
- Carrinho com múltiplos produtos
- Cupons de desconto
- Pagamento via **PIX** ou **Cartão de crédito**
- Download do PDF liberado automaticamente após pagamento confirmado
- Histórico de compras e downloads em "Minha Conta"
**Para admin**
- Login com conta privilegiada (definida por e-mail)
- Adicionar e remover produtos
- Painel de vendas com filtro por período
---
 
## 🗂 Estrutura do projeto
 
```
paperarts/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Navbar.js / .css
│   │   └── ProductCard.js / .css
│   ├── contexts/
│   │   ├── AuthContext.js      # Autenticação + detecção de admin
│   │   └── CartContext.js      # Carrinho persistido no localStorage
│   ├── pages/
│   │   ├── Home.js             # Landing page
│   │   ├── Shop.js             # Loja com filtros
│   │   ├── ProductDetail.js    # Página do produto
│   │   ├── Cart.js             # Carrinho + cupom
│   │   ├── Checkout.js         # PIX e Cartão
│   │   ├── Auth.js             # Login / Cadastro
│   │   ├── MyAccount.js        # Compras e downloads
│   │   └── Admin.js            # Painel admin
│   ├── styles/
│   │   └── global.css          # Design system (cores, tipografia, utilitários)
│   ├── firebase.js             # Configuração do Firebase
│   ├── App.js                  # Rotas
│   └── index.js
├── firestore.rules             # Regras de segurança
├── firestore.indexes.json      # Índices compostos
├── firebase.json               # Config de hosting
└── package.json
```
 
---
 
## 🚀 Como rodar localmente
 
```bash
# 1. Clone o repositório
git clone https://github.com/seu-usuario/paperarts.git
cd paperarts
 
# 2. Instale as dependências
npm install
 
# 3. Configure o Firebase (veja seção abaixo)
 
# 4. Inicie o servidor de desenvolvimento
npm start
# Acesse: http://localhost:3000
```
 
---
 
## ⚙️ Configuração passo a passo
 
### 1. Criar projeto no Firebase
 
1. Acesse [console.firebase.google.com](https://console.firebase.google.com) → **Adicionar projeto**
2. Ative **Authentication** → Sign-in method → **E-mail/senha**
3. Crie o **Firestore Database** em modo produção (região: `southamerica-east1`)
### 2. Colar as credenciais
 
Em `src/firebase.js`, substitua os valores:
 
```js
const firebaseConfig = {
  apiKey: "sua-api-key",
  authDomain: "seu-projeto.firebaseapp.com",
  projectId: "seu-projeto-id",
  storageBucket: "seu-projeto.appspot.com",
  messagingSenderId: "000000000",
  appId: "1:000:web:000"
};
```
 
> Encontre em: Firebase Console → ⚙️ Configurações do projeto → Seus apps → `</>`
 
### 3. Definir o e-mail do admin
 
Em **dois arquivos**, substitua o e-mail pelo seu:
 
```js
// src/contexts/AuthContext.js
export const ADMIN_EMAIL = "seu@email.com";
```
 
```js
// firestore.rules
request.auth.token.email == "seu@email.com"
```
 
### 4. Publicar regras e índices do Firestore
 
```bash
npm install -g firebase-tools
firebase login
firebase use seu-projeto-id
firebase deploy --only firestore
```
 
> Ou cole manualmente em: Firestore Console → aba **Regras**
 
---
 
## 📦 Armazenamento de PDFs e imagens (gratuito)
 
O Firebase Storage é pago após 1 GB. Use o **Cloudinary** — gratuito até 25 GB.
 
1. Crie conta em [cloudinary.com](https://cloudinary.com)
2. Faça upload do PDF e da imagem de capa em **Media Library**
3. Copie a URL gerada e cole nos campos `pdfUrl` / `imageUrl` ao cadastrar o produto no painel admin
**Alternativa: Google Drive**
 
Transforme o link de compartilhamento em link de download direto:
```
# De:
https://drive.google.com/file/d/FILE_ID/view
 
# Para:
https://drive.google.com/uc?export=download&id=FILE_ID
```
 
---
 
## 💳 Integração de pagamentos
 
### PIX
 
Defina sua chave PIX em `src/pages/Checkout.js`:
 
```js
const PIX_KEY = "seu@email.com"; // ou CPF, telefone, chave aleatória
```
 
Para produção com QR Code dinâmico, use o **Mercado Pago**:
 
```bash
npm install mercadopago
```
 
Crie uma **Firebase Cloud Function** (nunca exponha o token no frontend):
 
```js
// functions/index.js
const mercadopago = require("mercadopago");
mercadopago.configure({ access_token: process.env.MP_ACCESS_TOKEN });
 
exports.createPixPayment = functions.https.onCall(async (data, context) => {
  const payment = await mercadopago.payment.create({
    transaction_amount: data.total,
    description: "Compra PaperArts",
    payment_method_id: "pix",
    payer: { email: context.auth.token.email }
  });
  return {
    qr_code: payment.body.point_of_interaction.transaction_data.qr_code,
    qr_code_base64: payment.body.point_of_interaction.transaction_data.qr_code_base64,
    payment_id: payment.body.id
  };
});
```
 
Após confirmação do pagamento (webhook do MP), atualize o pedido no Firestore:
- `orders/{id}.status` → `"paid"`
- `users/{uid}.purchases` → adicione os IDs dos produtos comprados
### Cartão de crédito
 
Adicione o SDK do Mercado Pago no `public/index.html`:
 
```html
<script src="https://sdk.mercadopago.com/js/v2"></script>
```
 
Inicialize no componente de checkout:
 
```js
const mp = new window.MercadoPago("SUA_PUBLIC_KEY");
const cardForm = mp.cardForm({
  amount: String(total),
  iframe: true,
  form: { id: "form-checkout", /* campos */ },
  callbacks: {
    onSubmit: async (event) => {
      event.preventDefault();
      const { token } = cardForm.getCardFormData();
      // Envie o token para uma Firebase Function
    }
  }
});
```
 
---
 
## 🎟 Criando cupons de desconto
 
Adicione diretamente no **Firestore Console**, coleção `coupons`:
 
```json
{
  "code": "BEMVINDA10",
  "percent": 10,
  "active": true
}
```
 
---
 
## 🚢 Deploy
 
```bash
npm run build
firebase deploy
```
 
Seu site ficará em: `https://seu-projeto-id.web.app`
 
Para domínio personalizado: Firebase Console → Hosting → **Adicionar domínio**
 
---
 
## ✅ Checklist antes de ir ao ar
 
- [ ] Credenciais do Firebase em `src/firebase.js`
- [ ] E-mail do admin em `AuthContext.js` e `firestore.rules`
- [ ] Regras e índices do Firestore publicados
- [ ] Conta Cloudinary criada para hospedar PDFs e imagens
- [ ] Chave PIX definida em `Checkout.js`
- [ ] Gateway de pagamento integrado (Mercado Pago recomendado)
- [ ] Conta admin criada pelo próprio site e acesso ao `/admin` testado
- [ ] `npm run build && firebase deploy`
---
 
## 🛠 Tecnologias
 
| Camada | Tecnologia |
|--------|-----------|
| Frontend | React 18 + React Router v6 |
| Banco de dados | Firebase Firestore |
| Autenticação | Firebase Authentication |
| Hosting | Firebase Hosting |
| Armazenamento de arquivos | Cloudinary (gratuito) |
| Notificações | react-hot-toast |
| Ícones | lucide-react |
| Datas | date-fns |
 
---
 
<div align="center">
Feito com 💕 para o PaperArts
</div>
