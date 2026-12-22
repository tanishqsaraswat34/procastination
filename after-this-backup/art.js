"use strict";
const Art = (() => {
  const palette = {
    k: "#282738",
    h: "#544356",
    s: "#e5ad8b",
    f: "#ffd0ac",
    a: "#edb272",
    l: "#dcc2ac",
    m: "#cdbcd0",
    d: "#727988",
    g: "#9ab5a2",
    b: "#777fac",
    w: "#f2e9cb",
    r: "#a16c6e",
  };
  const person = [
    "      hhhhhhh       ",
    "     hhhhhhhhh      ",
    "    hhhsfssshhh     ",
    "    hhssfssfshh     ",
    "    hhsfskskshh     ",
    "      sfsssss       ",
    "      sssrss        ",
    "     bbgggggbb      ",
    "    bbbgggggbbb     ",
    "    bbbgggggbbb     ",
    "    bssgggggssb     ",
    "     sfgggggfs      ",
    "      kkkkkkk       ",
    "     kkk   kkk      ",
  ];
  function rect(x, px, py, w, h, col) {
    x.fillStyle = col;
    x.fillRect(Math.round(px), Math.round(py), w, h);
  }
  function sprite(x, map, px, py, s) {
    map.forEach((row, y) =>
      [...row].forEach((v, j) => {
        if (palette[v]) rect(x, px + j * s, py + y * s, s, s, palette[v]);
      }),
    );
  }
  const layer = document.createElement("canvas");
  layer.width = 500;
  layer.height = 180;
  const x = layer.getContext("2d");
  const rnd = (n, m) =>
    (((Math.sin(n * 127.1 + m * 311.7) * 43758.5453) % 1) + 1) % 1;
  function draw(ctx, t, work, mode, elapsed, phase) {
    x.clearRect(0, 0, 500, 180);
    const night = Math.min(1, elapsed / 90);
    rect(x, 0, 0, 500, 180, "#4e4853");
    rect(x, 200, 0, 300, 151, "#62525a");
    rect(x, 200, 0, 300, 4, "#86717b");
    for (let a = 200; a < 500; a += 10) rect(x, a, 5, 1, 146, "#f3d7ae05");
    // Window, with sunset advancing toward the deadline.
    rect(x, 294, 13, 156, 102, "#3d3449");
    rect(x, 298, 17, 148, 94, "#a68e92");
    let sky = x.createLinearGradient(0, 15, 0, 109);
    sky.addColorStop(0, night > 0.66 ? "#383b64" : "#aa7a8d");
    sky.addColorStop(1, night > 0.66 ? "#d18186" : "#f5bd85");
    x.fillStyle = sky;
    x.fillRect(301, 20, 142, 88);
    for (let j = 0; j < 15; j++) {
      let w = 7 + rnd(j, 2) * 16,
        h = 12 + rnd(j, 5) * 34,
        pos = 300 + j * 10;
      rect(x, pos, 108 - h, w, h, "#69617c");
      for (let k = 0; k < 5; k++)
        if (rnd(j, k) > 0.4)
          rect(x, pos + 3, 110 - h + k * 5, 2, 2, "#ffd4a59a");
    }
    rect(x, 365, 18, 4, 94, "#b49c97");
    rect(x, 297, 65, 149, 4, "#b49c97");
    rect(x, 290, 111, 164, 5, "#cbb197");
    rect(x, 293, 116, 158, 3, "#473d4b");
    // Soft window stripes across the wall.
    x.globalAlpha = 0.15 * (1 - night);
    rect(x, 220, 30, 75, 52, "#ffcda6");
    rect(x, 220, 87, 75, 45, "#ffcda6");
    x.globalAlpha = 1;
    rect(x, 298, 8, 149, 6, "#b8a898");
    rect(x, 296, 10, 14, 104, "#d2bda5");
    rect(x, 432, 10, 16, 104, "#d2bda5");
    for (let a = 0; a < 3; a++) {
      rect(x, 298 + a * 4, 11, 1, 101, "#aa9384");
      rect(x, 434 + a * 4, 11, 1, 101, "#aa9384");
    }
    // Bookcase and little plants.
    rect(x, 473, 14, 27, 115, "#423b46");
    rect(x, 470, 16, 30, 3, "#968278");
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 5; j++)
        rect(
          x,
          475 + j * 5,
          23 + i * 35,
          4,
          21 + rnd(i, j) * 8,
          ["#aa8088", "#c8b69b", "#8e9f9c", "#d5ad8c", "#8793a6"][j],
        );
      rect(x, 470, 52 + i * 34, 30, 4, "#968278");
    }
    // Floor and desk.
    rect(x, 200, 151, 300, 29, "#55424b");
    for (let j = 0; j < 4; j++) rect(x, 200, 152 + j * 8, 300, 1, "#81616c");
    rect(x, 251, 123, 213, 8, "#be9579");
    rect(x, 251, 131, 213, 4, "#765968");
    rect(x, 257, 135, 8, 45, "#493745");
    rect(x, 450, 135, 8, 45, "#493745");
    rect(x, 250, 122, 214, 2, "#e5b991");
    // Chair and student.
    rect(x, 337, 112, 50, 45, "#3d3544");
    rect(x, 340, 117, 44, 28, "#7e6e80");
    rect(x, 355, 155, 15, 25, "#352e3e");
    const bob =
      phase === "working"
        ? Math.round(Math.sin(t * 10))
        : mode === "scroll"
          ? Math.round(Math.sin(t * 3))
          : 0;
    sprite(x, person, 337, 79 + bob, 3);
    // Desk redraw to put legs behind desk.
    rect(x, 252, 128, 210, 7, "#a87e69");
    rect(x, 252, 128, 210, 2, "#cda286");
    // Laptop and screen.
    rect(x, 326, 103, 70, 30, "#252c3a");
    rect(x, 329, 106, 64, 24, "#3c485b");
    rect(x, 325, 132, 73, 3, "#b4b2b4");
    rect(x, 331, 133, 61, 2, "#d6d0c4");
    const lines = Math.floor(work * 7);
    for (let j = 0; j < Math.max(1, lines); j++)
      rect(
        x,
        334,
        110 + j * 2.6,
        j ? 13 + rnd(j, 3) * 34 : 35,
        1,
        j < lines ? "#91ceb9" : "#b6bbc255",
      );
    if (!work && Math.floor(t * 2) % 2) rect(x, 334, 112, 1, 4, "#cdd9d3");
    if (work >= 1) {
      rect(x, 348, 114, 22, 8, "#98d4ac");
      rect(x, 357, 116, 2, 4, "#29464b");
    }
    // Mug, books, lamp and phone.
    rect(x, 402, 120, 9, 11, "#ebc7a4");
    rect(x, 411, 122, 3, 6, "#ebc7a4");
    rect(x, 412, 123, 1, 4, "#775f66");
    for (let k = 0; k < 3; k++) {
      rect(x, 406 + k * 2, 115 - Math.sin(t + k) * 2, 1, 3, "#f7dfc966");
    }
    rect(x, 280, 119, 28, 4, "#87988e");
    rect(x, 284, 115, 27, 4, "#d8b78d");
    rect(x, 279, 111, 29, 4, "#9a8186");
    rect(x, 423, 91, 4, 34, "#34313b");
    rect(x, 416, 122, 18, 3, "#4d4952");
    rect(x, 416, 88, 24, 7, "#e6bd82");
    rect(x, 421, 83, 14, 6, "#dfb380");
    rect(x, 280, 135, 17, 8, "#292a36");
    rect(x, 282, 136, 13, 5, mode === "scroll" ? "#b3baf0" : "#6c6d85");
    if (mode === "scroll") {
      rect(x, 280, 134, 17, 1, "#cdcefb");
      for (let j = 0; j < 2; j++) rect(x, 284, 136 + j * 2, 9, 1, "#f1e6fa");
    }
    // Sticky note and wall clock.
    rect(x, 235, 57, 27, 26, mode === "tiny" ? "#bed7a8" : "#e5b38a");
    rect(x, 237, 56, 23, 2, "#f4d0a2");
    rect(x, 240, 64, 17, 1, "#906f60");
    rect(x, 240, 69, mode === "tiny" ? 10 : 17, 1, "#906f60");
    rect(x, 240, 74, mode === "tiny" ? 7 : 17, 1, "#906f60");
    if (mode === "tiny") {
      rect(x, 244, 70, 2, 3, "#548a65");
      rect(x, 246, 68, 2, 3, "#548a65");
    }
    // Little plant.
    rect(x, 460, 117, 14, 11, "#b18d75");
    rect(x, 458, 115, 18, 4, "#dab696");
    for (const [u, v] of [
      [460, 110],
      [467, 106],
      [473, 110],
    ]) {
      rect(x, u, v, 4, 7, "#86a084");
      rect(x, u + 1, v - 2, 3, 5, "#a0b79a");
    }
    // Left side is a quiet wall for the headline.
    const shade = x.createLinearGradient(0, 0, 340, 0);
    shade.addColorStop(0, "#35313ff8");
    shade.addColorStop(0.54, "#35313ff5");
    shade.addColorStop(1, "#35313f00");
    x.fillStyle = shade;
    x.fillRect(0, 0, 360, 180);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(layer, 0, 0, 1000, 360);
  }
  return { draw };
})();
