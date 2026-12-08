export const tilt = (node: HTMLElement) => {
  const move = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    const rect = node.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    node.style.setProperty('--ry', `${(px - 0.5) * 12}deg`);
    node.style.setProperty('--rx', `${(0.5 - py) * 12}deg`);
    node.style.setProperty('--mx', `${px * 100}%`);
    node.style.setProperty('--my', `${py * 100}%`);
  };
  const leave = () => {
    node.style.setProperty('--ry', '0deg');
    node.style.setProperty('--rx', '0deg');
  };
  node.addEventListener('pointermove', move);
  node.addEventListener('pointerleave', leave);
  return {
    destroy() {
      node.removeEventListener('pointermove', move);
      node.removeEventListener('pointerleave', leave);
    }
  };
};
