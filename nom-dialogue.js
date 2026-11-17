// Display-only protocol. Model text is never parsed as HTML or executed.
const expressions = Object.freeze({
  smile: 'assets/expressions/smile.png',
  happy: 'assets/expressions/smile.png',
  thinking: 'assets/expressions/thinking.png',
  done: 'assets/expressions/done.png',
})
const pattern = /<nom\|([^|<>\r\n]*)\|([^<>]*?)>/g

const dialogueStyles = `
  :host{container-type:inline-size}
  .nom{display:flex;align-items:flex-end;gap:12px;max-width:680px;margin:16px 0;font:inherit}
  .portrait{width:clamp(76px,22%,140px);height:auto;aspect-ratio:1;object-fit:contain;flex:none;filter:drop-shadow(0 5px 10px rgb(8 12 16 / .18))}
  .body{position:relative;min-width:0;max-width:100%;padding:18px 22px;border-radius:24px 24px 24px 6px;background:var(--loom-color-surface-raised, #fff);color:var(--loom-color-text, #293238);border:1px solid var(--loom-color-border, transparent);box-shadow:0 8px 32px rgb(8 12 16 / .18)}
  .body::before{content:'';position:absolute;left:-7px;bottom:38px;width:14px;height:14px;transform:rotate(45deg);background:inherit;border-left:1px solid var(--loom-color-border, transparent);border-bottom:1px solid var(--loom-color-border, transparent)}
  .name{margin:0 0 8px;font-size:1.05em;font-weight:700;line-height:1.4;color:var(--loom-color-text, #293238)}
  .words{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;font-weight:500;line-height:1.8;color:var(--loom-color-text, #293238)}
  .portrait[hidden]+.body::before{display:none}
  @container (max-width:360px){.nom{gap:8px}.portrait{width:76px}.body{padding:14px}.body::before{bottom:28px}}
`

export async function projectDialogue(context) {
  const matches = new Map()
  const mounts = []
  for (const match of context.displayText.matchAll(pattern)) {
    if (!match[2].trim()) continue
    const id = `nom-dialogue:${match.index}`
    matches.set(id, { start: match.index, end: match.index + match[0].length })
    mounts.push({
      key: id,
      target: { slot: 'node.inline', selector: { kind: 'match-ref', matchId: id }, placement: 'replace' },
      part: { type: 'artifact', artifactType: 'nom.dialogue', content: { expression: match[1], dialogue: match[2] } },
    })
  }
  return { matches, mounts }
}

function renderDialogue(root, context, filesUrl) {
  const value = context.part?.type === 'artifact' ? context.part.content : undefined
  if (!value || typeof value.dialogue !== 'string' || !value.dialogue.trim()) {
    root.replaceChildren()
    return
  }

  const expressionPath = Object.hasOwn(expressions, value.expression) ? expressions[value.expression] : expressions.smile
  const portraitSrc = filesUrl(expressionPath)

  const existingSection = root.querySelector(':scope > section.nom')
  if (existingSection) {
    const existingPortrait = existingSection.querySelector(':scope > img.portrait')
    const existingWords = existingSection.querySelector(':scope > .body > p.words')
    if (existingPortrait && existingWords) {
      if (existingPortrait.getAttribute('src') !== portraitSrc) {
        existingPortrait.hidden = false
        existingPortrait.src = portraitSrc
      }
      existingWords.textContent = value.dialogue
      return
    }
  }

  const style = document.createElement('style')
  style.textContent = dialogueStyles
  const section = document.createElement('section')
  section.className = 'nom'
  section.setAttribute('aria-label', '诺姆对话')
  const portrait = document.createElement('img')
  portrait.className = 'portrait'
  portrait.alt = '诺姆'
  portrait.src = portraitSrc
  portrait.addEventListener('error', () => { portrait.hidden = true }, { once: true })
  const body = document.createElement('div')
  body.className = 'body'
  const name = document.createElement('p')
  name.className = 'name'
  name.textContent = '诺姆'
  const words = document.createElement('p')
  words.className = 'words'
  words.textContent = value.dialogue
  body.append(name, words)
  section.append(portrait, body)
  root.replaceChildren(style, section)
}

export function activate(ctx) {
  const mountedRoots = new Map()
  const handles = ['narrative.entry.inline', 'agent.message.inline'].map((surface, index) => ctx.renderers.register({
    id: index ? 'nom.dialogue.agent' : 'nom.dialogue.narrative',
    name: '诺姆对话',
    surface,
    instanceScope: index ? 'message' : 'node',
    adapter: 'shadow',
    fallback: 'hidden',
  }, {
    projectNodeWithAnchors: projectDialogue,
    mount(root, context) {
      const scopeKey = `${context.surface}:${context.scope?.key ?? ''}`
      let roots = mountedRoots.get(scopeKey)
      if (!roots) {
        roots = new Set()
        mountedRoots.set(scopeKey, roots)
      }
      roots.add(root)
      renderDialogue(root, context, ctx.files.url)
      return {
        dispose() {
          roots.delete(root)
          if (roots.size === 0) mountedRoots.delete(scopeKey)
        },
      }
    },
    update(context) {
      const scopeKey = `${context.surface}:${context.scope?.key ?? ''}`
      const roots = mountedRoots.get(scopeKey)
      if (!roots || roots.size !== 1) return
      const [root] = roots
      if (root.isConnected) renderDialogue(root, context, ctx.files.url)
    },
  }))
  return {
    dispose() {
      mountedRoots.clear()
      for (const handle of handles) handle.dispose()
    },
  }
}
