import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Item, Project } from '../types'

const PANE = 'idea-board'
const TITLE = 'Shizune'

const items = atom({ plugin: 'shizune', key: 'items' } as const, [], { shape: 'items-1' })
const status = atom({ plugin: 'shizune', key: 'status' } as const, null)
const projects = atom({ plugin: 'shizune', key: 'projects' } as const, [], { shape: 'projects-1' })
const tab = atom({ plugin: 'shizune', key: 'tab' } as const, 'open')
const goal = atom({ plugin: 'shizune', key: 'goal' } as const, '')
const due = atom({ plugin: 'shizune', key: 'due' } as const, '')
const spentMs = atom({ plugin: 'shizune', key: 'spentMs' } as const, 0)
const track = atom({ plugin: 'shizune', key: 'track' } as const, true)
const strict = atom({ plugin: 'shizune', key: 'strict' } as const, true)
const hasRules = atom({ plugin: 'shizune', key: 'hasRules' } as const, false)
const briefed = atom({ plugin: 'shizune', key: 'briefed' } as const, '')

type Saved = { items: Item[] }

function titleOf(item: Item): string {
  const first = (item.text.split('\n')[0] ?? '').trim()
  return first.length > 120 ? first.slice(0, 117) + '...' : first
}

// ---- Storage -------------------------------------------------------------
//
// <project>/TODO.md                     the tasks; the only place they are edited
// <project>/.claude/.shizune/tasks.json Shizune's copy, plus time spent
// ~/.claude/.shizune/projects.json      every unfinished project
// ~/.claude/.shizune/config.json        track and strict, for every project
//
// In TODO.md the board owns only the block between the two markers, so
// anything else in the file is left alone.

const START = '<!-- idea-board:start (managed by Shizune; edit freely, keep these markers) -->'
const END = '<!-- idea-board:end -->'

let cwd = '.'
let lastWritten = ''
const turnStarts = new Map<string, number>()

const todoPath = () => `${cwd}/TODO.md`
const tasksPath = () => `${cwd}/.claude/.shizune/tasks.json`

async function shizuneHome($: EngineInterface): Promise<string | null> {
  const home = await $.env.get('HOME')
  return home ? `${home}/.claude/.shizune` : null
}

type Meta = { id?: string; c?: number; s?: 1 }

function toMarkdown(saved: Saved): string {
  const out: string[] = [START]
  out.push('', '## Tasks', '')
  if (saved.items.length === 0) out.push('_No tasks yet._')
  for (const i of saved.items) {
    const [first = '', ...rest] = i.text.split('\n')
    const meta: Meta = { id: i.id, c: i.createdAt }
    if (i.sentToSession) meta.s = 1
    out.push(`- [${i.isDone ? 'x' : ' '}] ${first.trim()} <!-- ib:${JSON.stringify(meta)} -->`)
    for (const line of rest) if (line.trim()) out.push(`  ${line.trim()}`)
  }
  out.push('', END)
  return out.join('\n')
}

function fromMarkdown(text: string): Saved | null {
  const a = text.indexOf(START.slice(0, 22))
  const b = text.indexOf(END)
  if (a < 0 || b < a) return null
  const lines = text.slice(a, b).split('\n')
  const list: Item[] = []
  let n = 0
  for (const line of lines) {
    const it = line.match(/^[-*] \[( |x|X)\] (.*?)\s*(?:<!-- ib:(\{.*\}) -->)?\s*$/)
    if (it) {
      let meta: Meta = {}
      try {
        meta = it[3] ? (JSON.parse(it[3]) as Meta) : {}
      } catch {}
      n += 1
      list.push({
        id: meta.id ?? `md-${n}-${(it[2] ?? '').slice(0, 24)}`,
        text: (it[2] ?? '').trim(),
        isDone: it[1] !== ' ',
        createdAt: meta.c ?? 0,
        ...(meta.s ? { sentToSession: true } : {}),
      })
      continue
    }
    const last = list[list.length - 1]
    if (last && /^\s{2,}\S/.test(line)) last.text += `\n${line.trim()}`
  }
  return { items: list }
}

