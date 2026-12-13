/**
 * Exportiert den geschmückten Weihnachtsbaum (ohne UI) als hochauflösendes PNG-Bild.
 */
import { createTreeSVG, createOrnamentSVG } from './ornaments.js';

export async function exportTreeAsPNG(placedOrnaments) {
  const width = 900;
  const height = 1080;

  // Eigenständiges Export-SVG aufbauen
  const parser = new DOMParser();
  const treeDoc = parser.parseFromString(createTreeSVG(), 'image/svg+xml');
  const treeSvg = treeDoc.documentElement;
  treeSvg.setAttribute('width', String(width));
  treeSvg.setAttribute('height', String(height));
  treeSvg.setAttribute('viewBox', '0 0 360 430');

  // Freundlicher winterlicher Hintergrund im Export-Bild
  const bgRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  bgRect.setAttribute('x', '0');
  bgRect.setAttribute('y', '0');
  bgRect.setAttribute('width', '360');
  bgRect.setAttribute('height', '430');
  bgRect.setAttribute('rx', '24');
  bgRect.setAttribute('fill', '#eef7ff');
  treeSvg.insertBefore(bgRect, treeSvg.firstChild);

  // Platzierte Schmuckstücke in das Export-SVG einbetten
  const ornamentSize = 42;
  for (const item of placedOrnaments) {
    const ornDoc = parser.parseFromString(
      createOrnamentSVG(item.typeId, item.colorId),
      'image/svg+xml'
    );
    const ornSvg = ornDoc.documentElement;
    const cx = (item.xPct / 100) * 360;
    const cy = (item.yPct / 100) * 430;

    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute(
      'transform',
      `translate(${(cx - ornamentSize / 2).toFixed(1)}, ${(cy - ornamentSize / 2).toFixed(1)})`
    );

    ornSvg.setAttribute('width', String(ornamentSize));
    ornSvg.setAttribute('height', String(ornamentSize));
    g.appendChild(ornSvg);
    treeSvg.appendChild(g);
  }

  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(treeSvg);
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      URL.revokeObjectURL(url);

      canvas.toBlob((pngBlob) => {
        if (!pngBlob) {
          reject(new Error('PNG-Erstellung fehlgeschlagen'));
          return;
        }
        const dlUrl = URL.createObjectURL(pngBlob);
        const link = document.createElement('a');
        link.href = dlUrl;
        link.download = 'mein-weihnachtsbaum.png';
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(dlUrl), 1500);
        resolve();
      }, 'image/png');
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}
