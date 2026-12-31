// Embedded verbatim in the offline page. Store raw bytes with UTF-8 names in a classic ZIP.
export function kit(items, chosen, snapshots, selectionText) {
  const encoder = new TextEncoder()
  const records = []
  const directory = []
  let offset = 0
  let size = 0
  let count = 0

  function append(path, bytes) {
    const name = encoder.encode(path)
    if (name.length >= 65535 || ++count >= 65535) throw Error('Too many entries or path too long for ZIP')
    let crc = -1
    for (const byte of bytes) {
      crc ^= byte
      for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0)
    }
    const local = new DataView(new ArrayBuffer(30))
    local.setUint32(0, 0x04034b50, true)
    local.setUint16(4, 20, true)
    local.setUint16(6, 0x800, true) // UTF-8 flag
    local.setUint16(12, 33, true) // 1980-01-01
    local.setUint32(14, ~crc, true)
    local.setUint32(18, bytes.length, true)
    local.setUint32(22, bytes.length, true)
    local.setUint16(26, name.length, true)
    records.push(local, name, bytes)

    const central = new DataView(new ArrayBuffer(46))
    central.setUint32(0, 0x02014b50, true)
    central.setUint16(4, 20, true)
    new Uint8Array(central.buffer, 6, 26).set(new Uint8Array(local.buffer, 4))
    central.setUint32(42, offset, true)
    directory.push(central, name)
    offset += 30 + name.length + bytes.length
    size += 46 + name.length
    if (offset + size + 22 >= 0xffffffff) throw Error('Selection too large for ZIP')
  }

  append('selection.json', encoder.encode(selectionText))
  const files = items.filter(item => chosen.has(item.id)).flatMap(item => item.files)
  for (const path of new Set(files)) {
    append(path, Uint8Array.from(atob(snapshots[path]), c => c.charCodeAt(0)))
  }
  const end = new DataView(new ArrayBuffer(22))
  end.setUint32(0, 0x06054b50, true)
  end.setUint16(8, count, true)
  end.setUint16(10, count, true)
  end.setUint32(12, size, true)
  end.setUint32(16, offset, true)
  return new Blob([...records, ...directory, end], { type: 'application/zip' })
}