async function readFile($: EngineInterface, path: string): Promise<string | null> {
  if (!(await $.fs.exists(path))) return null
  return String(await $.fs.read(path))
}

async function save($: EngineInterface) {
  const path = todoPath()
  try {
    const block = toMarkdown({ items: await read($, items) })
    const old = (await readFile($, path)) ?? ''
    const a = old.indexOf(START.slice(0, 22))
    const b = old.indexOf(END)
    const next =
      a >= 0 && b > a
        ? old.slice(0, a) + block + old.slice(b + END.length)
        : old.trim()
          ? `${old.replace(/\s*$/, '')}\n\n${block}\n`
          : `# TODO\n\n${block}\n`
    lastWritten = next
    await $.fs.write(path, next)
  } catch (err) {
    await update($, status, () => `Could not write ${path}: ${String(err)}`)
  }
  await sync($)
}

// track and strict apply to every project, so they live in one file.
type Config = { track?: boolean; strict?: boolean }

async function configPath($: EngineInterface): Promise<string | null> {
  const home = await shizuneHome($)
  return home && `${home}/config.json`
}

// The file is the truth, so another session's change holds.
async function readConfig($: EngineInterface) {
  try {
    const path = await configPath($)
    if (!path) return
    const config = await readJson<Config>($, path, {})
    await update($, track, () => config.track !== false)
    await update($, strict, () => config.strict !== false)
  } catch (err) {
    await update($, status, () => `Could not read config.json: ${String(err)}`)
  }
}

async function toggle($: EngineInterface, key: 'track' | 'strict') {
  try {
    const path = await configPath($)
    if (!path) return
    await readConfig($)
    const config = await readJson<Config>($, path, {})
    const isOn = !(key === 'track' ? await read($, track) : await read($, strict))
    await writeJson($, path, { ...config, [key]: isOn })
    if (key === 'track') await update($, track, () => isOn)
    else await update($, strict, () => isOn)
    // So that the next message gets the status again, if it should.
    await update($, briefed, () => '')
  } catch (err) {
    await update($, status, () => `Could not save config.json: ${String(err)}`)
  }
}

// A missing file is an empty one; a file that cannot be parsed throws, so
// that it is never written over.
async function readJson<T>($: EngineInterface, path: string, empty: T): Promise<T> {
  const text = await readFile($, path)
  return text === null || !text.trim() ? empty : (JSON.parse(text) as T)
}

async function writeJson($: EngineInterface, path: string, value: unknown) {
  const next = `${JSON.stringify(value, null, 2)}\n`
  if ((await readFile($, path)) !== next) await $.fs.write(path, next)
}

// Brings tasks.json and projects.json up to date with this project. A folder
// without a TODO.md is not a project: it is not listed and gets no files. A
// project with every task ticked leaves the list.
async function sync($: EngineInterface) {
  await readConfig($)
  try {
    const home = await shizuneHome($)
    const listPath = home && `${home}/projects.json`
    let all = listPath ? (await readJson($, listPath, { projects: [] as Project[] })).projects : []
    if ((await readFile($, todoPath())) !== null) {
      await readGoal($)
      const list = await read($, items)
      const mine: Project = {
        path: cwd,
        name: folderName(),
        goal: await read($, goal),
        due: await read($, due),
        done: list.filter(i => i.isDone).length,
        total: list.length,
        spentMs: await read($, spentMs),
      }
      await writeJson($, tasksPath(), { goal: mine.goal, due: mine.due, spentMs: mine.spentMs, tasks: list })
      if (listPath) {
        const isFinished = mine.total > 0 && mine.done === mine.total
        const at = all.findIndex(p => p.path === cwd)
        const rest = all.filter(p => p.path !== cwd)
        if (!isFinished) rest.splice(at < 0 ? rest.length : at, 0, mine)
        all = rest
        await writeJson($, listPath, { projects: all })
      }
    }
    await update($, projects, () => all.filter(p => p.path !== cwd))
  } catch (err) {
    await update($, status, () => `Could not update the project list: ${String(err)}`)
  }
}

