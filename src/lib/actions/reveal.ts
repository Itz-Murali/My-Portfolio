export const reveal = (node: HTMLElement, threshold = 0.1) => {
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      node.classList.add('visible');
      observer.disconnect();
    },
    { threshold }
  );
  observer.observe(node);
  return { destroy: () => observer.disconnect() };
};
