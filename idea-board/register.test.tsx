import { expect, test } from 'claude-code/testing'
import type { On } from 'claude-code'

const TASKS = '/proj/.claude/.shizune/tasks.json'
const LIST = '/home/me/.claude/.shizune/projects.json'

const CONFIG = '/home/me/.claude/.shizune/config.json'

const PANE = {
  plugin: 'shizune',
  component: 'Pane',
  requestId: 'idea-board',
  props: {
    title: 'Ideas',
    isFocused: false,
    bodyColumns: 60,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 30 },
    view: {},
  },
} as const

// Stands in for the engine: a store, a clock and a folder of files.
function engine(on: On, files: Map<string, string>, now = () => 1000) {
  on('env.get', () => ({ value: '/home/me' }))
  on('command.register', () => ({ value: { command: 'ideas' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.cwd', () => ({ value: '/proj' }))
  on('clock.now', () => ({ value: now() }))
  on('fs.exists', (_, e) => ({ value: files.has(e.path) }))
  on('fs.read', (_, e) => ({ value: files.get(e.path) ?? '' }))
  on('fs.write', (_, e) => {
    files.set(e.path, e.text)
    return { value: undefined }
  })
}

test('add a task, tick it done, and find it in the Done tab', async ($, on) => {
  engine(on, new Map())

  await $.session.start({ cwd: '/proj', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })

  await ui.input({ key: 'new', text: 'Add dark mode\nfollow the system theme' })
  expect(await ui.find({ type: 'Text', text: /Add dark mode/ })).toBeDefined()
  const keys = (await ui.findAll({ type: 'Button' })).map(b => b.key ?? '')
  expect(keys.some(k => k.startsWith('push-'))).toBe(false)

  const done = (await ui.findAll({ type: 'Button' })).find(b => b.key?.startsWith('done-'))
  await ui.press({ key: done!.key! })
  expect(await ui.find({ type: 'Text', text: /Add dark mode/ })).toBeUndefined()
  await ui.press({ key: 'tab-done' })
  expect(await ui.find({ type: 'Text', text: /Add dark mode/ })).toBeDefined()
  await ui.unmount()
})

test('TODO.md keeps its own text; the board reads back what it wrote', async ($, on) => {
  const files = new Map([['/proj/TODO.md', '# My todo\n\n- buy milk\n']])
  engine(on, files)

  await $.session.start({ cwd: '/proj', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })

  await ui.input({ key: 'new', text: 'Try SQLite\nfor offline mode' })

  const todo = files.get('/proj/TODO.md') ?? ''
  expect(todo.startsWith('# My todo\n\n- buy milk')).toBe(true)
  expect(todo).toContain('## Tasks')
  expect(todo).toContain('- [ ] Try SQLite <!-- ib:')
  expect(todo).toContain('  for offline mode')

  // A hand edit (ticking the box) shows in the pane after a reload.
  files.set('/proj/TODO.md', todo.replace('- [ ] Try SQLite', '- [x] Try SQLite'))
  await ui.press({ key: 'reload' })
  expect(await ui.find({ type: 'Text', text: /Try SQLite/ })).toBeUndefined()
  await ui.press({ key: 'tab-done' })
  expect(await ui.find({ type: 'Text', text: /Try SQLite/ })).toBeDefined()
  await ui.unmount()
})

test('tasks.json and projects.json follow TODO.md', async ($, on) => {
  const other = { path: '/other', name: 'other', goal: 'Sell it', due: 'Fri', done: 1, total: 3, spentMs: 0 }
  const files = new Map([[LIST, JSON.stringify({ projects: [other] })]])
  engine(on, files)
  await $.session.start({ cwd: '/proj', surface: 'desktop', isInteractive: true })
  expect(files.has(TASKS)).toBe(false)

  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /other · ✅ 1\/3/ })).toBeDefined()
  await ui.input({ key: 'new', text: 'Ship v1' })
  expect(JSON.parse(files.get(TASKS)!).tasks[0].text).toBe('Ship v1')
  expect(JSON.parse(files.get(LIST)!).projects.map((p: { name: string }) => p.name)).toEqual(['other', 'proj'])

  const done = (await ui.findAll({ type: 'Button' })).find(b => b.key?.startsWith('done-'))
  await ui.press({ key: done!.key! })
  expect(JSON.parse(files.get(LIST)!).projects).toEqual([other])
  await ui.unmount()
})

test('a broken projects.json is left as it is', async ($, on) => {
  const files = new Map([[LIST, '{ broken'], ['/proj/TODO.md', '# TODO\n']])
  engine(on, files)
  await $.session.start({ cwd: '/proj', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /Could not update the project list/ })).toBeDefined()
  expect(files.get(LIST)).toBe('{ broken')
  await ui.unmount()
})