// Reload TODO.md when it changed outside the pane (by hand, or by Claude).
// Every change calls this first, so that save() does not write an older copy
// over those edits.
async function reloadIfChanged($: EngineInterface) {
  try {
    const text = await readFile($, todoPath())
    if (text === null || text === lastWritten) return
    lastWritten = text
    await update($, items, () => fromMarkdown(text)?.items ?? [])
  } catch {}
}

let seq = 0

// "todo: buy milk" at the start of a line. Case does not matter.
const TODO_LINE = /^\s*todo\s*:\s*(.*)$/i

function stripTodo(text: string): string {
  const m = text.match(TODO_LINE)
  return (m ? (m[1] ?? '') : text).trim()
}

async function addTasks($: EngineInterface, texts: string[]) {
  const now = await $.clock.now()
  const fresh: Item[] = texts
    .map(t => t.trim())
    .filter(t => t !== '')
    .map(text => {
      seq += 1
      return { id: `${now}-${seq}`, text, isDone: false, createdAt: now }
    })
  if (fresh.length === 0) return 0
  await reloadIfChanged($)
  await update($, items, l => [...fresh, ...l])
  await save($)
  return fresh.length
}

// ---- Keeper: rules, goal and time ----------------------------------------
//
// The rules are the person's own, in a private file outside any repository.

async function readRules($: EngineInterface): Promise<string> {
  try {
    const home = await shizuneHome($)
    return home ? ((await readFile($, `${home}/rules.md`)) ?? '').trim() : ''
  } catch {
    return ''
  }
}

const usesRules = async ($: EngineInterface) => (await read($, strict)) && (await readRules($)) !== ''

// Tracking applies to a project (a folder with a TODO.md), or to any folder
// while the rules are on, since they ask Claude to start one.
const isTracking = async ($: EngineInterface, isStrict: boolean) =>
  (await read($, track)) && (isStrict || (await $.fs.exists(todoPath())))

// Tells Claude the file format the pane can read back.
const FORMAT = `Shizune shows this project in a pane, read from TODO.md in the project folder. Keep "Goal:" and "Due:" lines outside the idea-board markers. Keep the major tasks as "- [ ]" lines inside the block between "<!-- idea-board:start -->" and "<!-- idea-board:end -->", and tick them there; other text inside that block is discarded. Shizune measures time spent, so report its figure rather than estimating.`

async function readGoal($: EngineInterface) {
  try {
    const text = (await readFile($, todoPath())) ?? ''
    await update($, goal, () => text.match(/^Goal:[ \t]*(.+)$/im)?.[1]?.trim() ?? '')
    await update($, due, () => text.match(/^Due:[ \t]*(.+)$/im)?.[1]?.trim() ?? '')
  } catch {}
}

const folderName = () => cwd.split('/').filter(Boolean).pop() ?? cwd

// Six cells; full only when every task is done.
function bar(done: number, total: number): string {
  const full = total ? Math.floor((done / total) * 6) : 0
  return '▰'.repeat(full) + '▱'.repeat(6 - full)
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']

// "Sun 20 Dec 2026" or "2026-12-20" as "in 2 days (20 Dec)". A date written
// any other way, such as "Friday", is shown as it is.
function relativeDue(text: string, now: number): string {
  const iso = text.match(/\b(\d{4})-(\d{2})-(\d{2})\b/)
  const long = text.match(/\b(\d{1,2})\s+([A-Za-z]{3})[A-Za-z]*,?\s+(\d{4})\b/)
  const year = Number(iso?.[1] ?? long?.[3])
  const month = iso ? Number(iso[2]) - 1 : MONTHS.indexOf((long?.[2] ?? '').toLowerCase())
  const day = Number(iso?.[3] ?? long?.[1])
  if (!year || month < 0) return text
  const today = new Date(now)
  const days = Math.round(
    (Date.UTC(year, month, day) - Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())) / 86400000,
  )
  const plural = (n: number) => `${n} day${n === 1 ? '' : 's'}`
  const when =
    days === 0 ? 'today' : days === 1 ? 'tomorrow' : days > 0 ? `in ${plural(days)}` : `⚠️ ${plural(-days)} overdue`
  const name = MONTHS[month] ?? ''
  return `${when} (${day} ${name.charAt(0).toUpperCase()}${name.slice(1)})`
}

