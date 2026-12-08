export const near = (node: HTMLElement, onNear: () => void) => {
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      onNear();
    },
    { rootMargin: '400px' }
  );
  observer.observe(node);
  return { destroy: () => observer.disconnect() };
};
