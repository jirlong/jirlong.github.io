import { svgElement, watchStory } from '../../assets/story.js';
import { displayPolygons, fitProjection, loadTopology, nationalPaths, polygonPath } from './geometry.js';

const boundaryMap = document.querySelector('#boundary-map');
const count = document.querySelector('#area-count');
const detail = document.querySelector('#region-detail');
const countySelect = document.querySelector('#county-select');
const townSelect = document.querySelector('#town-select');
const featureSelect = document.querySelector('#feature-select');
const levelLinks = [...document.querySelectorAll('#level-nav a')];
const collator = new Intl.Collator('zh-Hant-TW');
const countyData = loadTopology('county');
let revision = 0;

function currentLevel() {
  const value = new URLSearchParams(location.search).get('level');
  return levelLinks.some(link => link.dataset.level === value) ? value : 'county';
}

function fillSelect(select, entries, selected) {
  const sorted = [...entries].sort((a, b) => collator.compare(a.name, b.name));
  select.replaceChildren(...sorted.map(({ name, id }) => new Option(name, id)));
  if (sorted.some(entry => entry.id === selected)) select.value = selected;
}

function makePath(d, id, name) {
  const path = svgElement('path', { d, 'data-code': id });
  const title = svgElement('title');
  title.textContent = `${name} (${id})`;
  path.append(title);
  return path;
}

function showSelected() {
  const name = featureSelect.selectedOptions[0]?.textContent;
  const selected = featureSelect.value;
  for (const path of boundaryMap.querySelectorAll('.map-base path')) {
    path.classList.toggle('is-selected', path.dataset.code === selected);
  }
  detail.textContent = name ? `${name} · ${selected}` : '請選擇行政區';
}

async function renderBoundary() {
  const run = ++revision;
  const level = currentLevel();
  count.textContent = '正在載入圖資…';
  detail.textContent = '請選擇行政區';
  boundaryMap.replaceChildren();
  document.querySelector('#feature-field').hidden = true;
  document.querySelector('#county-field').hidden = level === 'county';
  document.querySelector('#town-field').hidden = true;
  for (const link of levelLinks) {
    if (link.dataset.level === level) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }

  try {
    const [counties, towns, villages] = await Promise.all([
      countyData,
      level === 'county' ? null : loadTopology('town'),
      level === 'village' ? loadTopology('village') : null
    ]);
    if (run !== revision) return;

    if (!countySelect.options.length) {
      fillSelect(countySelect, counties.features.map(({ id, properties }) => ({ id, name: properties.COUNTYNAME })), '63000');
    }

    let paths, frames;
    if (level === 'county') {
      ({ paths, frames } = nationalPaths(counties));
    } else {
      const countyTowns = towns.features.filter(feature => feature.properties.COUNTYCODE === countySelect.value);
      let dataset = towns;
      let features = countyTowns;
      if (level === 'village') {
        const previous = townSelect.value || '63000050';
        fillSelect(townSelect, countyTowns.map(({ id, properties }) => ({ id, name: properties.TOWNNAME })), previous);
        document.querySelector('#town-field').hidden = false;
        dataset = villages;
        features = villages.features.filter(feature => feature.properties.TOWNCODE === townSelect.value);
      }
      if (!features.length) {
        count.textContent = '此區域在圖資版本中沒有對應資料。';
        return;
      }
      const areas = features.map(feature => ({ feature, polygons: displayPolygons(dataset.polygons(feature)) }));
      const project = fitProjection(areas.flatMap(area => area.polygons), [24, 22, 362, 406]);
      paths = areas.map(({ feature, polygons }) => ({ feature, d: polygonPath(polygons, project) }));
    }

    const field = { county: 'COUNTYNAME', town: 'TOWNNAME', village: 'VILLNAME' }[level];
    const base = svgElement('g', { class: 'map-base' });
    const entries = paths.map(({ feature, d }) => {
      const name = feature.properties[field] ?? `未命名面域 ${feature.id.slice(8)}`;
      base.append(makePath(d, feature.id, name));
      return { id: feature.id, name };
    });
    if (frames) boundaryMap.append(frames);
    boundaryMap.append(base);
    fillSelect(featureSelect, entries, '');
    featureSelect.add(new Option('請選擇行政區', ''), 0);
    featureSelect.value = '';
    document.querySelector('#feature-field').hidden = false;
    const unit = { county: '個縣市', town: '個鄉鎮市區', village: '筆村里層級面域' }[level];
    count.textContent = `${entries.length} ${unit}`;
  } catch (error) {
    if (run !== revision) return;
    count.textContent = '圖資載入失敗。請重新整理，或選擇其他圖層。';
    console.error(error);
  }
}

boundaryMap.addEventListener('click', event => {
  const path = event.target.closest('[data-code]');
  if (!path) return;
  featureSelect.value = path.dataset.code;
  showSelected();
});
featureSelect.addEventListener('change', showSelected);
countySelect.addEventListener('change', renderBoundary);
townSelect.addEventListener('change', renderBoundary);
for (const link of levelLinks) {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (link.dataset.level !== currentLevel()) {
      history.pushState(null, '', link.href);
      renderBoundary();
    }
  });
}
addEventListener('popstate', renderBoundary);
renderBoundary();

const story = document.querySelector('#map-story');
const raisedMap = story.querySelector('#raised-map');
const caption = story.querySelector('#raised-caption');

countyData.then(data => {
  const { frames, paths } = nationalPaths(data);
  const base = svgElement('g', { class: 'map-base' });
  const raised = svgElement('g', { class: 'map-raised', 'aria-hidden': 'true' });
  const layers = new Map();
  for (const { feature, d } of paths) {
    const name = feature.properties.COUNTYNAME;
    base.append(makePath(d, feature.id, name));
    const region = svgElement('g', { 'data-code': feature.id });
    region.append(svgElement('path', { d, class: 'side' }), svgElement('path', { d, class: 'top' }));
    raised.append(region);
    layers.set(feature.id, { region, name });
  }
  raisedMap.append(frames, base, raised);
  watchStory(story, step => {
    const selected = step.dataset.counties.split(',').filter(Boolean);
    for (const [id, { region }] of layers) region.classList.toggle('is-active', selected.includes(id));
    caption.textContent = selected.length
      ? selected.map(id => layers.get(id).name).join('、')
      : '全國 22 縣市。離島以移位小圖呈現。';
  });
}).catch(error => {
  caption.textContent = '縣市圖資載入失敗。請重新整理。';
  console.error(error);
});