function duration(ms: number): string {
  const min = Math.floor(ms / 60000)
  return min < 60 ? `${min}m` : `${Math.floor(min / 60)}h ${min % 60}m`
}

// "trivial" as the first or last word of a message.
const TRIVIAL = /^\s*trivial\b|\btrivial\s*[.!]?\s*$/i

// What Claude is told beside a typed message: where the project stands, on
// the first message and again when the tasks or goal change.
async function notesFor($: EngineInterface, text: string): Promise<string[]> {
  await readConfig($)
  const isStrict = await usesRules($)
  if (isStrict && TRIVIAL.test(text)) return ['The person said "trivial": skip the Shizune rules for this message.']
  if (!(await isTracking($, isStrict))) return []
  await reloadIfChanged($)
  await readGoal($)
  const list = await read($, items)
  const open = list.filter(i => !i.isDone).map(i => `- ${titleOf(i)}`)
  const state = [
    `Goal: ${(await read($, goal)) || 'not set'}`,
    `Due: ${(await read($, due)) || 'not set'}`,
    `Done: ${list.length - open.length} of ${list.length}`,
    'Open tasks:',
    ...(open.length ? open : ['- none']),
  ].join('\n')
  if ((await read($, briefed)) === state) return []
  await update($, briefed, () => state)
  return [`Shizune project status (time spent so far: ${duration(await read($, spentMs))}):\n${state}`]
}

