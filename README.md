# 💕 Nosso Cantinho

Um chat privado para duas pessoas, feito em HTML, CSS e JavaScript puro. Sem cadastro e sem etapa de build.

## Funções

- Mensagens de texto, fotos, figurinhas e áudios de até 30 segundos
- Responder mensagens, reagir com emojis e apagar para os dois
- Botão "pensando em você", com corações e vibração (quando o aparelho permite)
- Contador de dias juntos, datas especiais e álbum de fotos
- Foto de perfil, temas, modo escuro, planos de fundo e efeitos
- Backup cifrado das conversas

## Como usar

1. Abra o site.
2. Uma pessoa toca em 🎲 para criar um código secreto e envia para a outra por um canal seguro.
3. As duas entram com o **mesmo código** e **nomes diferentes**.

## Como funciona

As mensagens são cifradas no aparelho (AES-GCM, com chave derivada do código por PBKDF2) e trocadas por dois brokers MQTT públicos (EMQX e HiveMQ). Cada aparelho guarda até 5.000 mensagens no IndexedDB.

## Arquivos

| Arquivo | Conteúdo |
|---|---|
| `index.html` | Estrutura da página |
| `style.css` | Aparência |
| `app.js` | Conexão, criptografia e funções do chat |
| `sw.js` | Abre o app ao tocar numa notificação |
| `manifest.webmanifest`, `icon-*.png` | Adicionar à tela inicial |

## Rodar e publicar

Para testar no computador, sirva a pasta com um servidor local e acesse `http://localhost:8000`:

```bash
python -m http.server 8000
```

Para publicar, use qualquer hospedagem estática com HTTPS, como Netlify ou GitHub Pages.

## Limitações

- As notificações só chegam enquanto o app ainda está rodando.
- Os brokers públicos não garantem a entrega nem a guarda das mensagens.
- Os brokers não leem o conteúdo, mas os tópicos revelam os apelidos, além de horários e tamanhos.
- Quem tiver o código secreto pode entrar na sala.
