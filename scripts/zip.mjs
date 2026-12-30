import { crc32, deflateRawSync } from 'node:zlib';

/** A small zip writer: fixed dates and order, so the bytes only change when the contents do. */
export function zip(files) {
  const parts = []; const directory = []; let at = 0;
  const DATE = 0x21; // 1 January 1980
  for (const [name, content] of files) {
    const raw = Buffer.from(content); const packed = deflateRawSync(raw, { level: 9 }); const n = Buffer.from(name);
    const common = Buffer.alloc(26);
    common.writeUInt16LE(20, 0); common.writeUInt16LE(0x800, 2); common.writeUInt16LE(8, 4); common.writeUInt16LE(0, 6); common.writeUInt16LE(DATE, 8);
    common.writeUInt32LE(crc32(raw), 10); common.writeUInt32LE(packed.length, 14); common.writeUInt32LE(raw.length, 18); common.writeUInt16LE(n.length, 22);
    parts.push(Buffer.from('PK\x03\x04', 'latin1'), common, n, packed);
    const tail = Buffer.alloc(14); // comment length, disk, attributes, then where the file starts
    tail.writeUInt32LE((0o100644 << 16) >>> 0, 6); tail.writeUInt32LE(at, 10);
    directory.push(Buffer.from('PK\x01\x02\x14\x03', 'latin1'), common, tail, n);
    at += 30 + n.length + packed.length;
  }
  const dir = Buffer.concat(directory); const end = Buffer.alloc(18);
  end.writeUInt16LE(files.length, 4); end.writeUInt16LE(files.length, 6); end.writeUInt32LE(dir.length, 8); end.writeUInt32LE(at, 12);
  return Buffer.concat([...parts, dir, Buffer.from('PK\x05\x06', 'latin1'), end]);
}
