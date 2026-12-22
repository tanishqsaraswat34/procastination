"use strict";
const Pixel = (() => {
  const C = {
    ink: "#292b40",
    dark: "#303449",
    wood: "#a97860",
    line: "#7f5d59",
    paper: "#ecd5ab",
    mint: "#9ed6a5",
    gold: "#f9ce83",
    rose: "#c6868e",
    blue: "#7e9ca8",
    navy: "#333d61",
  };
  const rect = (g, x, y, w, h, c) => {
    g.fillStyle = c;
    g.fillRect(Math.round(x), Math.round(y), w, h);
  };
  const rr = (g, x, y, w, h, c, r = 5) => {
    g.fillStyle = c;
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    g.fill();
  };
  function label(g, t, x, y, size = 10, color = "#e8dec9", align = "left") {
    g.font = "700 " + size + "px Space,Arial";
    g.fillStyle = color;
    g.textAlign = align;
    g.textBaseline = "middle";
    g.fillText(t, x, y);
  }
  const star = (g, x, y, c) => {
    rect(g, x - 2, y - 5, 4, 10, c);
    rect(g, x - 5, y - 2, 10, 4, c);
  };
  const rooms = [
    {
      x: 32,
      y: 32,
      w: 400,
      h: 250,
      color: "#b99e83",
      rug: "#647c80",
      name: "THE STUDY",
      tx: 260,
      ty: 60,
    },
    {
      x: 528,
      y: 32,
      w: 400,
      h: 250,
      color: "#b39388",
      rug: "#829778",
      name: "THE STUDIO",
      tx: 552,
      ty: 258,
    },
    {
      x: 32,
      y: 358,
      w: 400,
      h: 250,
      color: "#98a4a1",
      rug: "#b69773",
      name: "THE KITCHEN",
      tx: 290,
      ty: 590,
    },
    {
      x: 528,
      y: 358,
      w: 400,
      h: 250,
      color: "#a6a18b",
      rug: "#8a7d9c",
      name: "THE LIVING ROOM",
      tx: 550,
      ty: 384,
    },
  ];
  function sprite(g, px, py, t, moving, carry) {
    const s = 3,
      bob = moving ? Math.round(Math.sin(t * 15)) * s : 0;
    px = Math.round(px);
    py = Math.round(py);
    g.fillStyle = "#131d2944";
    g.beginPath();
    g.ellipse(px, py + 5, 12, 5, 0, 0, Math.PI * 2);
    g.fill();
    const pixels = [
      "    hhhhh    ",
      "   hhhhhhh   ",
      "   hhssshh   ",
      "   sskssks   ",
      "    sssss    ",
      "   bbbgbbb   ",
      "  bbbbgbbbb  ",
      "  ssbgggbss  ",
      "    ggggg    ",
      "    kk kk    ",
      "   kkk kkk   ",
    ];
    const palette = {
      h: "#4d394b",
      s: "#f5c39a",
      k: "#293149",
      b: "#a9c9bb",
      g: "#7b9e98",
    };
    pixels.forEach((row, j) =>
      [...row].forEach((p, i) => {
        if (palette[p])
          rect(g, px - 19 + i * s, py - 32 + j * s + bob, s, s, palette[p]);
      }),
    );
    if (carry) {
      rect(g, px + 7, py - 3, 12, 10, "#f7daa3");
      rect(g, px + 9, py - 1, 8, 1, "#6c987a");
      rect(g, px + 9, py + 2, 6, 1, "#6c987a");
    }
  }
  let cache;
  function background() {
    if (cache) return cache;
    cache = document.createElement("canvas");
    cache.width = 960;
    cache.height = 640;
    const g = cache.getContext("2d");
    rect(g, 0, 0, 960, 640, "#283246");
    rect(g, 24, 24, 912, 592, "#8d8c82");
    for (let y = 24; y < 616; y += 32)
      for (let x = 24; x < 936; x += 32) {
        rect(g, x + 1, y + 1, 30, 30, (x + y) % 64 ? "#969386" : "#9c988a");
        rect(g, x + 3, y + 2, 25, 1, "#b5ac9544");
      }
    for (const r of rooms) {
      rect(g, r.x, r.y, r.w, r.h, r.color);
      for (let y = r.y; y < r.y + r.h; y += 20) {
        rect(g, r.x, y, r.w, 1, "#50483923");
        for (let x = r.x + (y % 40 ? 50 : 0); x < r.x + r.w; x += 80)
          rect(g, x, y, 1, 20, "#50483918");
      }
      rr(g, r.x + 125, r.y + 88, 160, 105, r.rug, 4);
      rect(g, r.x + 132, r.y + 96, 146, 89, "#ffffff0b");
      for (let i = 0; i < 6; i++) {
        rect(g, r.x + 125, r.y + 94 + i * 17, 5, 6, "#d7cbb16b");
        rect(g, r.x + 280, r.y + 94 + i * 17, 5, 6, "#d7cbb16b");
      }
      label(g, r.name, r.tx, r.ty, 11, "#4a4b5b88");
    }
    // Thick walls have open doors toward the central corridor.
    for (const [x, y, w, h] of [
      [16, 16, 928, 16],
      [16, 608, 928, 16],
      [16, 16, 16, 608],
      [928, 16, 16, 608],
    ]) {
      rect(g, x, y, w, h, "#343749");
      rect(g, x, y, w, 3, "#74767c");
    }
    for (const [x, y, w, h] of [
      [432, 32, 12, 104],
      [432, 200, 12, 82],
      [516, 32, 12, 104],
      [516, 200, 12, 82],
      [432, 358, 12, 80],
      [432, 502, 12, 106],
      [516, 358, 12, 80],
      [516, 502, 12, 106],
      [32, 282, 168, 12],
      [264, 282, 168, 12],
      [528, 282, 176, 12],
      [768, 282, 160, 12],
      [32, 346, 168, 12],
      [264, 346, 168, 12],
      [528, 346, 176, 12],
      [768, 346, 160, 12],
    ]) {
      rect(g, x, y, w, h, "#424250");
      rect(g, x, y, w, 3, "#d7c1a2");
      rect(g, x, y + h - 3, w, 3, "#222f3e");
    }
    // Door thresholds.
    for (const [x, y, w, h] of [
      [432, 136, 12, 64],
      [516, 136, 12, 64],
      [432, 438, 12, 64],
      [516, 438, 12, 64],
      [200, 282, 64, 12],
      [704, 282, 64, 12],
      [200, 346, 64, 12],
      [704, 346, 64, 12],
    ]) {
      rect(g, x, y, w, h, "#cbb18a");
      rect(g, x, y, w > h ? 1 : w, h > w ? 1 : h, "#eee0bd");
    }
    // Study desk and computer.
    rect(g, 80, 60, 144, 64, "#5f5156");
    rect(g, 80, 60, 144, 7, "#e8b889");
    rect(g, 84, 68, 136, 47, "#b3886c");
    rect(g, 123, 75, 58, 33, "#35394a");
    rect(g, 128, 79, 48, 24, "#8ca6a6");
    rect(g, 144, 88, 16, 2, "#d9e7cf");
    rect(g, 119, 108, 66, 7, "#d2c8b5");
    rect(g, 96, 84, 13, 18, "#e4d0ac");
    rect(g, 97, 86, 8, 2, "#8c8273");
    rr(g, 137, 129, 30, 20, "#534858");
    rr(g, 141, 130, 22, 12, "#8e7480");
    // Shelf.
    rect(g, 44, 40, 24, 110, "#6e5660");
    for (let q = 0; q < 4; q++) {
      rect(g, 46, 43 + q * 26, 20, 3, "#c09b7a");
      for (let j = 0; j < 4; j++)
        rect(
          g,
          47 + j * 5,
          48 + q * 26,
          4,
          16,
          ["#a2b0a1", "#d0ae7a", "#9e8191", "#838f9c"][j],
        );
    }
    // Desk window.
    rect(g, 256, 32, 75, 12, "#cfd5c6");
    rect(g, 260, 32, 31, 6, "#9bb8bd");
    rect(g, 295, 32, 31, 6, "#9bb8bd");
    // Bed.
    rr(g, 65, 191, 112, 60, "#7d7278");
    rect(g, 69, 195, 104, 50, "#9ca6b0");
    rect(g, 72, 197, 24, 44, "#ebdbc0");
    for (let n = 0; n < 5; n++) rect(g, 106 + n * 11, 197, 3, 44, "#c5c2ba44");
    // Locked trunk.
    rect(g, 332, 80, 64, 48, "#5c4b4e");
    rect(g, 332, 80, 64, 8, "#c29a71");
    rect(g, 337, 90, 54, 30, "#aa7a5e");
    rect(g, 340, 83, 5, 42, "#d6b78c");
    rect(g, 383, 83, 5, 42, "#d6b78c");
    rect(g, 359, 98, 12, 14, "#d1b886");
    rect(g, 363, 104, 4, 5, "#5b4a4b");
    // Studio board.
    rect(g, 618, 32, 204, 32, "#715856");
    rect(g, 622, 35, 196, 23, "#cab58b");
    for (const [x, c] of [
      [637, "#d6bc8e"],
      [689, "#a9c8ab"],
      [741, "#d6aaa4"],
    ]) {
      rect(g, x, 39, 38, 13, c);
      rect(g, x + 4, 43, 24, 2, "#706e65");
      rect(g, x + 4, 48, 15, 1, "#706e65");
    }
    // Art table with messy pages.
    rect(g, 616, 151, 172, 66, "#6c5354");
    rect(g, 617, 151, 170, 6, "#cfab7f");
    rect(g, 621, 159, 160, 49, "#b68d6e");
    for (const [x, y] of [
      [629, 167],
      [655, 177],
      [704, 164],
      [744, 181],
    ]) {
      rect(g, x, y, 26, 18, "#e9d9ba");
      rect(g, x + 4, y + 5, 15, 2, "#9b9a8c");
    }
    rect(g, 681, 168, 11, 26, "#5e725f");
    rect(g, 682, 168, 9, 7, "#9bb5a1");
    // Plant in the studio.
    plant(g, 875, 75, 1.3);
    // Kitchen fridge and magnetic note.
    rr(g, 47, 380, 66, 115, "#677d83");
    rect(g, 52, 384, 56, 105, "#c1d0c2");
    rect(g, 54, 420, 52, 3, "#8b9f98");
    rect(g, 100, 401, 3, 12, "#637b79");
    rect(g, 100, 436, 3, 18, "#637b79");
    rect(g, 61, 395, 27, 18, "#ffe0a2");
    rect(g, 71, 393, 7, 3, "#bf7f7b");
    rect(g, 64, 400, 20, 2, "#94846b");
    rect(g, 64, 405, 13, 2, "#94846b");
    // Kitchen counters.
    rect(g, 153, 367, 235, 48, "#6d7272");
    rect(g, 153, 367, 235, 6, "#d4cbb5");
    rect(g, 159, 377, 223, 31, "#a6aaa0");
    rect(g, 166, 377, 52, 27, "#687f83");
    rect(g, 172, 380, 40, 20, "#a5bdba");
    rect(g, 180, 376, 5, 9, "#e4dcc8");
    rect(g, 308, 376, 67, 28, "#5a656b");
    for (const x of [319, 348]) {
      g.strokeStyle = "#abb4a6";
      g.lineWidth = 3;
      g.beginPath();
      g.arc(x, 390, 9, 0, 7);
      g.stroke();
    }
    rect(g, 254, 378, 18, 25, "#3a4f59");
    rect(g, 250, 383, 8, 15, "#90aba7");
    rect(g, 258, 375, 9, 4, "#ced8c1");
    rr(g, 290, 451, 96, 64, "#71685b");
    rect(g, 294, 452, 88, 52, "#c8ad83");
    rect(g, 324, 466, 20, 17, "#f0ddba");
    rect(g, 330, 471, 10, 2, "#b39d85");
    for (const y of [430, 520]) rr(g, 321, y, 30, 15, "#877c69");
    plant(g, 71, 560, 1.2);
    // Living room sofa and a phone on the coffee table.
    rr(g, 814, 423, 74, 142, "#5a5268");
    rr(g, 820, 426, 60, 132, "#a1859b");
    for (const y of [434, 475, 516]) rr(g, 824, y, 48, 36, "#b99aaa");
    rr(g, 655, 462, 95, 62, "#625b66");
    rect(g, 659, 464, 87, 49, "#b29b83");
    rect(g, 687, 476, 27, 20, "#303c55");
    rect(g, 690, 478, 21, 15, "#a2a8d4");
    rect(g, 693, 480, 15, 2, "#dfe0f0");
    rect(g, 585, 371, 143, 45, "#6d656e");
    rect(g, 592, 376, 129, 31, "#353b52");
    rect(g, 597, 380, 119, 23, "#7b8298");
    rect(g, 650, 408, 12, 6, "#544c5a");
    // Door / outbox.
    rect(g, 452, 578, 56, 30, "#43485a");
    rect(g, 457, 581, 46, 25, "#c7b093");
    rect(g, 463, 585, 34, 3, "#655c64");
    rect(g, 485, 594, 5, 5, "#e9d6a5");
    label(g, "OUTBOX", 480, 573, 8, "#313c50", "center");
    // Corridor clock and ornament.
    g.strokeStyle = "#51576d";
    g.lineWidth = 4;
    g.fillStyle = "#e6d6ad";
    g.beginPath();
    g.arc(480, 46, 15, 0, 7);
    g.fill();
    g.stroke();
    rect(g, 479, 35, 2, 12, "#685868");
    rect(g, 480, 45, 8, 2, "#685868");
    return cache;
  }
  function plant(g, px, py, s = 1) {
    rect(g, px - 13 * s, py, 26 * s, 22 * s, "#927769");
    rect(g, px - 16 * s, py - 3 * s, 32 * s, 6 * s, "#c4a182");
    for (const [dx, dy, co] of [
      [-13, -22, "#6b917a"],
      [2, -32, "#88aa83"],
      [13, -17, "#4f7d70"],
      [-3, -14, "#9fba92"],
    ]) {
      rect(g, px + dx * s, py + dy * s, 8 * s, 22 * s, co);
      rect(g, px + (dx - 3) * s, py + (dy - 2) * s, 9 * s, 10 * s, co);
    }
  }
  function world(g, t, mem, items, time, loop) {
    g.imageSmoothingEnabled = false;
    g.drawImage(background(), 0, 0);
    const dusk = Math.max(0, (35 - time) / 35) * 0.12;
    if (dusk) rect(g, 0, 0, 960, 640, "rgba(36,36,83," + dusk + ")");
    // Sunbeams.
    g.save();
    g.globalAlpha = 0.09 + Math.sin(t * 0.5) * 0.02;
    g.fillStyle = "#ffdb91";
    g.beginPath();
    g.moveTo(256, 44);
    g.lineTo(330, 44);
    g.lineTo(405, 211);
    g.lineTo(319, 210);
    g.closePath();
    g.fill();
    g.restore();
    if (mem.route) {
      rect(g, 642, 43, 25, 2, "#4d846b");
      rect(g, 694, 43, 25, 2, "#4d846b");
      rect(g, 746, 43, 25, 2, "#4d846b");
    }
    if (mem.trunk) {
      rect(g, 353, 94, 23, 14, "#d6bf8f");
      rect(g, 356, 96, 17, 9, "#667a68");
    }
    if (items.draft) {
      star(g, 480, 567, "#c7f1b0");
    }
    // Alternate little clock hands between loops.
    label(g, String(loop).padStart(2, "0"), 480, 324, 11, "#726c69", "center");
  }
  return { world, rect, rr, label, sprite, star, rooms };
})();