export const register: Register = on => {

  on('session.start', async ($, e, next) => {
    cwd = await $.session.cwd()
    lastWritten = ''
    await update($, items, () => [])
    const rules = await readRules($)
    await update($, hasRules, () => rules !== '')
    try {
      const kept = await readJson($, tasksPath(), { spentMs: 0 })
      await update($, spentMs, () => Number(kept.spentMs) || 0)
    } catch (err) {
      await update($, status, () => `Could not read ${tasksPath()}: ${String(err)}`)
    }
    await reloadIfChanged($)
    await readGoal($)
    await sync($)

    await $.command.register({
      name: 'ideas',
      description: 'Open Shizune: goal, tasks and time for this project',
    })
    void $.ui.open({ id: PANE, title: TITLE })

    return next(e)
  })

  // Lines of a typed message that start with "todo:" become tasks. They are
  // taken out of the message; a message of nothing but todo lines is stopped.
  on('prompt.submit', async ($, e, next) => {
    const typed = e.origin?.kind === 'composer' || e.origin?.kind === 'bridge'
    if (!typed || e.command || e.isMeta) return next(e)

    const send = async (text: string) => {
      const notes = await notesFor($, text)
      return next({ ...e, text, ...(notes.length ? { context: [...(e.context ?? []), ...notes] } : {}) })
    }

    const lines = e.text.split('\n')
    const todos = lines.filter(l => TODO_LINE.test(l)).map(stripTodo)
    if (todos.length === 0) return send(e.text)

    const added = await addTasks($, todos)
    const rest = lines.filter(l => !TODO_LINE.test(l)).join('\n').trim()
    const what = added === 1 ? `"${todos.find(t => t !== '')}"` : `${added} tasks`

    if (rest === '') {
      return { drop: added > 0 ? `Added ${what} to your idea board.` : 'Nothing after todo: to add.' }
    }
    if (added > 0) $.ui.toast(`Added ${what} to your idea board`)
    return send(rest)
  })

  on('prompt.compose', async ($, e, next) => {
    const result = await next(e)
    const rules = await readRules($)
    await update($, hasRules, () => rules !== '')
    await readConfig($)
    const isStrict = rules !== '' && (await read($, strict))
    const parts = [...(isStrict ? [rules] : []), ...((await isTracking($, isStrict)) ? [FORMAT] : [])]
    if (parts.length === 0) return result
    return {
      ...result,
      sections: [...result.sections, { id: 'shizune:rules', text: parts.join('\n\n'), scope: 'session' }],
    }
  })

  // After /clear the next message gets the project status again.
  on('session.end', async ($, e, next) => {
    await update($, briefed, () => '')
    return next(e)
  })

  // Time is what Claude spends on turns of the main conversation.
  on('turn.start', async ($, e, next) => {
    if (!e.agentId) turnStarts.set(e.turnId, await $.clock.now())
    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    const started = turnStarts.get(e.turnId)
    if (started !== undefined) {
      turnStarts.delete(e.turnId)
      // Read from the file: another session on this project may have added.
      let before = await read($, spentMs)
      try {
        before = Number((await readJson($, tasksPath(), { spentMs: before })).spentMs) || 0
      } catch {}
      const total = before + Math.max(0, (await $.clock.now()) - started)
      await update($, spentMs, () => total)
    }
    await reloadIfChanged($)
    await readGoal($)
    await sync($)
    return next(e)
  })

  on('command.run', { command: 'ideas' }, async $ => {
    await $.ui.open({ id: PANE, title: TITLE, focus: true })
    return { text: 'Shizune opened.' }
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const ui = $.ui.resolve(e)
    const { Box, Text, Button, Input } = ui
    const list = await read($, items)
    const statusText = await read($, status)
    const others = await read($, projects)
    const goalText = await read($, goal)
    const dueText = await read($, due)
    const spent = await read($, spentMs)
    const now = await $.clock.now()
    const hasFile = await read($, hasRules)
    const isTrack = await read($, track)
    const isStrict = await read($, strict)

    const setStatus = (text: string | null) => update($, status, () => text)

    const add = async (value: string) => {
      await addTasks($, [stripTodo(value)])
    }

    const patch = async (id: string, fn: (i: Item) => Item) => {
      await reloadIfChanged($)
      await update($, items, l => l.map(i => (i.id === id ? fn(i) : i)))
      await save($)
    }

    const remove = async (id: string) => {
      await reloadIfChanged($)
      await update($, items, l => l.filter(i => i.id !== id))
      await save($)
    }

    // Puts the request in the prompt box; the person sends it with Enter, so
    // the session is started on their own words.
    const toSession = async (item: Item) => {
      const filled = await $.prompt.fill({
        text:
          `Start a new session for this task from my idea board, ` +
          `with a complete brief:\n\n${item.text}`,
      })
      if (filled.isFilled === false) {
        $.ui.toast('Could not reach the prompt box.')
        return
      }
      await patch(item.id, i => ({ ...i, sentToSession: true }))
      $.ui.toast('Press Enter in the prompt to start the session.')
    }

    const tabNow = await read($, tab)
    const hasHover = e.surface !== 'terminal'
    const open = list.filter(i => !i.isDone)
    const done = list.filter(i => i.isDone)
    const shown = tabNow === 'open' ? open : done
    // Next is the first open task as TODO.md lists them.
    const next = open[0]

    const row = (item: Item) => {
      const detail = item.text.split('\n').slice(1).join(' ').trim()
      const scope = `row-${item.id}`
      const icon = item.isDone ? '✓' : '○'
      return (
        <Box key={scope} paddingY={hasHover ? 'xs' : 0} hover={{ scope }}>
          <Button
            key={`done-${item.id}`}
            plain
            label={icon}
            onPress={() => patch(item.id, i => ({ ...i, isDone: !i.isDone }))}
          />
          <Box flexDirection="column" flexGrow={1} flexShrink={1} marginLeft={1}>
            <Text dimColor={item.isDone} strikethrough={item.isDone}>
              {titleOf(item)}
              {item.sentToSession ? <Text color="claude"> ▸</Text> : ''}
            </Text>
            {detail !== '' && (
              <Text dimColor size="footnote">
                {detail.slice(0, 160)}
              </Text>
            )}
            <Box gap={2}>
              {!item.isDone && (
                <Button key={`sess-${item.id}`} plain onPress={() => toSession(item)}>
                  <Text dimColor size="footnote">
                    ▶ Session
                  </Text>
                </Button>
              )}
              <Button key={`del-${item.id}`} plain onPress={() => remove(item.id)}>
                <Text dimColor size="footnote">
                  🗑 Delete
                </Text>
              </Button>
            </Box>
          </Box>
        </Box>
      )
    }

    const tabButton = (t: 'open' | 'done', label: string, count: number) => (
      <Button key={`tab-${t}`} plain onPress={() => update($, tab, () => t)}>
        <Text bold={tabNow === t} dimColor={tabNow !== t}>
          {label}
        </Text>
        <Text dimColor> {String(count)}</Text>
      </Button>
    )

    return (
      <Box flexDirection="column" gap={hasHover ? 'sm' : 0}>
        {/* Where the project stands */}
        <Box key="current" flexDirection="column">
          <Box justifyContent="space-between" gap={2}>
            <Text bold>{`📌 This project: ${folderName()}`}</Text>
            <Box gap={2}>
              <Button key="toggle-track" plain onPress={() => toggle($, 'track')}>
                <Text dimColor size="footnote">{`📋 track: ${isTrack ? 'on' : 'off'}`}</Text>
              </Button>
              <Button key="toggle-strict" plain onPress={() => toggle($, 'strict')}>
                <Text dimColor size="footnote">
                  {`📏 strict: ${isStrict ? (hasFile ? 'on' : 'on (no rules.md)') : 'off'}`}
                </Text>
              </Button>
            </Box>
          </Box>
          <Text>{`🎯 ${goalText || 'No goal yet: add a Goal: line to TODO.md'}`}</Text>
          <Text>{`📊 ${bar(done.length, list.length)}  ${done.length}/${list.length} done`}</Text>
          <Text dimColor size="footnote">
            {`⏱ ${duration(spent)} spent${dueText ? `   📅 due ${relativeDue(dueText, now)}` : ''}`}
          </Text>
          {next && <Text>{`👉 Next: ${titleOf(next)}`}</Text>}
          <Text dimColor>──────────────────────────────</Text>
        </Box>

        {/* Add */}
        <Box alignItems="center">
          <Box flexGrow={1}>
            <Input
              key="new"
              autoFocus
              placeholder="Add a task, or type todo: … in the chat"
              value=""
              submitLabel="add"
              onSubmit={add}
            />
          </Box>
        </Box>

        {/* Tabs on the left, reload on the right */}
        <Box justifyContent="space-between" alignItems="center">
          <Box gap={2}>
            {tabButton('open', '📝 Open', open.length)}
            {tabButton('done', '✅ Done', done.length)}
          </Box>
          <Button key="reload" plain label="🔄" onPress={async () => { await reloadIfChanged($); await sync($) }} />
        </Box>

        {statusText && (
          <Button key="dismiss-status" plain onPress={() => setStatus(null)}>
            <Text color="error" size="footnote">
              {statusText} ✕
            </Text>
          </Button>
        )}

        <Box flexDirection="column">
          {shown.length === 0 && (
            <Text dimColor size="footnote">
              {tabNow === 'open' ? 'Nothing open.' : 'Nothing done yet.'}
            </Text>
          )}
          {shown.map(row)}
          {tabNow === 'done' && done.length > 0 && (
            <Button
              key="clear-done"
              plain
              onPress={async () => {
                await reloadIfChanged($)
                await update($, items, l => l.filter(i => !i.isDone))
                await save($)
              }}
            >
              <Text dimColor size="footnote">
                Clear done
              </Text>
            </Button>
          )}
        </Box>

        {others.length > 0 && (
          <Box flexDirection="column" marginTop={1}>
            <Text bold>📂 Other projects to finish</Text>
            {others.map(p => (
              <Box key={`project-${p.path}`} flexDirection="column">
                <Text>{`${p.name} · ✅ ${p.done}/${p.total}`}</Text>
                <Text dimColor size="footnote">
                  {[p.goal && `🎯 ${p.goal}`, p.due && `📅 ${relativeDue(p.due, now)}`, `⏱ ${duration(p.spentMs)}`].filter(Boolean).join(' · ')}
                </Text>
              </Box>
            ))}
          </Box>
        )}
      </Box>
    )
  })
}
