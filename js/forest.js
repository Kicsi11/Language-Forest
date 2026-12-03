const LEAF_GREENS = ["#1E4D3B", "#2D6A4F", "#3A7D5C", "#245844"];

function seededRandom(seed) {
  let x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

function createTaperedLimb(x1, y1, x2, y2, w1, w2, curveOffset = 0) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  const mx = (x1 + x2) / 2 + nx * curveOffset;
  const my = (y1 + y2) / 2 + ny * curveOffset;
  const mw = (w1 + w2) / 2;

  const p1L = [x1 + nx * (w1 / 2), y1 + ny * (w1 / 2)];
  const p1R = [x1 - nx * (w1 / 2), y1 - ny * (w1 / 2)];
  const pmL = [mx + nx * (mw / 2), my + ny * (mw / 2)];
  const pmR = [mx - nx * (mw / 2), my - ny * (mw / 2)];
  const p2L = [x2 + nx * (w2 / 2), y2 + ny * (w2 / 2)];
  const p2R = [x2 - nx * (w2 / 2), y2 - ny * (w2 / 2)];

  return (
    "M " + p1L[0] + "," + p1L[1] +
    " Q " + pmL[0] + "," + pmL[1] + " " + p2L[0] + "," + p2L[1] +
    " L " + p2R[0] + "," + p2R[1] +
    " Q " + pmR[0] + "," + pmR[1] + " " + p1R[0] + "," + p1R[1] +
    " Z"
  );
}

function drawLeafCluster(group, seed, label) {
  const blades = [
    { angle: -34, scale: 0.85, color: LEAF_GREENS[seed % 4] },
    { angle: 32, scale: 0.85, color: LEAF_GREENS[(seed + 1) % 4] },
    { angle: 0, scale: 1.05, color: LEAF_GREENS[(seed + 2) % 4] }
  ];

  blades.forEach(b => {
    const leafG = group.append("g")
      .attr("transform", "rotate(" + b.angle + ") scale(" + b.scale + ")");

    leafG.append("path")
      .attr("class", "leaf-blade")
      .attr("fill", b.color)
      .attr("d", "M 0,0 C -9,-10 -8,-24 0,-32 C 8,-24 9,-10 0,0 Z");

    leafG.append("path")
      .attr("class", "leaf-vein")
      .attr("d", "M 0,-3 L 0,-26");
  });

  group.append("text")
    .attr("class", "leaf-title")
    .attr("y", -36)
    .text(label);
}

function drawFallingLeaf(group, label, delaySec) {
  group.style("animation-delay", delaySec + "s");

  const blade = group.append("g").attr("transform", "rotate(38)");
  blade.append("path")
    .attr("class", "leaf-blade")
    .attr("fill", "#C67D2E")
    .attr("d", "M 0,0 C -8,-8 -7,-20 0,-27 C 7,-20 8,-8 0,0 Z");

  blade.append("path")
    .attr("class", "leaf-vein")
    .attr("d", "M 0,-2 L 0,-21");

  group.append("text")
    .attr("class", "extinct-label")
    .attr("y", 18)
    .text(label);
}

const leafCard = document.getElementById("leafCard");
const leafEyebrow = document.getElementById("leafEyebrow");
const leafTitle = document.getElementById("leafTitle");
const leafLineage = document.getElementById("leafLineage");
const leafDesc = document.getElementById("leafDesc");

document.getElementById("closeLeafCard").addEventListener("click", () => {
  leafCard.classList.add("hidden");
});

function openSpecimenCard({ eyebrow, title, lineage, desc, isExtinct = false }) {
  leafEyebrow.textContent = eyebrow;
  leafEyebrow.classList.toggle("extinct", isExtinct);
  leafTitle.textContent = title;
  leafLineage.textContent = lineage;
  leafDesc.textContent = desc || "Recorded in the Nyelva Language Forest.";
  leafCard.classList.remove("hidden");
}

const width = window.innerWidth;
const height = window.innerHeight;
const GROUND_Y = height * 0.78;

const svg = d3.select("#forestCanvas")
  .append("svg")
  .attr("width", "100%")
  .attr("height", "100%");

const world = svg.append("g");

const zoom = d3.zoom()
  .scaleExtent([0.35, 2.4])
  .on("zoom", e => world.attr("transform", e.transform));

