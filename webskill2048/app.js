"use strict";

const svgNamespace = "http://www.w3.org/2000/svg";

function svgNode(tag, attributes = {}) {
  const node = document.createElementNS(svgNamespace, tag);
  for (const [name, value] of Object.entries(attributes)) {
    node.setAttribute(name, value);
  }
  return node;
}

function clamp01(value) {
  return Math.max(0, Math.min(1, value));
}

// Batch reads and writes to one frame when the scroll position or viewport changes.
function onViewportChange(render) {
  let frame = 0;
  function schedule() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      render();
    });
  }
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  schedule();
}

function setupCamera() {
  const track = document.querySelector(".camera-track");
  const stage = track.querySelector(".camera-lab");
  const viewport = stage.querySelector(".camera-image");
  const world = stage.querySelector(".camera-world");
  const path = stage.querySelector("#camera-path");
  const slider = stage.querySelector("#camera-progress");
  const scrollToggle = stage.querySelector(".scroll-toggle");
  const value = stage.querySelector(".camera-progress-value");
  const coordinates = stage.querySelector(".camera-coordinates");
  const length = path.getTotalLength();
  let scrolling = false;
  let progress = 0;

  function scrollRange() {
    const stickyTop = parseFloat(getComputedStyle(stage).top);
    return {
      start: track.getBoundingClientRect().top + scrollY - stickyTop,
      distance: Math.max(1, track.offsetHeight - stage.offsetHeight)
    };
  }

  function seekScroll() {
    const { start, distance } = scrollRange();
    scrollTo(0, start + progress * distance);
  }

  function render() {
    const { clientWidth: width, clientHeight: height } = viewport;
    const point = path.getPointAtLength(progress * length);
    // The route stays at least 280px from either side and 225px from either end.
    const scale = Math.max(1, width / 560, height / 450);
    const x = width / 2 - point.x * scale;
    const y = height / 2 - point.y * scale;
    world.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
    const percent = Math.round(progress * 100);
    slider.value = percent;
    value.value = `${percent}%`;
    coordinates.textContent = `X ${Math.round(point.x)} · Y ${Math.round(point.y)}`;
  }

  slider.addEventListener("input", () => {
    progress = Number(slider.value) / 100;
    if (scrolling) seekScroll();
    render();
  });

  scrollToggle.addEventListener("click", () => {
    scrolling = !scrolling;
    track.classList.toggle("is-scrolling", scrolling);
    scrollToggle.setAttribute("aria-pressed", String(scrolling));
    scrollToggle.textContent = scrolling ? "結束頁面捲動模式" : "改用頁面捲動";
    if (scrolling) {
      seekScroll();
    } else {
      track.scrollIntoView({ block: "start" });
    }
  });

  onViewportChange(() => {
    if (scrolling) {
      const { start, distance } = scrollRange();
      progress = clamp01((scrollY - start) / distance);
    }
    render();
  });
}

async function setupMap() {
  const lab = document.querySelector(".map-lab");
  const status = lab.querySelector(".map-status");
  const select = lab.querySelector("#county-select");
  const buttons = [...lab.querySelectorAll("[data-map-group]")];
  const groups = {
    all: [],
    metros: ["臺北市", "新北市", "桃園市", "臺中市", "臺南市", "高雄市"],
    islands: ["澎湖縣", "金門縣", "連江縣"]
  };

  try {
    const response = await fetch("assets/taiwan-counties.json");
    if (!response.ok) throw new Error(`Map data returned HTTP ${response.status}`);
    const counties = await response.json();
    const defs = lab.querySelector("#map-shapes");
    const base = lab.querySelector("#map-base");
    const raised = lab.querySelector("#map-raised");
    const nodes = new Map();

    for (const [index, county] of counties.entries()) {
      const id = `county-${index}`;
      defs.append(svgNode("path", { id, d: county.d }));
      const flat = svgNode("use", { href: `#${id}`, class: "map-base-county" });
      const title = svgNode("title");
      title.textContent = county.name;
      flat.append(title);
      flat.addEventListener("click", () => show("county", county.name));
      base.append(flat);

      const [x, y] = county.label;
      const island = groups.islands.includes(county.name);
      const tile = svgNode("g", { class: "map-tile" });
      tile.style.setProperty("--shift-x", `${island ? 0 : (x - 330) * .09}px`);
      tile.style.setProperty("--shift-y", `${island ? -13 : (y - 395) * .09 - 20}px`);
      const shape = svgNode("g", { transform: `translate(${x} ${y}) scale(.94) translate(${-x} ${-y})` });
      for (const depth of [10, 8, 6, 4, 2]) {
        shape.append(svgNode("use", { href: `#${id}`, class: "map-side", transform: `translate(0 ${depth})` }));
      }
      shape.append(svgNode("use", { href: `#${id}`, class: "map-face" }));
      tile.append(shape);
      nodes.set(county.name, { flat, tile });
    }

    // Draw northern polygons last so their raised edges stay visible.
    for (const county of [...counties].sort((a, b) => b.label[1] - a.label[1])) {
      raised.append(nodes.get(county.name).tile);
    }
    for (const name of [...nodes.keys()].sort((a, b) => a.localeCompare(b, "zh-Hant-TW"))) {
      select.add(new Option(name, name));
    }

    function show(group, county = "") {
      const names = group === "county" ? [county] : groups[group];
      select.value = county;
      for (const [name, { flat, tile }] of nodes) {
        const active = names.includes(name);
        flat.classList.toggle("active", active);
        tile.classList.toggle("active", active);
      }
      for (const button of buttons) {
        button.setAttribute("aria-pressed", String(button.dataset.mapGroup === group));
      }
      status.textContent = group === "all" ? "完整底圖顯示 22 個縣市。" : `浮起的區域為${names.join("、")}。`;
    }

    select.addEventListener("change", () => show(select.value ? "county" : "all", select.value));
    for (const button of buttons) {
      button.addEventListener("click", () => show(button.dataset.mapGroup));
    }
    show("all");
  } catch (error) {
    console.error(error);
    status.textContent = "縣市輪廓載入失敗。可參考下方的地圖案例與資料。";
    select.disabled = true;
    for (const button of buttons) button.disabled = true;
  }
}

