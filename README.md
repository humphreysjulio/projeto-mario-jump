<h1 align="center">🍄 Mario Jump</h1>

<p align="center">
  Um jogo de pular canos feito com <strong>HTML, CSS e JavaScript puro</strong>: sem frameworks, sem build, é só abrir e jogar.
</p>

<p align="center">
  <img src="./docs/screenshot.png" alt="Tela inicial do Mario Jump" width="800">
</p>

---

## 🎮 Como jogar

Os canos vêm da direita. Pule por cima deles: cada cano que fica para trás vale **1 ponto**. Encostou no cano, é **Game Over**.

| Ação | Teclado | Celular |
|---|---|---|
| Começar | qualquer tecla | tocar na tela |
| Pular | `Espaço`, `↑` ou qualquer tecla | tocar na tela |
| Jogar de novo | qualquer tecla | tocar na tela |

## ✨ O que tem no jogo

- **Tela inicial e tela de Game Over** com visual retrô e a fonte pixelada [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P)
- **Cenário em tela cheia**, todo feito em CSS: céu, sol, nuvens, morros, arbustos e chão de grama e terra
- **Efeito de profundidade**: morros, arbustos e chão andam em velocidades diferentes
- **Contador de pontos** com 6 dígitos e **recorde salvo** no navegador
- **Dificuldade progressiva**: começa devagar e vai acelerando
- **Canos de 4 tamanhos**, que vão aparecendo conforme o jogo fica mais rápido
- Funciona no **celular** (toque na tela)

## 📈 Dificuldade

| Pontos | O que acontece |
|---|---|
| 0 a 4 | Devagar, **um cano por vez**, só o cano baixinho |
| 5+ | Podem vir **dois canos** na tela; a velocidade sobe a cada ponto |
| ~9 | Entra o cano **médio** |
| ~12 | Entra o cano **fino e alto** |
| ~18 | Entra o cano **inteiro** |
| ~35 | Canos bem próximos uns dos outros |
| 44+ | **Velocidade máxima** 🔥 |

## 🚀 Como rodar

Clone o repositório:

```bash
git clone https://github.com/humphreysjulio/projeto-mario-jump.git
cd projeto-mario-jump
```

Depois, use **uma** das opções:

- **Abrir direto:** dê dois cliques no `index.html`.
- **Servidor local (recomendado):**
  ```bash
  python3 -m http.server 8000
  ```
  e acesse <http://localhost:8000>.
- **VS Code:** use a extensão *Live Server* e clique em **Go Live**.

## 🗂️ Estrutura

```
.
├── index.html          # Estrutura da página: cenário, Mario, menu, contador
├── docs/
│   └── screenshot.png  # Imagem deste README
└── src/
    ├── css/style.css   # Cenário, menus, contador e animações
    ├── js/script.js    # Lógica do jogo: canos, pulo, batida, pontos
    └── images/         # Mario, cano, nuvens e Game Over
```

## 🛠️ Ajustando o jogo

Os valores de dificuldade ficam no topo da seção **Obstáculos** em [`src/js/script.js`](./src/js/script.js):

| Constante | O que controla |
|---|---|
| `SPEED_START` | Velocidade inicial (px por segundo) |
| `SPEED_PER_POINT` | Quanto acelera a cada ponto |
| `SPEED_MAX` | Velocidade máxima |
| `SINGLE_UNTIL` | Até quantos pontos vem um cano por vez |
| `OBSTACLE_TYPES` | Tamanhos dos canos e a partir de que velocidade cada um aparece |
| `GAP_EASY` / `GAP_HARD` | Intervalo entre canos no começo e no modo difícil |
| `GAP_HARD_AT` | Com quantos pontos o intervalo chega no mínimo |

> 💡 Cuidado ao baixar muito a velocidade: os canos altos precisam de velocidade para dar tempo de passar por cima no pulo.

## 🧰 Tecnologias

- HTML5
- CSS3 (animações, gradientes e variáveis)
- JavaScript (`requestAnimationFrame` e `localStorage`)

## ⚠️ Aviso

Projeto feito para estudo e diversão, sem fins comerciais. Mario e os personagens relacionados são marcas registradas da Nintendo.
