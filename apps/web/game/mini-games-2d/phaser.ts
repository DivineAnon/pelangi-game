import Phaser from 'phaser';

/** Starts a scene that fills `parent` in real device pixels and follows its size. */
export function mountScene(parent: HTMLElement, scene: Phaser.Scene): () => void {
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const size = () => [Math.max(1, parent.clientWidth) * dpr, Math.max(1, parent.clientHeight) * dpr] as const;
  const [width, height] = size();
  const game = new Phaser.Game({
    type: Phaser.AUTO, parent, transparent: true, banner: false, audio: { noAudio: true },
    scale: { mode: Phaser.Scale.NONE, width, height, zoom: 1 / dpr },
    scene,
  });
  const watch = new ResizeObserver(() => { if (game.isBooted) game.scale.resize(...size()); });
  watch.observe(parent);
  return () => { watch.disconnect(); game.destroy(true); };
}