function setupDots() {
  const story = document.querySelector(".dots-story");
  const lab = story.querySelector(".dots-lab");
  const grid = lab.querySelector("#dot-grid");
  const title = lab.querySelector("#dot-stage-title");
  const legend = lab.querySelector("#dot-legend");
  const steps = [...story.querySelectorAll("[data-dot-step]")];
  const buttons = [...lab.querySelectorAll("[data-dot-stage]")];
  const palette = ["#3f786a", "#c06e4f", "#a5843c", "#747e9e"];
  const stages = [
    { groups: [["公立學校", 67], ["私立學校", 33]], stride: 1, offset: 0 },
    { groups: [["應屆畢業", 83], ["記者進修", 8], ["其他背景", 9]], stride: 37, offset: 13 },
    { groups: [["學術論文", 56], ["文字報導", 26], ["影像報導", 5], ["多媒體報導", 13]], stride: 61, offset: 6 }
  ];
  const dots = Array.from({ length: 100 }, (_, id) => {
    const dot = svgNode("circle", { r: 6.3, class: "unit-dot", "data-dot-id": id });
    grid.append(dot);
    return dot;
  });
  let active = -1;

  function show(index) {
    if (index === active) return;
    active = index;
    const { groups, stride, offset } = stages[index];
    const colors = groups.flatMap(([, count], group) => Array(count).fill(palette[group]));
    // A stride coprime with 100 visits every grid slot exactly once.
    for (const [id, dot] of dots.entries()) {
      const slot = (id * stride + offset) % 100;
      const x = 12 + Math.floor(slot / 5) * 20.8;
      const y = 13 + (slot % 5) * 21;
      dot.style.transform = `translate(${x}px, ${y}px)`;
      dot.style.fill = colors[slot];
    }
    title.textContent = steps[index].querySelector(".kicker").textContent;
    legend.replaceChildren(...groups.map(([label, count], group) => {
      const item = document.createElement("li");
      const swatch = document.createElement("span");
      swatch.className = "legend-swatch";
      swatch.style.background = palette[group];
      item.append(swatch, `${label} ${count}%`);
      return item;
    }));
    steps.forEach((step, i) => step.classList.toggle("current", i === index));
    buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
  }

  function anchorLine() {
    const top = parseFloat(getComputedStyle(lab).top) || 0;
    const singleColumn = matchMedia("(max-width: 600px)").matches;
    return singleColumn
      ? Math.min(innerHeight - 60, top + lab.offsetHeight + 45)
      : Math.max(top + 45, innerHeight * .34);
  }

  for (const [index, button] of buttons.entries()) {
    button.addEventListener("click", () => {
      show(index);
      const offset = steps[index].getBoundingClientRect().top + scrollY - anchorLine() + 2;
      if (Math.abs(offset - scrollY) > 2) scrollTo(0, offset);
    });
  }

  onViewportChange(() => {
    const anchor = anchorLine();
    const index = steps.findLastIndex(step => step.getBoundingClientRect().top <= anchor);
    show(Math.max(0, index));
  });
}

setupCamera();
setupMap();
setupDots();
