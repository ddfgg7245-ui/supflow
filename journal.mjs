// Lecture de flux publics. Seuls le titre, le lien et un bref aperçu sont retenus.
// Pas de récupération du corps de l’article, ni d'accès aux pages réservées.
const sources=[
  ...['economie','international','sciences','culture','planete','societe'].map((section,i)=>
    ['Le Monde',i,'https://www.lemonde.fr/'+section+'/rss_full.xml']),
  ['Le Figaro',1,'https://www.lefigaro.fr/rss/figaro_international.xml'],
  ['Le Figaro',0,'https://www.lefigaro.fr/rss/figaro_economie.xml'],
  ['HugoDécrypte',5,'https://www.youtube.com/feeds/videos.xml?channel_id=UCAcAnMF0OrCtUep3Y4M-ZPw']
]
const textOnly=s=>s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1')
  .replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/<[^>]*>/g,' ')
  .replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&apos;|&#39;/g,"'")
  .replace(/&#(\d{1,5});/g,(_,n)=>String.fromCharCode(+n)).replace(/\s+/g,' ').trim()
export function parseFeed(xml,source,topic,now=Date.now()){
  const items=[]
  for(const [,part] of xml.matchAll(/<(?:item|entry)\b[^>]*>([\s\S]*?)<\/(?:item|entry)>/gi)){
    const field=tag=>textOnly(part.match(new RegExp('<'+tag+'(?:\\s[^>]*)?>([\\s\\S]*?)</'+tag+'>','i'))?.[1]||'')
    const title=field('title'),url=field('link')||part.match(/<link[^>]*href="([^"]+)"/i)?.[1]
    const date=Date.parse(field('pubDate')||field('published')||field('updated'))
    if(!title||!url||!/^https:\/\//.test(url)||!date||date>now+60000||now-date>72*3600000)continue
    let summary=field('description')||field('summary')||field('media:description')
    summary=summary.replace(/https?:\/\/\S+/g,'').trim()
    const max=source==='Le Figaro'?15:34
    const excerpt=summary.split(/\s+/).slice(0,max).join(' ')
    const number=[...new Set((title+' '+excerpt).match(/\b\d+(?:[.,]\d+)?\s*(?:%|milliards?|millions?|euros?|km|°C|ans|tonnes|heures)/gi)||[])].slice(0,3).join(' · ')
    items.push({title:title.slice(0,220),url,d:new Date(date).toLocaleDateString('fr-FR',{timeZone:'Europe/Paris'}),stamp:date,
      source,topic,number,summary:excerpt+(summary.length>excerpt.length?'…':'')})
    if(items.length===6)break
  }
  return items
}
let cached,loading
export async function collect(upstream=fetch){
  if(cached&&Date.now()-cached.time<15*60000)return cached
  if(loading)return loading
  loading=(async()=>{
    const groups=await Promise.all(sources.map(async([source,topic,url])=>{
      try{
        const r=await upstream(url,{signal:AbortSignal.timeout(9000),headers:{Accept:'application/rss+xml, application/atom+xml, application/xml'}})
        if(!r.ok)return []
        return parseFeed((await r.text()).slice(0,1800000),source,topic)
      }catch{return []}
    }))
    const all=groups.flat().sort((a,b)=>b.stamp-a.stamp)
    const seen=new Set()
    const items=all.filter(a=>{
      if(seen.has(a.url)||seen.has(a.title))return false
      seen.add(a.url);seen.add(a.title);return true
    })
    if(items.length)cached={items,time:Date.now()}
    return {items,time:Date.now()}
  })()
  try{return await loading}finally{loading=null}
}
