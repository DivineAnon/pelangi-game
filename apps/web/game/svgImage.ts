/** Neither Phaser nor three.js can load data URIs of SVG art reliably, so the art becomes an image first. */
export async function svgImage(svg: string, size = 256): Promise<HTMLImageElement> {
  const img = new Image(size, size);
  img.src = `data:image/svg+xml,${encodeURIComponent(svg.replace('<svg ', `<svg width="${size}" height="${size}" `))}`;
  await img.decode();
  return img;
}
