# 💕 Nosso Cantinho

Um chat feito para duas pessoas. Sem cadastro: o casal combina um código secreto e entra na mesma sala.

## Funcionalidades

- Mensagens de texto, fotos, áudios e figurinhas
- Chamada de voz
- "Pensando em você", com um toque
- Contador de dias juntos, datas especiais e álbum de fotos
- Cores, planos de fundo, efeitos e modo escuro
- Backup das conversas

## Como funciona

- **Cifragem:** o conteúdo é cifrado no aparelho com AES-GCM, com chave derivada do código secreto (PBKDF2).
- **Mensagens:** passam por servidores MQTT públicos (EMQX e HiveMQ), já cifradas.
- **Chamadas:** usam WebRTC, com o áudio direto entre os aparelhos.

## Como usar

1. Publique os arquivos em um endereço com HTTPS, como o GitHub Pages.
2. Abra o link nos dois aparelhos.
3. Use o mesmo código secreto (mínimo de 12 caracteres) e nomes diferentes.

## Tecnologias

HTML, CSS e JavaScript puro, MQTT.js, WebRTC e Web Crypto API. Fonte Figtree (SIL Open Font License).

## Limitações

- As chamadas usam apenas servidores STUN e podem não conectar em algumas redes.
- Os servidores de mensagens são públicos e não garantem disponibilidade nem guardam o histórico para sempre.
- Quem tiver o código da sala consegue entrar e ler as mensagens. Não o compartilhe.
