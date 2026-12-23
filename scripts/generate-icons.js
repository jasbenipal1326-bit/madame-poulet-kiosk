import { mkdirSync, writeFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'public')
const crcTable = Array.from({ length: 256 }, (_, value) => {
    let crc = value
    for (let bit = 0; bit < 8; bit += 1) crc = (crc & 1) ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1
    return crc >>> 0
})
const crc32 = (buffer) => {
    let crc = 0xffffffff
    for (const byte of buffer) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8)
    return (crc ^ 0xffffffff) >>> 0
}
const chunk = (type, data) => {
    const name = Buffer.from(type)
    const length = Buffer.alloc(4)
    length.writeUInt32BE(data.length)
    const checksum = Buffer.alloc(4)
    checksum.writeUInt32BE(crc32(Buffer.concat([name, data])))
    return Buffer.concat([length, name, data, checksum])
}
const insideEllipse = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1

function makeIcon(size) {
    const pixels = Buffer.alloc(size * size * 4)
    const paint = (x, y, color) => {
        if (x < 0 || y < 0 || x >= size || y >= size) return
        const index = (y * size + x) * 4
        pixels[index] = color[0]; pixels[index + 1] = color[1]; pixels[index + 2] = color[2]; pixels[index + 3] = 255
    }
    const ellipse = (cx, cy, rx, ry, color) => {
        const left = Math.max(0, Math.floor(cx - rx)); const right = Math.min(size, Math.ceil(cx + rx))
        const top = Math.max(0, Math.floor(cy - ry)); const bottom = Math.min(size, Math.ceil(cy + ry))
        for (let y = top; y < bottom; y += 1) for (let x = left; x < right; x += 1) if (insideEllipse(x, y, cx, cy, rx, ry)) paint(x, y, color)
    }
    const red = [198, 40, 40]; const white = [255, 255, 255]; const yellow = [255, 179, 0]; const dark = [23, 23, 23]
    pixels.fill(255)
    for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) paint(x, y, red)
    ellipse(size * 0.46, size * 0.59, size * 0.25, size * 0.18, white)
    ellipse(size * 0.64, size * 0.36, size * 0.14, size * 0.14, white)
    ellipse(size * 0.70, size * 0.22, size * 0.055, size * 0.08, yellow)
    ellipse(size * 0.59, size * 0.20, size * 0.045, size * 0.07, yellow)
    ellipse(size * 0.62, size * 0.37, size * 0.018, size * 0.018, dark)
    // Small triangular beak pixels, with scaled coordinates for clean edges.
    for (let row = 0; row < Math.ceil(size * 0.055); row += 1) {
        const width = Math.max(1, Math.floor((row + 1) * 0.65))
        for (let col = 0; col < width; col += 1) paint(Math.floor(size * 0.77) + col, Math.floor(size * 0.37) + row, yellow)
    }
    ellipse(size * 0.42, size * 0.56, size * 0.13, size * 0.075, [255, 179, 0])
    for (const legX of [0.39, 0.54]) {
        for (let y = Math.floor(size * 0.75); y < size * 0.84; y += 1) paint(Math.floor(size * legX), y, yellow)
        for (let x = Math.floor(size * (legX - 0.035)); x < size * (legX + 0.04); x += 1) paint(x, Math.floor(size * 0.84), yellow)
    }

    const scanlines = Buffer.alloc(size * (size * 4 + 1))
    for (let y = 0; y < size; y += 1) pixels.copy(scanlines, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4)
    const header = Buffer.alloc(13)
    header.writeUInt32BE(size, 0); header.writeUInt32BE(size, 4); header[8] = 8; header[9] = 6
    const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header), chunk('IDAT', deflateSync(scanlines)), chunk('IEND', Buffer.alloc(0))])
    return png
}

mkdirSync(root, { recursive: true })
for (const size of [192, 512]) writeFileSync(resolve(root, `icon-${size}.png`), makeIcon(size))
console.log('Generated original Madame Poulet PNG icons (192px and 512px).')
