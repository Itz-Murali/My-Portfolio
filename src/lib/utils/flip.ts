export const flip = (card: HTMLElement, front: HTMLElement, back: HTMLElement, tile: HTMLElement, reverse = false) => {
  const rect = tile.getBoundingClientRect();
  const dx = rect.left + rect.width / 2 - window.innerWidth / 2;
  const dy = rect.top + rect.height / 2 - window.innerHeight / 2;
  const sx = tile.offsetWidth / card.offsetWidth;
  const sy = tile.offsetHeight / card.offsetHeight;
  const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 560;
  const options: KeyframeAnimationOptions = { duration, fill: 'both', direction: reverse ? 'reverse' : 'normal' };
  const face = (from: number, to: number) => [
    { opacity: from, offset: 0 },
    { opacity: from, offset: 0.5 },
    { opacity: to, offset: 0.5 },
    { opacity: to, offset: 1 }
  ];
  front.animate(face(1, 0), options);
  back.animate(face(0, 1), options);
  return card.animate(
    [
      { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, easing: 'linear' },
      { transform: `translate(${dx * 0.4}px, ${dy * 0.4}px) scale(0.03, ${(sy + 1) / 2})`, easing: 'ease-out' },
      { transform: 'translate(0px, 0px) scale(1, 1)' }
    ],
    options
  );
};
