// Electron 43 made file dialogs open in Downloads whenever no `defaultPath`
// is passed, and the OS stopped restoring the last-used folder. The main
// process remembers the folder itself (src/main/ipc/dialog-location.ts) and
// every dialog passes its defaultPath through it.
import { describe, it, expect, vi, beforeEach } from 'vitest'
import path from 'path'

const showOpenDialogMock = vi.fn()
vi.mock('electron', () => ({
  dialog: { showOpenDialog: (...args: unknown[]) => showOpenDialogMock(...args) }
}))
vi.mock('fs', () => ({
  default: { readFileSync: vi.fn(() => 'content') },
  readFileSync: vi.fn(() => 'content')
}))

import {
  dialogDefaultPath,
  rememberDialogPath,
  resetDialogLocation
} from '../../src/main/ipc/dialog-location'
import { registerDialogHandlers } from '../../src/main/ipc/dialog'
import { IPC_CHANNELS } from '../../shared/ipc'
import type { Handle } from '../../src/main/ipc/context'

describe('dialog location memory', () => {
  beforeEach(() => {
    resetDialogLocation()
    showOpenDialogMock.mockReset()
  })

  it('passes no directory until the user has picked a file', () => {
    expect(dialogDefaultPath()).toBeUndefined()
    expect(dialogDefaultPath('export.csv')).toBe('export.csv')
  })

  it('reopens in the folder of the last picked file', () => {
    const picked = path.join('home', 'me', 'data', 'rows.csv')
    rememberDialogPath(picked)
    expect(dialogDefaultPath()).toBe(path.join('home', 'me', 'data'))
    expect(dialogDefaultPath('export.csv')).toBe(path.join('home', 'me', 'data', 'export.csv'))
  })

  it('ignores a cancelled pick', () => {
    rememberDialogPath(path.join('a', 'b.txt'))
    rememberDialogPath(undefined)
    expect(dialogDefaultPath()).toBe('a')
  })

  it('the open-file handler opens where the previous pick was', async () => {
    const handlers = new Map<string, (...args: unknown[]) => unknown>()
    const handle = ((channel: string, fn: (...args: unknown[]) => unknown) => {
      handlers.set(channel, fn)
    }) as unknown as Handle
    registerDialogHandlers(handle)
    const open = handlers.get(IPC_CHANNELS.DIALOG_OPEN_FILE_PATH)!

    const picked = path.join('projects', 'q.sql')
    showOpenDialogMock.mockResolvedValueOnce({ canceled: false, filePaths: [picked] })
    await open(undefined)
    expect(showOpenDialogMock.mock.calls[0][0].defaultPath).toBeUndefined()

    showOpenDialogMock.mockResolvedValueOnce({ canceled: true, filePaths: [] })
    await open(undefined)
    expect(showOpenDialogMock.mock.calls[1][0].defaultPath).toBe('projects')
  })
})
