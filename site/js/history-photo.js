// About history: photo buttons next to entry titles.
//   - Hover or keyboard focus (devices with a mouse): a preview pops up next to the button.
//   - Click / tap (every device): the photo opens centred over a dimmed page; tap outside,
//     the close button, the photo button again or Esc closes it.
// The photo is sized to fit the screen (see .history-photo-pop in site.css).
(() => {
  const buttons = Array.from(document.querySelectorAll('[data-photo]'));
  if (!buttons.length) return;

  const backdrop = document.createElement('div');
  backdrop.className = 'history-photo-backdrop';
  backdrop.hidden = true;
  const pop = document.createElement('figure');
  pop.className = 'history-photo-pop';
  pop.hidden = true;
  pop.setAttribute('role', 'dialog');
  pop.setAttribute('aria-modal', 'false');
  const image = document.createElement('img');
  image.alt = '';
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'history-photo-pop__close';
  close.setAttribute('aria-label', 'Close photo');
  close.innerHTML = '<ion-icon name="close" aria-hidden="true"></ion-icon>';
  pop.append(close, image);
  document.body.append(backdrop, pop);

  const canHover = matchMedia('(hover: hover) and (pointer: fine)');
  let owner = null;     // button whose photo is showing
  let modal = false;
  const MARGIN = 12;

  function place() {
    if (modal || !owner) return;
    const target = owner.getBoundingClientRect();
    const box = pop.getBoundingClientRect();
    const below = target.bottom + 8;
    const top = below + box.height <= innerHeight - MARGIN ? below : Math.max(MARGIN, target.top - 8 - box.height);
    const left = Math.min(Math.max(MARGIN, target.left + target.width / 2 - box.width / 2), innerWidth - MARGIN - box.width);
    pop.style.top = `${Math.round(top)}px`;
    pop.style.left = `${Math.round(Math.max(MARGIN, left))}px`;
  }

  function show(button, asModal) {
    if (owner && owner !== button) owner.setAttribute('aria-expanded', 'false');
    owner = button;
    modal = asModal;
    image.alt = button.dataset.photoAlt || '';
    if (image.getAttribute('src') !== button.dataset.photo) image.src = button.dataset.photo;
    pop.classList.toggle('is-modal', modal);
    pop.setAttribute('aria-modal', String(modal));
    pop.style.top = pop.style.left = '';
    pop.hidden = false;
    backdrop.hidden = !modal;
    button.setAttribute('aria-expanded', 'true');
    place();
    if (modal) close.focus();
  }

  function hide() {
    if (!owner) return;
    const was = owner;
    owner.setAttribute('aria-expanded', 'false');
    owner = null;
    pop.hidden = true;
    backdrop.hidden = true;
    if (modal) was.focus();
    modal = false;
  }

  image.addEventListener('load', place);
  buttons.forEach(button => {
    button.addEventListener('click', event => {
      event.preventDefault();
      if (owner === button && modal) hide();
      else show(button, true);
    });
    button.addEventListener('mouseenter', () => { if (canHover.matches && !modal) show(button, false); });
    button.addEventListener('mouseleave', () => { if (canHover.matches && !modal) hide(); });
    button.addEventListener('focus', () => { if (canHover.matches && !modal) show(button, false); });
    button.addEventListener('blur', () => { if (!modal) hide(); });
  });
  close.addEventListener('click', hide);
  backdrop.addEventListener('click', hide);
  document.addEventListener('keydown', event => { if (event.key === 'Escape') hide(); });
  addEventListener('resize', place);
  addEventListener('scroll', () => { if (!modal) hide(); }, {passive: true});
})();
