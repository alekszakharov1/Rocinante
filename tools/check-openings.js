// Keep the raw full-scene test strict. When it flags a long MSAA edge in
// a shaft, require BOTH a second reference and per-sample solid occlusion.
import {spawnSync} from 'node:child_process'
import {mkdtempSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const dir=mkdtempSync(join(tmpdir(),'roci-visibility-'))
const full=join(dir,'full'),control=join(dir,'sealed')
console.log('Reference output',dir)
function check(folder,env={}){
 const run=spawnSync(process.execPath,['tools/apertures.js','.',folder],{
  env:{...process.env,ISOLATE:'',SINGLE_SAMPLE:'',DETAIL:'',MEASURE:'',POSES:'',...env},
  encoding:'utf-8',maxBuffer:8000000
 })
 if(run.error)throw run.error
 const rows=JSON.parse(readFileSync(join(folder,'results.json')))
 if(run.status!==0&&(!run.stderr.includes('r.largest>8')||!rows.some(r=>r.largest>8||r.count>42)))throw Error(run.stderr)
 return rows
}
const views=check(full)
assert.equal(views.length,180)
assert(views.every(v=>v.black===0))
const exceptions=views.filter(v=>v.largest>8||v.count>42)
if(exceptions.length){
 for(const e of exceptions)assert.match(e.pose.name,/^(upperHatch|hatch)Mid/)
 const secondary=check(control,{ISOLATE:'1',POSES:'^(upperHatchMid|hatchMid)'})
 assert.equal(secondary.length,6)
 assert(secondary.every(v=>v.black===0&&v.count<=42&&v.largest<=8))
 const rays=spawnSync(process.execPath,['tools/shaft-rays.js',join(full,'results.json'),join(control,'results.json')],{stdio:'inherit'})
 assert.equal(rays.status,0)
}
console.log(views.length,'views verified, including',exceptions.length,'individually checked shaft views')
