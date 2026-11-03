import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Window } from 'happy-dom'
import { projectHistoryEntries } from '../../../packages/application-runtime/src/transforms/history-text.ts'
import { activate, projectDialogue } from './nom-dialogue.js'
const rule = JSON.parse(await readFile(new URL('./resources/nom-dialogue.rule.json', import.meta.url), 'utf8'))
const source = { kind: 'agent-session' as const, sessionId: 'test' }
const raw = '前文<nom|smile|你好 & 世界>中间<nom|smile|你好 & 世界>\n<nom|thinking|还没闭合'
const projected = projectHistoryEntries({ source, phase: 'display', streaming: true,
 entries: [{ id: 'entry', source, text: raw, sequence: 0 }],
 rules: [{ ...rule, id: 'nom-dialogue', version: 1, owner: { kind: 'workspace' } }],
})
assert.equal(projected.diagnostics.length, 0)
const rendered = await projectDialogue({ displayText: projected.entries[0]!.text })
assert.equal(rendered.mounts.length, 2)
assert.equal(rendered.matches.size, 2)
assert.equal(rendered.mounts[0].part.content.dialogue, '你好 & 世界')
assert.ok(projected.entries[0]!.text.endsWith('<nom|thinking|还没闭合'))
assert.equal(projectHistoryEntries({ source, phase: 'prompt', entries: [{id:'entry', source, text:raw, sequence:0}], rules:[{...rule,id:'nom-dialogue',version:1,owner:{kind:'workspace'}}] }).entries[0]!.text, raw)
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
  const output = projectHistoryEntries({ source, phase: 'display',
    entries: [{ id: 'fallback', source, text: `<nom|${expression}|保留对白>`, sequence: 0 }],
    rules: [{ ...rule, id: 'nom-dialogue', version: 1, owner: { kind: 'workspace' } }],
  })
  const projection = await projectDialogue({ displayText: output.entries[0]!.text })
  assert.equal(projection.mounts.length, 1, expression)
  registrations[0].renderer.mount(root, { part: projection.mounts[0].part })
  const expected = ['thinking', 'done'].includes(expression) ? expression : 'smile'
  assert.ok(root.querySelector('img')!.getAttribute('src')!.endsWith(`/assets/expressions/${expected}.png`), expression)
  assert.equal(root.querySelector('.words')!.textContent, '保留对白')
}
handle.dispose()
await window.happyDOM.close()
console.log('Nom dialogue: pipeline, repeated matches, streaming boundary, prompt preservation, safe DOM and image fallback passed')
