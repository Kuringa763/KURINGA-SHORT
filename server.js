const express = require('express');
const fs = require('fs');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const DB = './links.json';

app.use(express.json());

function loadLinks() {
  try {
    return JSON.parse(fs.readFileSync(DB, 'utf8'));
  } catch {
    return {};
  }
}

function saveLinks(links) {
  fs.writeFileSync(DB, JSON.stringify(links, null, 2));
}

app.get('/', (req, res) => {
  res.send(`
  <!DOCTYPE html>
  <html lang="pt">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>KURINGA SHORT</title>
    <style>
      * { box-sizing: border-box; }
      body {
        margin: 0;
        background: #080d18;
        color: white;
        font-family: Arial, sans-serif;
        display: flex;
        min-height: 100vh;
        align-items: center;
        justify-content: center;
        padding: 20px;
      }
      .container {
        background: #111b2e;
        padding: 30px 22px;
        border-radius: 18px;
        width: 100%;
        max-width: 440px;
        text-align: center;
        border: 1px solid #263b5c;
      }
      h1 { color: #36a5ff; font-size: 30px; }
      p { color: #aabbd2; }
      input {
        width: 100%;
        padding: 15px;
        border-radius: 9px;
        border: 1px solid #344968;
        background: #080d18;
        color: white;
        margin: 15px 0;
      }
      button {
        width: 100%;
        padding: 15px;
        background: #168cff;
        color: white;
        border: 0;
        border-radius: 9px;
        font-size: 16px;
        font-weight: bold;
      }
      #result { margin-top: 20px; overflow-wrap: anywhere; }
      a { color: #36a5ff; }
    </style>
  </head>
  <body>
    <div class="container">
      <h1>KURINGA SHORT</h1>
      <p>Encurta os teus links de forma simples.</p>
      <input id="url" type="url" placeholder="Cola aqui o teu link completo">
      <button onclick="shorten()">ENCURTAR LINK</button>
      <div id="result"></div>
    </div>
    <script>
      async function shorten() {
        const url = document.getElementById('url').value;
        const result = document.getElementById('result');
        result.textContent = 'A criar...';
        try {
          const response = await fetch('/shorten', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({url})
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.error);
          result.innerHTML = 'O teu link:<br><a href="' + data.shortUrl + '">' + data.shortUrl + '</a>';
        } catch (error) {
          result.textContent = error.message || 'Erro ao criar link.';
        }
      }
    </script>
  </body>
  </html>
  `);
});

app.post('/shorten', (req, res) => {
  let destination;

  try {
    destination = new URL(req.body.url);
    if (!['http:', 'https:'].includes(destination.protocol)) {
      throw new Error();
    }
  } catch {
    return res.status(400).json({error: 'Introduz um link válido começando por https:// ou http://'});
  }

  const links = loadLinks();
  const slug = crypto.randomBytes(4).toString('hex');

  links[slug] = destination.href;
  saveLinks(links);

  res.json({shortUrl: 'https://kuringa-short.onrender.com/' + slug});
});

app.get('/:slug', (req, res) => {
  const links = loadLinks();
  const destination = links[req.params.slug];

  if (!destination) {
    return res.status(404).send('Link não encontrado.');
  }

  res.redirect(destination);
});

app.listen(PORT, '0.0.0.0', () => {
  console.log('KURINGA SHORT iniciado!');
  console.log('Abre no navegador: http://127.0.0.1:' + PORT);
});
