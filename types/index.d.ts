export type Item = {
  id: string
  text: string
  isDone: boolean
  createdAt: number
  sentToSession?: boolean
}

export type Project = {
  path: string
  name: string
  goal: string
  due: string
  done: number
  total: number
  spentMs: number
}

declare module 'claude-code' {
  interface PluginState {
    'shizune': {
      items: Shaped<Item[]>
      status: string | null
      projects: Shaped<Project[]>
      tab: 'open' | 'done'
      goal: string
      due: string
      spentMs: number
      hasRules: boolean
      track: boolean
      strict: boolean
      showProjects: boolean
      briefed: string
      since: number
    }
  }
}
