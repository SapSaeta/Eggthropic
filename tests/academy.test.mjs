import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {assessment} from '../src/lib/assessment.ts'
import {topics} from '../src/lib/architect/course.ts'
const read=folder=>readdirSync('content/'+folder).filter(f=>f.endsWith('.json')).map(f=>JSON.parse(readFileSync('content/'+folder+'/'+f,'utf8')))
const lessons=read('lecciones').filter(l=>l.status==='published')
const guides=read('guias-rapidas')
const resources=read('aprende')
const routes=JSON.parse(readFileSync('content/rutas.json','utf8'))
test('Todas las páginas públicas tienen URL propia y las prácticas tienen lectura',()=>{
 const urls=[...lessons.map(l=>'/aprende/ruta/'+l.ruta+'/'+l.slug),...guides.map(g=>'/aprende/'+g.slug)]
 assert.equal(new Set(urls).size,urls.length)
 for(const t of topics)assert.ok(urls.includes('/aprende/ruta/cert-architect-f/'+t.slug))
 for(const l of lessons)assert.ok(routes[l.ruta]&&l.orden<=routes[l.ruta].total)
 for(const r of resources)assert.equal(new URL(r.url).protocol,'https:')
 for(const l of [...lessons,...guides]){
   for(const [,href] of l.contenido.matchAll(/\]\((\/aprende\/[^)#?]+)\)/g))assert.ok(urls.includes(href)||Object.keys(routes).some(r=>href==='/aprende/ruta/'+r),href)
 }
})
test('Evaluaciones completas y bloques interactivos con datos válidos',()=>{
 for(const item of [...lessons,...guides]){
  const quiz=assessment(item.contenido)
  if(item.ruta?.startsWith('cert-'))assert.ok(quiz.questions.length>0,item.slug)
  for(const q of quiz.questions)assert.ok(q.opciones[q.correcta]&&q.explicacion)
  const blocks=[...item.contenido.matchAll(/```saeta-([a-z]+)\s*\n([\s\S]*?)\n```/g)]
  assert.equal(blocks.length,item.contenido.split('```saeta-').length-1)
  for(const [,type,content] of blocks){
    assert.ok('caja chat comparativa examen flujo linea mapa pregunta prompt radial resumen tarjetas terminal'.split(' ').includes(type))
    const data=JSON.parse(content)
    if(type==='pregunta')assert.ok(data.opciones[data.correcta])
  }
 }
})
