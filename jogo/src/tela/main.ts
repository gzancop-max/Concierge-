import Phaser from 'phaser';
import '@fontsource/alfa-slab-one/latin-400.css';
import '@fontsource/alegreya/latin-400.css';
import '@fontsource/alegreya/latin-500.css';
import '@fontsource/alegreya/latin-500-italic.css';
import '@fontsource/alegreya/latin-700.css';
import '@fontsource/alegreya/latin-800.css';
import '@fontsource/caveat/latin-600.css';
import '@fontsource/caveat/latin-700.css';
import { Balcao } from './Balcao.ts';
import { dpr } from './dpr.ts';
await Promise.all(
  ['400 20px "Alfa Slab One"', '500 20px Alegreya', '700 20px Alegreya', '600 20px Caveat', '700 20px Caveat'].map(f =>
    document.fonts.load(f, 'ãéO'),
  ),
);
const jogo = new Phaser.Game({
  type: Phaser.WEBGL,
  parent: 'jogo',
  backgroundColor: '#04090b',
  width: innerWidth * dpr,
  height: innerHeight * dpr,
  banner: false,
  audio: { noAudio: true },
  scale: { mode: Phaser.Scale.NONE, zoom: 1 / dpr },
  render: { antialias: true, mipmapFilter: 'LINEAR_MIPMAP_LINEAR', powerPreference: 'high-performance' },
  input: { activePointers: 2 },
  scene: [Balcao],
});
const ajusta = () => {
  jogo.scale.resize(innerWidth * dpr, innerHeight * dpr);
  jogo.canvas.style.width = innerWidth + 'px';
  jogo.canvas.style.height = innerHeight + 'px';
};
addEventListener('resize', ajusta);
addEventListener('orientationchange', () => setTimeout(ajusta, 200));
ajusta();
document.addEventListener('contextmenu', e => e.preventDefault());
// porta de entrada dos testes automáticos (só leitura do estado e das posições)
(window as any).__jogo = jogo;
// no Safari, :active só responde ao toque se a página escutar o toque
document.addEventListener('touchstart', () => {}, { passive: true });
