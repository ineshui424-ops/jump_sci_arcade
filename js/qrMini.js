// Zero-Dependency Pure-JS ISO/IEC 18004 QR Code Generator (Byte Mode, EC Level M, Versions 1..6)
// Works 100% offline & behind any school Wi-Fi firewall with zero external CDN calls!
(function () {
  // GF(256) log/antilog tables with primitive polynomial 0x11D
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];

  function gfMul(a, b) {
    return a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]];
  }

  function rsGeneratorPoly(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsRemainder(data, ecLen) {
    const gen = rsGeneratorPoly(ecLen);
    const rem = new Uint8Array(ecLen);
    for (let i = 0; i < data.length; i++) {
      const factor = data[i] ^ rem[0];
      for (let j = 0; j < ecLen - 1; j++) rem[j] = rem[j + 1];
      rem[ecLen - 1] = 0;
      if (factor !== 0) {
        for (let j = 0; j < ecLen; j++) {
          rem[j] ^= gfMul(gen[j + 1], factor);
        }
      }
    }
    return rem;
  }

  // ISO/IEC 18004 Version 1..6 specs for Error Correction Level M (00)
  const VERSIONS = [
    null,
    { ver: 1, size: 21, blocks: 1, dataPerBlock: 16, ecPerBlock: 10, align: [] },
    { ver: 2, size: 25, blocks: 1, dataPerBlock: 28, ecPerBlock: 16, align: [6, 18] },
    { ver: 3, size: 29, blocks: 1, dataPerBlock: 44, ecPerBlock: 26, align: [6, 22] },
    { ver: 4, size: 33, blocks: 2, dataPerBlock: 32, ecPerBlock: 18, align: [6, 26] },
    { ver: 5, size: 37, blocks: 2, dataPerBlock: 43, ecPerBlock: 24, align: [6, 30] },
    { ver: 6, size: 41, blocks: 4, dataPerBlock: 27, ecPerBlock: 16, align: [6, 34] },
  ];

  function toUtf8Bytes(str) {
    const out = [];
    for (let i = 0; i < str.length; i++) {
      let c = str.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    }
    return out;
  }

  function computeFormatBits(maskIdx) {
    // EC Level M = 0b00 (0), mask = 0..7
    const data = (0 << 3) | (maskIdx & 7);
    let rem = data << 10;
    for (let i = 14; i >= 10; i--) {
      if ((rem >> i) & 1) rem ^= 0x537 << (i - 10);
    }
    return ((data << 10) | rem) ^ 0x5412;
  }

  function encodeQRMatrix(text) {
    const bytes = toUtf8Bytes(String(text || ""));
    let spec = null;
    for (let v = 1; v < VERSIONS.length; v++) {
      const cap = VERSIONS[v].blocks * VERSIONS[v].dataPerBlock;
      // 4-bit mode + 8-bit length + bytes + up to 4-bit terminator -> need 2 overhead bytes
      if (bytes.length + 2 <= cap) { spec = VERSIONS[v]; break; }
    }
    if (!spec) spec = VERSIONS[VERSIONS.length - 1];

    const totalDataBytes = spec.blocks * spec.dataPerBlock;
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };

    // Byte mode indicator (0100) + 8-bit length + payload
    pushBits(0b0100, 4);
    const maxPayload = totalDataBytes - 2;
    const payload = bytes.slice(0, maxPayload);
    pushBits(payload.length, 8);
    payload.forEach((b) => pushBits(b, 8));

    // Terminator + pad to byte boundary
    const termLen = Math.min(4, totalDataBytes * 8 - bits.length);
    pushBits(0, termLen);
    while (bits.length % 8 !== 0) bits.push(0);

    const dataCodewords = [];
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      dataCodewords.push(b);
    }
    const padBytes = [0xec, 0x11];
    let pIdx = 0;
    while (dataCodewords.length < totalDataBytes) {
      dataCodewords.push(padBytes[pIdx++ % 2]);
    }

    // Split into blocks & compute Reed-Solomon EC codewords
    const dataBlocks = [];
    const ecBlocks = [];
    for (let b = 0; b < spec.blocks; b++) {
      const chunk = dataCodewords.slice(b * spec.dataPerBlock, (b + 1) * spec.dataPerBlock);
      dataBlocks.push(chunk);
      ecBlocks.push(rsRemainder(chunk, spec.ecPerBlock));
    }

    // Interleave data codewords, then EC codewords
    const finalBytes = [];
    for (let i = 0; i < spec.dataPerBlock; i++) {
      for (let b = 0; b < spec.blocks; b++) finalBytes.push(dataBlocks[b][i]);
    }
    for (let i = 0; i < spec.ecPerBlock; i++) {
      for (let b = 0; b < spec.blocks; b++) finalBytes.push(ecBlocks[b][i]);
    }

    const finalBits = [];
    finalBytes.forEach((byte) => {
      for (let i = 7; i >= 0; i--) finalBits.push((byte >> i) & 1);
    });

    const N = spec.size;
    const mat = Array.from({ length: N }, () => new Int8Array(N).fill(-1));
    const isFunc = Array.from({ length: N }, () => new Uint8Array(N));

    const setFunc = (r, c, val) => {
      if (r >= 0 && r < N && c >= 0 && c < N) {
        mat[r][c] = val ? 1 : 0;
        isFunc[r][c] = 1;
      }
    };

    const drawFinder = (r0, c0) => {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const rr = r0 + r, cc = c0 + c;
          if (rr < 0 || rr >= N || cc < 0 || cc >= N) continue;
          const on = (r >= 0 && r <= 6 && c >= 0 && c <= 6) &&
            (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
          setFunc(rr, cc, on);
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, N - 7);
    drawFinder(N - 7, 0);

    // Alignment patterns
    for (let i = 0; i < spec.align.length; i++) {
      for (let j = 0; j < spec.align.length; j++) {
        const ar = spec.align[i], ac = spec.align[j];
        if (isFunc[ar][ac]) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const on = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
            setFunc(ar + dr, ac + dc, on);
          }
        }
      }
    }

    // Timing patterns
    for (let i = 8; i < N - 8; i++) {
      setFunc(6, i, i % 2 === 0);
      setFunc(i, 6, i % 2 === 0);
    }

    // Dark module & reserve format info areas
    setFunc(N - 8, 8, 1);
    for (let i = 0; i < 9; i++) {
      if (!isFunc[8][i]) isFunc[8][i] = 1;
      if (!isFunc[i][8]) isFunc[i][8] = 1;
    }
    for (let i = N - 8; i < N; i++) {
      if (!isFunc[8][i]) isFunc[8][i] = 1;
      if (!isFunc[i][8]) isFunc[i][8] = 1;
    }

    // Zigzag data placement
    let bitIdx = 0;
    let upward = true;
    for (let col = N - 1; col >= 1; col -= 2) {
      if (col === 6) col--;
      for (let step = 0; step < N; step++) {
        const row = upward ? N - 1 - step : step;
        for (let dx = 0; dx < 2; dx++) {
          const c = col - dx;
          if (!isFunc[row][c]) {
            mat[row][c] = bitIdx < finalBits.length ? finalBits[bitIdx++] : 0;
          }
        }
      }
      upward = !upward;
    }

    // Apply Mask 0 ((r + c) % 2 === 0) & write Format Info (EC Level M, Mask 0)
    const maskIdx = 0;
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (!isFunc[r][c] && ((r + c) % 2 === 0)) {
          mat[r][c] ^= 1;
        }
      }
    }

    const fmt = computeFormatBits(maskIdx);
    const fmtBit = (pos) => (fmt >> pos) & 1; // pos 14 = MSB, 0 = LSB
    // Copy 1 (top-left)
    const c1 = [
      [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
      [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8],
    ];
    for (let i = 0; i < 15; i++) {
      mat[c1[i][0]][c1[i][1]] = fmtBit(14 - i);
    }
    // Copy 2 (bottom-left vertical: bits 14..8 from bottom upward; top-right horizontal: bits 7..0 left to right)
    for (let i = 0; i < 7; i++) {
      mat[N - 1 - i][8] = fmtBit(14 - i);
    }
    for (let i = 0; i < 8; i++) {
      mat[8][N - 8 + i] = fmtBit(7 - i);
    }

    return mat;
  }

  function renderToCanvas(canvas, text, pxSize = 240) {
    const mat = encodeQRMatrix(text);
    const N = mat.length;
    const quiet = 4;
    const total = N + quiet * 2;
    const cell = Math.max(2, Math.floor(pxSize / total));
    const dim = total * cell;
    canvas.width = dim;
    canvas.height = dim;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, dim, dim);
    ctx.fillStyle = "#08060e";
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (mat[r][c] === 1) {
          ctx.fillRect((c + quiet) * cell, (r + quiet) * cell, cell, cell);
        }
      }
    }
    return mat;
  }

  window.QRMini = { encodeQRMatrix, renderToCanvas };
})();
