const decode = async (src: string) => {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
};

const loadSvg = async (url: string) => {
  const svg = new DOMParser().parseFromString(await (await fetch(url)).text(), 'image/svg+xml').documentElement;
  svg.setAttribute('width', '256');
  svg.setAttribute('height', '256');
  const href = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' }));
  try {
    const img = new Image();
    img.src = href;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(href);
  }
};

export const loadIcon = (url: string) => loadSvg(url).catch(() => decode('/main.png'));

export const orbCanvas = (label: string, img?: HTMLImageElement) => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const g = canvas.getContext('2d')!;
  const fill = g.createRadialGradient(90, 70, 10, 128, 128, 120);
  fill.addColorStop(0, '#ffffff');
  fill.addColorStop(0.7, '#ffffff');
  fill.addColorStop(1, '#e9d5ff');
  g.beginPath();
  g.arc(128, 128, 116, 0, Math.PI * 2);
  g.fillStyle = fill;
  g.fill();
  g.lineWidth = 10;
  g.strokeStyle = '#c084fc';
  g.stroke();
  if (img) g.drawImage(img, 64, 64, 128, 128);
  else {
    g.fillStyle = '#5b21b6';
    g.font = 'bold 40px sans-serif';
    g.textAlign = 'center';
    g.fillText(label, 128, 142, 200);
  }
  return canvas;
};
