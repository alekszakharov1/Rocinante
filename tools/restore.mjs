import { readFileSync, mkdirSync, writeFileSync, existsSync } from 'node:fs'
import { dirname } from 'node:path'
import { createHash } from 'node:crypto'

const assets = {
  "public/hull.bin": "2303fb425490149dc3b68c4f6cc577796493e3ac10da0b6ff4d7a0f4a297dda8af7",
  "public/compare/index.html": "c3ee13fd2426c5f68a18363d8bad7177b2d63ead06350840bfbd88863b2dadb3",
  "public/compare/8.1/index.html": "651d2bc5446e861a3a1959db88ca9edad2dd187571a2fe226b488160a8af523c",
  "public/compare/8.2/index.html": "aea2d27b1eba9bb691f6a544097e9a6bc92eddd82792480038b1aa60d3a0c62a"
}
for (const [file, hash] of Object.entries(assets)) {
  if (existsSync(file)) continue // Preserve local rebakes
  const bytes = Buffer.concat([0,1].map(i => readFileSync('parts/' + file + '.' + i)))
  if (createHash('sha256').update(bytes).digest('hex') !== hash) throw Error('Checksum mismatch: ' + file)
  mkdirSync(dirname(file), {recursive:true})
  writeFileSync(file, bytes, {flag:'wx'})
}