svg.call(zoom);
fetch("data/forest.json")
  .then(res => res.json())
  .then(groves => {
    const jumpBar = document.getElementById("familyJumpBar");
    let cursorX = 240;
    let seedCounter = 1;

    const totalWidth = groves.reduce((acc, g) => acc + g.trees.length * 460 + 260, 800);

    const bgLayer = world.append("g");
    bgLayer.append("path")
      .attr("fill", "#EFECE3")
      .attr("d", "M -600," + GROUND_Y + " Q 250," + (GROUND_Y - 190) + " 1100," + (GROUND_Y - 40) + " T 2800," + (GROUND_Y - 90) + " L " + (totalWidth + 800) + "," + GROUND_Y + " Z");

    bgLayer.append("path")
      .attr("fill", "#E6E0D3")
      .attr("d", "M -600," + GROUND_Y + " Q 500," + (GROUND_Y - 110) + " 1400," + (GROUND_Y - 25) + " T " + (totalWidth + 800) + "," + (GROUND_Y - 60) + " L " + (totalWidth + 800) + "," + GROUND_Y + " Z");

    for (let bx = -100; bx < totalWidth + 400; bx += 290) {
      const bh = 110 + seededRandom(bx) * 70;
      const bgTree = bgLayer.append("g")
        .attr("transform", "translate(" + bx + ", " + (GROUND_Y - 18) + ")")
        .attr("opacity", 0.35);

      bgTree.append("rect")
        .attr("x", -4).attr("y", -bh * 0.45).attr("width", 8).attr("height", bh * 0.45)
        .attr("fill", "#9C9486");
      bgTree.append("ellipse")
        .attr("cx", 0).attr("cy", -bh * 0.65).attr("rx", 42).attr("ry", bh * 0.42)
        .attr("fill", "#B5B8A3");
    }

    world.append("rect")
      .attr("x", -800).attr("y", GROUND_Y)
      .attr("width", totalWidth + 1600).attr("height", 600)
      .attr("fill", "#EAE3D5");

    world.append("line")
      .attr("x1", -800).attr("y1", GROUND_Y)
      .attr("x2", totalWidth + 800).attr("y2", GROUND_Y)
      .attr("stroke", "#1C1917").attr("stroke-width", 1.5);

    groves.forEach(grove => {
      const groveStartX = cursorX;
      const treeCenters = [];

      grove.trees.forEach(treeData => {
        const isBonsai = treeData.size === "bonsai";
        const root = d3.hierarchy(treeData);
        const leafCount = root.leaves().length;
        const treeSpan = isBonsai ? 210 : Math.max(270, leafCount * 95);
        const treeHeight = isBonsai ? 260 : 390;

        const layout = d3.tree().size([treeSpan, treeHeight]);
        layout(root);

        root.descendants().forEach(d => {
          const s = seedCounter++;
          if (d.depth > 0) {
            const heightJitter = (seededRandom(s) - 0.5) * (isBonsai ? 26 : 48);
            const swayJitter = (seededRandom(s + 7) - 0.5) * 24;
            d.y = Math.max(65, d.y + heightJitter);
            d.x = d.x + swayJitter;
          }
        });

        const treeOriginX = cursorX;
        const centerX = treeOriginX + treeSpan / 2;
        treeCenters.push(centerX);

        const pill = document.createElement("button");
        pill.className = "jump-pill";
        pill.textContent = treeData.name;
        pill.addEventListener("click", () => {
          const t = d3.zoomIdentity.translate(width / 2 - centerX, 0).scale(1);
          svg.transition().duration(650).call(zoom.transform, t);
        });
        jumpBar.appendChild(pill);

        const treeG = world.append("g")
          .attr("transform", "translate(" + treeOriginX + ", " + GROUND_Y + ")");

        const rootBaseX = root.x;
        treeG.append("path")
          .attr("class", "wood-limb")
          .attr("d", "M " + (rootBaseX - 34) + ",0 Q " + (rootBaseX - 16) + ",-8 " + (rootBaseX - 13) + ",-36 L " + (rootBaseX + 13) + ",-36 Q " + (rootBaseX + 16) + ",-8 " + (rootBaseX + 34) + ",0 Z");

        treeG.selectAll(".wood-limb.branch")
          .data(root.links())
          .enter()
          .append("path")
          .attr("class", "wood-limb branch")
          .attr("d", d => {
            const w1 = Math.max(5, 22 - d.source.depth * 6);
            const w2 = Math.max(3, 15 - d.target.depth * 5);
            const curve = (d.target.x - d.source.x) * 0.16;
            return createTaperedLimb(d.source.x, -d.source.y, d.target.x, -d.target.y, w1, w2, curve);
          });

        const branchNodes = treeG.selectAll(".branch-knot")
          .data(root.descendants().filter(d => d.depth > 0 && d.children))
          .enter()
          .append("g")
          .attr("class", "branch-knot")
          .attr("transform", d => "translate(" + d.x + ", " + (-d.y) + ")")
          .on("click", (_, d) => {
            const path = d.ancestors().reverse().map(a => a.data.name).join(" › ");
            openSpecimenCard({
              eyebrow: "Sub-Branch",
              title: d.data.name,
              lineage: grove.grove + " › " + path,
              desc: d.data.desc
            });
          });

        branchNodes.append("circle").attr("r", 4.5);
        branchNodes.append("text")
          .attr("class", "branch-tag")
          .attr("y", 15)
          .text(d => d.data.name);

        const leafNodes = treeG.selectAll(".leaf-cluster")
          .data(root.leaves())
          .enter()
          .append("g")
          .attr("class", "leaf-cluster")
          .attr("transform", d => "translate(" + d.x + ", " + (-d.y) + ")")
          .on("click", (_, d) => {
            const path = d.ancestors().reverse().map(a => a.data.name).join(" › ");
            openSpecimenCard({
              eyebrow: "Living Language",
              title: d.data.name,
              lineage: grove.grove + " › " + path,
              desc: d.data.desc
            });
          });

        leafNodes.each(function(d, idx) {
          drawLeafCluster(d3.select(this), idx + seedCounter, d.data.name);
        });

        (treeData.fallingLeaves || []).forEach((ext, i) => {
          const offsetX = rootBaseX + (i % 2 === 0 ? -68 - i * 28 : 68 + i * 28);
          const offsetY = -125 - (i * 45);

          const fallG = treeG.append("g")
            .attr("class", "falling-leaf-group")
            .attr("transform", "translate(" + offsetX + ", " + offsetY + ")")
            .on("click", () => {
              openSpecimenCard({
                eyebrow: "Extinct / Ancestral",
                title: ext.name,
                lineage: grove.grove + " › " + treeData.name,
                desc: ext.desc,
                isExtinct: true
              });
            });

          drawFallingLeaf(fallG, ext.name, i * 1.1);
        });

        const plaque = treeG.append("g")
          .attr("class", "tree-plaque")
          .attr("transform", "translate(" + rootBaseX + ", 16)")
          .style("cursor", "pointer")
          .on("click", () => {
            openSpecimenCard({
              eyebrow: "Branch Tree",
              title: treeData.name,
              lineage: grove.grove,
              desc: treeData.desc
            });
          });

        plaque.append("rect")
          .attr("x", -76).attr("y", 0).attr("width", 152).attr("height", 44).attr("rx", 2);
        plaque.append("text")
          .attr("class", "tree-plaque-era").attr("y", 15)
          .text(treeData.era || "Branch");
        plaque.append("text")
          .attr("class", "tree-plaque-name").attr("y", 34)
          .text(treeData.name);

        cursorX += treeSpan + 150;
      });

      for (let i = 0; i < treeCenters.length - 1; i++) {
        const xA = treeCenters[i];
        const xB = treeCenters[i + 1];
        const midX = (xA + xB) / 2;
        world.append("path")
          .attr("class", "root-bridge")
          .attr("d", "M " + xA + "," + (GROUND_Y + 6) + " Q " + midX + "," + (GROUND_Y + 52) + " " + xB + "," + (GROUND_Y + 6));
      }

      const groveMidX = (groveStartX + (cursorX - 150)) / 2;
      world.append("text")
        .attr("class", "grove-banner")
        .attr("x", groveMidX)
        .attr("y", GROUND_Y + 95)
        .text("— " + grove.grove + " —");

      cursorX += 140;
    });
  })
  .catch(err => console.error("Error loading forest.json:", err));

document.getElementById("zoomInBtn").addEventListener("click", () => {
  svg.transition().duration(250).call(zoom.scaleBy, 1.3);
});

document.getElementById("zoomOutBtn").addEventListener("click", () => {
  svg.transition().duration(250).call(zoom.scaleBy, 0.75);
});

document.getElementById("resetViewBtn").addEventListener("click", () => {
  svg.transition().duration(500).call(zoom.transform, d3.zoomIdentity);
});