test('the redesigned pane draws on every surface', async ($, on) => {
  engine(on, new Map())
  await $.session.start({ cwd: '/proj', surface: 'desktop', isInteractive: true })
  const first = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await first.input({ key: 'new', text: 'Card title\nwith detail' })
  await first.unmount()
  for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...PANE, surface })
    expect(await ui.find({ type: 'Text', text: /Card title/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /with detail/ })).toBeDefined()
    await ui.unmount()
  }
})

test('▶ puts a session request in the prompt box instead of sending it', async ($, on) => {
  engine(on, new Map())
  const filled: string[] = []
  on('prompt.fill', (_, e) => {
    filled.push(e.text)
    return { isFilled: true }
  })
  on('ui.toast', () => ({ value: undefined }))
  on('prompt.submit', () => {
    throw new Error('the board must not submit prompts itself')
  })

  await $.session.start({ cwd: '/proj', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await ui.input({ key: 'new', text: 'How to publish?' })
  const sess = (await ui.findAll({ type: 'Button' })).find(b => b.key?.startsWith('sess-'))
  await ui.press({ key: sess!.key! })

  expect(filled[0]).toContain('Start a new session for this task')
  expect(filled[0]).toContain('How to publish?')
  await ui.unmount()
})


test('an older block with a Notes section loads every item as a task', async ($, on) => {
  const files = new Map([
    [
      '/proj/TODO.md',
      '# TODO\n\n<!-- idea-board:start -->\n\n## Tasks\n\n- [ ] Old task\n\n## Notes\n\n- [ ] Old note\n\n<!-- idea-board:end -->\n',
    ],
  ])
  engine(on, files)
  await $.session.start({ cwd: '/proj', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /Old note/ })).toBeDefined()
  await ui.unmount()
})

test('a message that is only todo lines becomes tasks and is stopped', async ($, on) => {
  engine(on, new Map())
  on('prompt.submit', () => {
    throw new Error('the message should not reach the model')
  })
  await $.session.start({ cwd: '/proj', surface: 'desktop', isInteractive: true })

  const r = await $.prompt.submit({
    text: 'todo: Write the README\nTODO: add a license',
    origin: { kind: 'composer' },
    wait: false,
  })
  expect(r.drop).toContain('2 tasks')

  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /Write the README/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /add a license/ })).toBeDefined()
  await ui.unmount()
})

test('todo lines are taken out of a longer message and the rest goes on', async ($, on) => {
  engine(on, new Map())
  const toasts: string[] = []
  on('ui.toast', (_, e) => {
    toasts.push(String(e.text))
    return { value: undefined }
  })
  let reached = ''
  on('prompt.submit', (_, e) => {
    reached = e.text
    return { text: e.text }
  })
  await $.session.start({ cwd: '/proj', surface: 'desktop', isInteractive: true })

  await $.prompt.submit({
    text: 'Fix the login bug please.\ntodo: check the logout flow too',
    origin: { kind: 'composer' },
    wait: false,
  })
  expect(reached).toBe('Fix the login bug please.')
  expect(toasts[0]).toContain('check the logout flow too')
})

test('the pane field drops a typed todo: prefix', async ($, on) => {
  engine(on, new Map())
  await $.session.start({ cwd: '/proj', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await ui.input({ key: 'new', text: 'todo: Ship it' })
  expect(await ui.find({ type: 'Text', text: /^Ship it/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /todo: Ship/i })).toBeUndefined()
  await ui.unmount()
})

const RULES = '/home/me/.claude/.shizune/rules.md'

test('the pane shows goal, due, progress and time spent', async ($, on) => {
  const files = new Map([
    ['/proj/TODO.md', '# TODO\n\nGoal: Ship one view\nDue: Sun 20 Dec\n'],
    [RULES, 'Grill me first.'],
  ])
  let now = 1000
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', (_, e) => ({ text: '' }))
  engine(on, files, () => now)
  await $.session.start({ cwd: '/proj', surface: 'desktop', isInteractive: true })

  await $.turn.start({ text: 'hi', turnId: 't1' })
  now += 5 * 60000
  await $.turn.complete({ turnId: 't1', text: 'ok', reason: 'answer' } as never)

  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await ui.find({ type: 'Text', text: /Ship one view/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /This project: proj/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /▱▱▱▱▱▱  0\/0 done/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /⏱ 5m spent   📅 due Sun 20 Dec/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /Next:/ })).toBeUndefined()
  await ui.input({ key: 'new', text: 'Write it' })
  expect(await ui.find({ type: 'Text', text: /Next: Write it/ })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: /strict: on/ })).toBeDefined()
  await ui.unmount()
})

