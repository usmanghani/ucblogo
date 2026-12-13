import {readdir, writeFile, readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'

const files = (await readdir('dist',{recursive:true,withFileTypes:true}))
  .filter(f=>f.isFile()).map(f=>f.parentPath.slice(4)+'/'+f.name).sort()
const hash = createHash('sha256')
for (const file of files) hash.update(file).update(await readFile('dist'+file))
const worker = await readFile('scripts/worker.js','utf8')
await writeFile('dist/classroom-sw.js',
  'const version="pip-'+hash.update(worker).digest('hex')+'", files='+JSON.stringify(files)+'\n'+worker)
