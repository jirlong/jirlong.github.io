export function svgElement(tag, attributes = {}) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
}

export function watchStory(story, onChange) {
  const figure = story.querySelector('.story-figure');
  const steps = [...story.querySelectorAll('.story-step')];
  const links = [...story.querySelectorAll('.step-nav a')];
  const mobile = matchMedia('(max-width: 760px)');
  let frame = 0;
  let current = -1;

  function update() {
    frame = 0;
    const line = mobile.matches ? figure.offsetHeight + 30 : innerHeight * .55;
    const distance = step => {
      const rect = step.getBoundingClientRect();
      return Math.abs(rect.top + (mobile.matches ? 0 : rect.height / 2) - line);
    };
    const closest = steps.reduce((first, second) => distance(second) < distance(first) ? second : first);
    const index = steps.indexOf(closest);
    if (current === index) return;

    current = index;
    for (const [i, step] of steps.entries()) {
      step.classList.toggle('is-active', i === index);
      if (i === index) links[i].setAttribute('aria-current', 'step');
      else links[i].removeAttribute('aria-current');
    }
    onChange(closest, index);
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  function measure() {
    story.style.setProperty('--story-figure-height', `${figure.offsetHeight}px`);
    schedule();
  }

  const first = steps.find(step => location.hash === '#' + step.id);
  measure();
  new ResizeObserver(measure).observe(figure);
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', measure);
  if (first) first.scrollIntoView();
  update();
}
