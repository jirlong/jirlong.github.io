import { svgElement } from '../../assets/story.js';

const cache = new Map();

export function loadTopology(level) {
  if (!cache.has(level)) {
    const pending = fetch(new URL(`data/${level}.topo.json`, import.meta.url))
      .then(response => {
        if (!response.ok) throw new Error(`Failed to load ${level}: ${response.status}`);
        return response.json();
      })
      .then(topology => {
        const { scale, translate } = topology.transform;
        const arcs = [];
        function getArc(rawIndex) {
          const index = rawIndex < 0 ? ~rawIndex : rawIndex;
          if (!arcs[index]) {
            let x = 0, y = 0;
            arcs[index] = topology.arcs[index].map(([dx, dy]) => {
              x += dx;
              y += dy;
              return [x * scale[0] + translate[0], y * scale[1] + translate[1]];
            });
          }
          return rawIndex < 0 ? [...arcs[index]].reverse() : arcs[index];
        }

        return {
          features: topology.objects[level].geometries,
          source: topology.source,
          polygons(feature) {
            const polygons = feature.type === 'Polygon' ? [feature.arcs] : feature.arcs;
            return polygons.map(polygon => polygon.map(ring =>
              ring.flatMap((arc, index) => index ? getArc(arc).slice(1) : getArc(arc))
            ));
          }
        };
      })
      .catch(error => {
        cache.delete(level);
        throw error;
      });
    cache.set(level, pending);
  }
  return cache.get(level);
}

export function fitProjection(polygons, [left, top, width, height]) {
  let west = Infinity, east = -Infinity, south = Infinity, north = -Infinity;
  for (const rings of polygons) {
    for (const [lng, lat] of rings[0]) {
      west = Math.min(lng, west);
      east = Math.max(lng, east);
      south = Math.min(lat, south);
      north = Math.max(lat, north);
    }
  }
  const latScale = Math.cos((south + north) / 2 * Math.PI / 180);
  const scale = Math.min(width / Math.max((east - west) * latScale, 1e-8), height / Math.max(north - south, 1e-8));
  return ([lng, lat]) => [
    left + width / 2 + (lng - (west + east) / 2) * latScale * scale,
    top + height / 2 - (lat - (south + north) / 2) * scale
  ];
}

export function polygonPath(polygons, project) {
  return polygons.flatMap(rings => rings.map(ring => {
    const points = ring.map(point => project(point).map(value => value.toFixed(1)).join(','));
    return `M${points.join('L')}Z`;
  })).join('');
}

const insets = [
  ['09007', '馬祖', 12, 70],
  ['09020', '金門', 12, 179],
  ['10016', '澎湖', 12, 288]
];

function closeToTaiwan(polygon) {
  const [lng, lat] = polygon[0][0];
  return lng > 117.8 && lng < 122.2 && lat > 21.85 && lat < 26.6;
}

export function displayPolygons(polygons) {
  const near = polygons.filter(closeToTaiwan);
  return near.length ? near : polygons;
}

export function nationalPaths(dataset) {
  const indexed = dataset.features.map(feature => ({
    feature,
    polygons: displayPolygons(dataset.polygons(feature))
  }));
  const mainland = indexed.filter(({ feature }) => !insets.some(([code]) => code === feature.id));
  const mainProjection = fitProjection(mainland.flatMap(item => item.polygons), [132, 20, 262, 416]);
  const paths = mainland.map(({ feature, polygons }) => ({ feature, d: polygonPath(polygons, mainProjection) }));
  const frames = svgElement('g', { class: 'map-frames', 'aria-hidden': 'true' });

  for (const [id, name, x, y] of insets) {
    const { feature, polygons } = indexed.find(item => item.feature.id === id);
    const rect = svgElement('rect', { x, y, width: 90, height: 86, rx: 3 });
    const label = svgElement('text', { x: x + 9, y: y + 16 });
    label.textContent = name;
    frames.append(rect, label);
    const project = fitProjection(polygons, [x + 10, y + 25, 70, 51]);
    paths.push({ feature, d: polygonPath(polygons, project) });
  }
  return { frames, paths };
}
