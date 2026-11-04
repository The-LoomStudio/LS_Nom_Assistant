import assert from 'node:assert/strict'
import { Window } from 'happy-dom'
import { activate, projectDialogue } from './nom-dialogue.js'

const raw = '前文<nom|smile|你好 & 世界>中间<nom|smile|你好 & 世界>\n<nom|thinking|还没闭合'
const rendered = await projectDialogue({ displayText: raw })
assert.equal(rendered.mounts.length, 2)
assert.equal(rendered.matches.size, 2)
assert.equal(rendered.mounts[0].part.content.dialogue, '你好 & 世界')
const window = new Window()
Object.assign(globalThis, { document: window.document })
const registrations: any[] = []
const handle = activate({ files: { url: (path: string) => `/extensions/official.loom-assistant/revision/files/${path}` },
 renderers: { register: (definition: unknown, renderer: unknown) => { registrations.push({definition,renderer}); return {dispose(){}} } } })
const root = window.document.createElement('div')
registrations[0].renderer.mount(root, { part: {type:'artifact', content:{expression:'../../escape',dialogue:'<script>alert(1)</script>'}} })
assert.equal(root.querySelectorAll('script').length, 0)
assert.equal(root.querySelector('.words')?.textContent, '<script>alert(1)</script>')
assert.ok(root.querySelector('img')?.getAttribute('src')?.endsWith('/assets/expressions/smile.png'))
root.querySelector('img')!.dispatchEvent(new window.Event('error'))
assert.equal(root.querySelector('img')!.hidden, true)
for (const expression of ['smile', 'thinking', 'done', 'unknown', '微笑', 'smile.png', '', 'constructor', '__proto__', '../../escape']) {
  const projection = await projectDialogue({ displayText: `<nom|${expression}|保留对白>` })
  assert.equal(projection.mounts.length, 1, expression)
  registrations[0].renderer.mount(root, { part: projection.mounts[0].part })
  const expected = ['thinking', 'done'].includes(expression) ? expression : 'smile'
  assert.ok(root.querySelector('img')!.getAttribute('src')!.endsWith(`/assets/expressions/${expected}.png`), expression)
  assert.equal(root.querySelector('.words')!.textContent, '保留对白')
}
handle.dispose()
await window.happyDOM.close()
console.log('Nom dialogue: direct markers, repeated matches, incomplete marker, safe DOM and image fallback passed')
