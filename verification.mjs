import {processRequest} from './serveur.mjs'
import assert from 'node:assert/strict'
import {Readable} from 'node:stream'
const make=(body)=>Object.assign(Readable.from([Buffer.from(JSON.stringify(body))]),{
  method:'POST',url:'/api',
  headers:{origin:'http://127.0.0.1:4189',host:'127.0.0.1:4189','content-type':'application/json'}
})
const send=(status,body)=>({status,body})
const mock=async (url,options)=>{
  const data=JSON.parse(options.body)
  assert.equal(data.store,false)
  assert.ok(data.input[0].content.length)
  return Response.json({output:[{content:[{text:'Corrigé de test'}]}]})
}
for(const attachment of [null,'data:application/pdf;base64,QQ==','data:image/png;base64,QQ==']){
  const result=await processRequest(make({course:['Maths'],copy:!!attachment,attachment}),send,mock,'demo')
  assert.equal(result.status,200)
  assert.equal(result.body,'Corrigé de test')
}
assert.equal((await processRequest(make({}),send,mock,'')).status,403)
const page=await processRequest({...make({}),url:'/',method:'GET'},send,mock,'')
assert.equal(page.status,200)
assert.ok(page.body.toString().includes('SupFlow'))
const localHost=await processRequest({...make({}),url:'/index.html',method:'GET',headers:{host:'localhost:4189'}},send,mock,'')
assert.equal(localHost.status,200)
const fav=await processRequest({...make({}),url:'/favicon.ico',method:'GET'},send,mock,'')
assert.equal(fav.status,204)
const badHost=await processRequest({...make({}),url:'/',method:'GET',headers:{host:'evil.example:4189'}},send,mock,'')
assert.equal(badHost.status,403)
console.log('Page et serveur vérifiés avec réponses simulées.')
