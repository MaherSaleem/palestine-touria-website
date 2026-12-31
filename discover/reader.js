// Reuse the driving course player. Keep the accessible still in place until playback.
const scenes = JSON.parse(document.getElementById('timelines').textContent)
const lessonScene = id => scenes[id]
for (const controls of document.querySelectorAll('.motion')) {
  const template = controls.closest('.sample').querySelector('template')
  const poster = template.previousElementSibling
  function activate() {
    if (poster.isConnected) poster.replaceWith(template.content.cloneNode(true))
  }
  controls.addEventListener('click', activate, true)
  controls.addEventListener('input', activate, true)
  controls.hidden = false
}
