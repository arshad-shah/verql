import path from 'path'

// Since Electron 43, `dialog.showOpenDialog` / `showSaveDialog` start in the
// user's Downloads folder whenever no `defaultPath` is given, and the OS no
// longer restores the last-used directory on its own. To keep the old
// behaviour (a file dialog opens where the user last picked a file), every
// dialog in the main process passes its `defaultPath` through here and
// reports the path the user chose. The memory lasts for the app session.

let lastDir: string | undefined

/** `defaultPath` for a dialog: the last-used directory, joined with
 *  `fileName` for a save dialog. Returns just `fileName` (or undefined) until
 *  the user has picked a file this session. */
export function dialogDefaultPath(fileName?: string): string | undefined {
  if (!lastDir) return fileName
  return fileName ? path.join(lastDir, fileName) : lastDir
}

/** Record the path the user picked so the next dialog opens in its parent
 *  folder (for a picked folder, the folder it sits in). */
export function rememberDialogPath(picked: string | undefined): void {
  if (!picked) return
  lastDir = path.dirname(picked)
}

/** Forget the remembered directory (tests). */
export function resetDialogLocation(): void {
  lastDir = undefined
}
