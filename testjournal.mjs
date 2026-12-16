import assert from 'node:assert/strict'
import {collect,parseFeed} from './journal.mjs'
const now=new Date().toUTCString()
const xml='<rss><channel><item><title><![CDATA[Énergie &amp; société]]></title><link>https://www.lemonde.fr/test</link><pubDate>'+now+'</pubDate><description>Hausse de 12 % en un an.</description></item></channel></rss>'
const atom='<feed><entry><title>Le journal</title><link rel="alternate" href="https://www.youtube.com/watch?v=test"/><published>'+new Date().toISOString()+'</published></entry></feed>'
assert.equal(parseFeed(xml,'Le Monde',0)[0].number,'12 %')
assert.equal(parseFeed(atom,'HugoDécrypte',1)[0].title,'Le journal')
assert.equal(parseFeed(xml,'Le Monde',0,Date.now()+80*3600000).length,0)
const data=await collect(async url=>new Response(url.includes('youtube')?atom:xml))
assert.equal(data.items.length,2)
console.log('Flux de test RSS et Atom validés, dates et doublons contrôlés.')