test('rules join the system prompt; status is sent once; trivial skips', async ($, on) => {
  engine(on, new Map([[RULES, 'Grill me first.']]))
  on('prompt.compose', () => ({ sections: [] }))
  let context: readonly string[] | undefined
  on('prompt.submit', (_, e) => {
    context = e.context
    return { text: e.text }
  })
  await $.session.start({ cwd: '/proj', surface: 'desktop', isInteractive: true })

  const composed = await $.prompt.compose({ model: 'm', promptModel: 'm', surfaces: ['desktop'], tools: [], outputStyle: null, traits: [] } as never)
  expect(composed.sections[0]?.text).toContain('Grill me first.')

  const say = (text: string) => $.prompt.submit({ text, origin: { kind: 'composer' }, wait: false })
  await say('add a feature')
  expect(context?.[0]).toContain('Shizune project status')
  await say('and another')
  expect(context).toBeUndefined()
  await say('trivial: rename this')
  expect(context?.[0]).toContain('skip the Shizune rules')
})

test('without a rules file nothing is injected', async ($, on) => {
  engine(on, new Map())
  on('prompt.compose', () => ({ sections: [] }))
  await $.session.start({ cwd: '/proj', surface: 'desktop', isInteractive: true })
  const composed = await $.prompt.compose({ model: 'm', promptModel: 'm', surfaces: ['desktop'], tools: [], outputStyle: null, traits: [] } as never)
  expect(composed.sections).toHaveLength(0)
})

test('a change in the pane keeps a tick made in TODO.md since it was read', async ($, on) => {
  const files = new Map<string, string>()
  engine(on, files)
  await $.session.start({ cwd: '/proj', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await ui.input({ key: 'new', text: 'First task' })

  // Claude ticks it in the file mid-turn; the pane has not reloaded yet.
  files.set('/proj/TODO.md', files.get('/proj/TODO.md')!.replace('- [ ] First task', '- [x] First task'))
  await ui.input({ key: 'new', text: 'Second task' })

  expect(files.get('/proj/TODO.md')).toContain('- [x] First task')
  expect(files.get('/proj/TODO.md')).toContain('- [ ] Second task')
  await ui.unmount()
})

test('track and strict are saved for every project and change what Claude gets', async ($, on) => {
  const files = new Map([[RULES, 'Grill me first.'], ['/proj/TODO.md', '# TODO\n\nGoal: Ship\n']])
  engine(on, files)
  on('prompt.compose', () => ({ sections: [] }))
  let context: readonly string[] | undefined
  on('prompt.submit', (_, e) => {
    context = e.context
    return { text: e.text }
  })
  await $.session.start({ cwd: '/proj', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  const composed = async () =>
    (await $.prompt.compose({ model: 'm', promptModel: 'm', surfaces: ['desktop'], tools: [], outputStyle: null, traits: [] } as never))
      .sections.map(x => x.text).join('')

  await ui.press({ key: 'toggle-strict' })
  expect(await composed()).not.toContain('Grill me first.')
  expect(await composed()).toContain('TODO.md')
  expect(JSON.parse(files.get(CONFIG)!)).toEqual({ strict: false })

  await ui.press({ key: 'toggle-track' })
  expect(await composed()).toBe('')
  await $.prompt.submit({ text: 'hello', origin: { kind: 'composer' }, wait: false })
  expect(context).toBeUndefined()

  // A change made by another session holds here too.
  files.set(CONFIG, JSON.stringify({ track: true, strict: true }))
  expect(await composed()).toContain('Grill me first.')

  // A broken file is reported and left as it is.
  files.set(CONFIG, '{ broken')
  await ui.press({ key: 'toggle-strict' })
  expect(files.get(CONFIG)).toBe('{ broken')
  await ui.unmount()
})

test('due dates are shown relative to today', async ($, on) => {
  const project = (name: string, due: string) => ({ path: `/${name}`, name, goal: '', due, done: 0, total: 1, spentMs: 0 })
  const list = [
    project('a', 'Fri 18 Dec 2026'),
    project('b', '2026-12-19'),
    project('c', 'Wed 23 December 2026'),
    project('d', 'Tue 15 Dec 2026'),
    project('e', 'Friday'),
  ]
  const files = new Map([[LIST, JSON.stringify({ projects: list })]])
  engine(on, files, () => new Date(2026, 11, 18, 23, 0).getTime())
  await $.session.start({ cwd: '/proj', surface: 'desktop', isInteractive: true })
  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  for (const text of [/today \(18 Dec\)/, /tomorrow \(19 Dec\)/, /in 5 days \(23 Dec\)/, /3 days overdue \(15 Dec\)/, /📅 Friday/]) {
    expect(await ui.find({ type: 'Text', text })).toBeDefined()
  }
  await ui.unmount()
})
