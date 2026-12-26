import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { apply } from '../lib/index.js'

test('sc_scan_osv returns structured setupHint when offline without local advisories', async () => {
  const tmpDir = mkdtempSync(path.join(os.tmpdir(), 'dsh-sbom-hint-'))
  try {
    const lockPath = path.join(tmpDir, 'package-lock.json')
    writeFileSync(
      lockPath,
      JSON.stringify({
        name: 'demo',
        lockfileVersion: 3,
        packages: {
          '': { name: 'demo', version: '1.0.0' },
          'node_modules/chalk': { version: '5.3.0', license: 'MIT' },
        },
      }),
      'utf8',
    )

    const registered: Array<{ name: string; execute: (args: Record<string, unknown>) => Promise<any> }> = []
    apply(
      {
        tools: {
          register: (def) => {
            registered.push(def)
            return () => {}
          },
        },
      },
      { workspaceRoot: tmpDir, allowOnlineOsvQuery: false },
    )

    const scanTool = registered.find((t) => t.name === 'sc_scan_osv')
    assert.ok(scanTool, 'sc_scan_osv should be registered')

    const result = await scanTool.execute({ lockfilePath: lockPath })
    assert.equal(result.ok, true)
    assert.equal(result.setupHint?.code, 'E_SBOM_OFFLINE_NO_ADVISORIES')
    assert.match(result.setupHint?.nextAction ?? '', /allowOnlineOsvQuery/)
  } finally {
    rmSync(tmpDir, { recursive: true, force: true })
  }
})
