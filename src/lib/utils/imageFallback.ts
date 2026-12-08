export const FALLBACK_IMAGE = '/main.png';

const swap = (img: HTMLImageElement) => {
  if (img.dataset.fallback || img.getAttribute('src') === FALLBACK_IMAGE) return;
  img.dataset.fallback = '1';
  img.removeAttribute('srcset');
  img.src = FALLBACK_IMAGE;
};

export const installImageFallback = () => {
  const onError = (event: Event) => {
    if (event.target instanceof HTMLImageElement) swap(event.target);
  };
  document.addEventListener('error', onError, true);
  document.querySelectorAll('img').forEach((img) => {
    if (img.complete && img.naturalWidth === 0 && img.currentSrc) swap(img);
  });
  return () => document.removeEventListener('error', onError, true);
};
