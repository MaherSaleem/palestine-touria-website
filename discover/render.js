// Use a copy of the still drawing at a known size, with embedded Readex fonts.
async (image) => {
  const panel = document.getElementById('main');
  const isSign = !!image.src;
  const width = isSign ? 440 : 1200;
  const height = isSign ? 440 : Math.round(width * image.height / image.width);
  panel.style.cssText = 'width:'+width+'px;max-width:none;margin:0;padding:0;background:white';
  panel.innerHTML = isSign ? '<img alt="">' : image.svg;
  const item = panel.firstElementChild;
  if (isSign) {
    item.src = image.src;
    await item.decode();
  }
  item.style.cssText = 'display:block;object-fit:contain;max-width:none;max-height:none;width:'+width+'px;height:'+height+'px';
  await document.fonts.ready;
  return [width,height];
}
