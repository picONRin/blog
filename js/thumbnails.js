// Preview only; original artwork remains untouched.
window.PicoffeeThumbnail = function(img, original) {
  const thumb = (window.PICOFFEE_THUMBNAILS || {})[original];
  img.loading = 'lazy'; img.decoding = 'async'; img.fetchPriority = 'low';
  if (thumb) img.addEventListener('error', () => { img.src = original; }, {once:true});
  img.src = thumb || original;
};
document.querySelectorAll('#shiContent img[data-original]').forEach(img => window.PicoffeeThumbnail(img,img.dataset.original));
