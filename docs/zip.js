async function makeZip(entries) {
  const utf8 = new TextEncoder(), files = [], directory = [];
  const names = Object.keys(entries), max = 0xffffffff;
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let v = i;
    for (let j = 0; j < 8; j++) v = (v >>> 1) ^ ((v & 1) ? 0xedb88320 : 0);
    table[i] = v;
  }
  const header = (length, signature) => {
    const h = new DataView(new ArrayBuffer(length));
    h.setUint32(0, signature, true);
    return h;
  };
  const now = new Date();
  const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >>> 1);
  const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
  let offset = 0, dirSize = 0;
  if (names.length >= 65535) throw new RangeError('ZIP 檔案數量過多');
  for (const name of names) {
    const path = utf8.encode(name), value = entries[name];
    if (!name || path.length > 65535 || /[\\:\0]/.test(name) ||
        name.split('/').some(p => !p || p === '.' || p === '..')) {
      throw new Error('ZIP 檔名無效');
    }
    const data = typeof value === 'string' ? utf8.encode(value)
      : value instanceof Blob ? new Uint8Array(await value.arrayBuffer()) : value;
    if (!(data instanceof Uint8Array)) throw new TypeError('ZIP 內容格式無效');
    dirSize += 46 + path.length;
    if (offset + 30 + path.length + data.length + dirSize + 22 >= max) {
      throw new RangeError('超過 ZIP32 容量限制');
    }
    let crc = max;
    for (const byte of data) crc = (crc >>> 8) ^ table[(crc ^ byte) & 255];
    const local = header(30, 0x04034b50);
    local.setUint16(4, 20, true);
    local.setUint16(6, 0x0800, true); // UTF-8 filenames, stored without compression
    local.setUint16(10, time, true);
    local.setUint16(12, date, true);
    local.setUint32(14, crc ^ max, true);
    local.setUint32(18, data.length, true);
    local.setUint32(22, data.length, true);
    local.setUint16(26, path.length, true);
    const central = header(46, 0x02014b50);
    central.setUint16(4, 0x0314, true); // Unix origin avoids legacy DOS filename conversion
    central.setUint32(38, 0o100644 << 16, true);
    new Uint8Array(central.buffer).set(new Uint8Array(local.buffer, 4), 6);
    central.setUint32(42, offset, true);
    files.push(local, path, data);
    directory.push(central, path);
    offset += 30 + path.length + data.length;
  }
  const end = header(22, 0x06054b50);
  end.setUint16(8, names.length, true);
  end.setUint16(10, names.length, true);
  end.setUint32(12, dirSize, true);
  end.setUint32(16, offset, true);
  return new Blob([...files, ...directory, end], { type: 'application/zip' });
}
