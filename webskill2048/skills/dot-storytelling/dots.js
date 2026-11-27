import { svgElement, watchStory } from '../../assets/story.js';

const story = document.querySelector('#dot-story');
const chart = document.querySelector('#dot-chart');
const legend = document.querySelector('#dot-legend');
const scenes = [
  [['全部', 100, '#53536f']],
  [['公立學校', 67, '#703e81'], ['私立學校', 33, '#226658']],
  [['應屆畢業', 83, '#703e81'], ['記者進修', 8, '#226658'], ['其他背景', 9, '#9b4551']],
  [['學術論文', 56, '#703e81'], ['文字報導', 26, '#226658'], ['影像報導', 5, '#9b4551'], ['多媒體報導', 13, '#745a29']]
];

const dots = Array.from({ length: 100 }, (_, id) => svgElement('circle', { r: 8, 'data-id': id }));
chart.append(...dots);

function orderedIds(sceneIndex) {
  const ids = dots.map((_, id) => id);
  if (!sceneIndex) return ids;
  let seed = 721 + sceneIndex * 613;
  for (let i = ids.length - 1; i > 0; i--) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    const choice = Math.floor(seed / 4294967296 * (i + 1));
    [ids[i], ids[choice]] = [ids[choice], ids[i]];
  }
  return ids;
}

function makeLayout(scene, sceneIndex) {
  const ids = orderedIds(sceneIndex);
  const layout = [];
  const pitch = 24, rows = 5, gap = 20;
  const columns = scene.map(([, count]) => Math.ceil(count / rows));
  const width = columns.reduce((total, n) => total + n * pitch, 0) + gap * (scene.length - 1);
  let left = (620 - width) / 2;
  let slot = 0;
  for (const [group, [, count, fill]] of scene.entries()) {
    for (let index = 0; index < count; index++) {
      layout[ids[slot++]] = {
        x: left + (Math.floor(index / rows) + .5) * pitch,
        y: 17 + (index % rows + .5) * pitch,
        fill
      };
    }
    left += columns[group] * pitch + gap;
  }
  return layout;
}

const layouts = scenes.map(makeLayout);
watchStory(story, (_, index) => {
  dots.forEach((dot, id) => {
    const { x, y, fill } = layouts[index][id];
    dot.style.transform = `translate(${x}px, ${y}px)`;
    dot.style.fill = fill;
  });
  legend.replaceChildren(...scenes[index].map(([name, value, color]) => {
    const row = document.createElement('li');
    const swatch = document.createElement('span');
    swatch.style.backgroundColor = color;
    swatch.setAttribute('aria-hidden', 'true');
    row.append(swatch, `${name} ${value}%`);
    return row;
  }));
});
