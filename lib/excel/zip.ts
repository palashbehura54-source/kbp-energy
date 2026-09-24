// =============================================================================
// KBP ENERGY PRIVATE LIMITED — ZERO-DEPENDENCY IN-MEMORY ZIP ARCHIVE BUILDER
// Pure TypeScript implementation using standard Node.js zlib
// =============================================================================

import * as zlib from "zlib";

function makeCRCTable(): Uint32Array {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c;
  }
  return table;
}

const crcTable = makeCRCTable();

export function crc32(buf: Buffer): number {
  let crc = 0 ^ -1;
  for (let i = 0; i < buf.length; i++) {
    crc = (crc >>> 8) ^ crcTable[(crc ^ buf[i]) & 0xff];
  }
  return (crc ^ -1) >>> 0;
}

interface ZipFileEntry {
  name: string;
  uncompressed: Buffer;
  compressed: Buffer;
  crc: number;
  uncompressedSize: number;
  compressedSize: number;
  offset?: number;
}

export class ZipArchive {
  private files: ZipFileEntry[] = [];

  public addFile(name: string, content: string | Buffer): void {
    const uncompressed = Buffer.isBuffer(content)
      ? content
      : Buffer.from(content, "utf8");
    const compressed = zlib.deflateRawSync(uncompressed);
    const crc = crc32(uncompressed);

    this.files.push({
      name,
      uncompressed,
      compressed,
      crc,
      uncompressedSize: uncompressed.length,
      compressedSize: compressed.length,
    });
  }

  public toBuffer(): Buffer {
    const localHeaders: Buffer[] = [];
    let offset = 0;

    for (const f of this.files) {
      f.offset = offset;
      const nameBuf = Buffer.from(f.name, "utf8");
      const header = Buffer.alloc(30);

      header.writeUInt32LE(0x04034b50, 0); // Local header signature
      header.writeUInt16LE(20, 4); // Version needed to extract (2.0)
      header.writeUInt16LE(0, 6); // General purpose bit flag
      header.writeUInt16LE(8, 8); // Compression method: Deflate
      header.writeUInt16LE(0, 10); // File last modification time
      header.writeUInt16LE(0, 12); // File last modification date
      header.writeUInt32LE(f.crc, 14); // CRC-32
      header.writeUInt32LE(f.compressedSize, 18); // Compressed size
      header.writeUInt32LE(f.uncompressedSize, 22); // Uncompressed size
      header.writeUInt16LE(nameBuf.length, 26); // File name length
      header.writeUInt16LE(0, 28); // Extra field length

      const piece = Buffer.concat([header, nameBuf, f.compressed]);
      localHeaders.push(piece);
      offset += piece.length;
    }

    const cdOffset = offset;
    const cdHeaders: Buffer[] = [];

    for (const f of this.files) {
      const nameBuf = Buffer.from(f.name, "utf8");
      const cd = Buffer.alloc(46);

      cd.writeUInt32LE(0x02014b50, 0); // Central directory signature
      cd.writeUInt16LE(20, 4); // Version made by
      cd.writeUInt16LE(20, 6); // Version needed to extract
      cd.writeUInt16LE(0, 8); // General purpose bit flag
      cd.writeUInt16LE(8, 10); // Compression method: Deflate
      cd.writeUInt16LE(0, 12); // File last modification time
      cd.writeUInt16LE(0, 14); // File last modification date
      cd.writeUInt32LE(f.crc, 16); // CRC-32
      cd.writeUInt32LE(f.compressedSize, 20); // Compressed size
      cd.writeUInt32LE(f.uncompressedSize, 24); // Uncompressed size
      cd.writeUInt16LE(nameBuf.length, 28); // File name length
      cd.writeUInt16LE(0, 30); // Extra field length
      cd.writeUInt16LE(0, 32); // File comment length
      cd.writeUInt16LE(0, 34); // Disk number start
      cd.writeUInt16LE(0, 36); // Internal file attributes
      cd.writeUInt32LE(0, 38); // External file attributes
      cd.writeUInt32LE(f.offset || 0, 42); // Relative offset of local header

      cdHeaders.push(Buffer.concat([cd, nameBuf]));
    }

    const cdBuf = Buffer.concat(cdHeaders);
    const cdSize = cdBuf.length;

    // End of Central Directory Record
    const eocd = Buffer.alloc(22);
    eocd.writeUInt32LE(0x06054b50, 0); // EOCD signature
    eocd.writeUInt16LE(0, 4); // Number of this disk
    eocd.writeUInt16LE(0, 6); // Disk where central directory starts
    eocd.writeUInt16LE(this.files.length, 8); // Number of central directory records on this disk
    eocd.writeUInt16LE(this.files.length, 10); // Total number of central directory records
    eocd.writeUInt32LE(cdSize, 12); // Size of central directory
    eocd.writeUInt32LE(cdOffset, 16); // Offset of start of central directory
    eocd.writeUInt16LE(0, 20); // Comment length

    return Buffer.concat([...localHeaders, cdBuf, eocd]);
  }
}
