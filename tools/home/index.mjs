import { parseArgs } from 'node:util'
import { repository } from './git.mjs'
import { keyFor, privateState } from './state.mjs'

const usage = [
  'node tools/home/index.mjs resolve [--app KEY]',
  'node tools/home/index.mjs start (--app KEY | --cross) [--note TEXT]',
  'node tools/home/index.mjs record (--app KEY | --cross) --run ID --note TEXT',
  'node tools/home/index.mjs read (--app KEY | --cross) --run ID',
  'Common options: --project PATH --home PATH --git-windows',
  'resolve and start accept --tool PATH. start and record maintain shared exclusions in .git/info/exclude.'
].join('\n')

function main() {
  const string = { type: 'string' }
  const flag = { type: 'boolean' }
  const { values, positionals, tokens } = parseArgs({
    options: {
      app: string, project: string, home: string, tool: string, note: string, run: string,
      cross: flag, 'git-windows': flag, help: flag
    },
    allowPositionals: true, tokens: true
  })
  if (values.help) return console.log(usage)
  const names = tokens.filter(token => token.kind === 'option').map(token => token.name)
  const [command] = positionals
  if (new Set(names).size !== names.length || positionals.length !== 1 ||
      !['resolve', 'start', 'record', 'read'].includes(command) ||
      Object.values(values).some(value => typeof value === 'string' && !value.trim()) ||
      (values.app && values.cross) || (command !== 'resolve' && !values.app && !values.cross) ||
      (['read', 'record'].includes(command) !== Boolean(values.run)) ||
      (command === 'record' && !values.note) || (values.note && ['read', 'resolve'].includes(command))) {
    throw Error(usage)
  }
  const app = values.app && keyFor(values.app)
  const { git, discover } = repository(values['git-windows'])
  const paths = discover(values.project ?? process.cwd(), values.home ?? process.env.KAMKIE_HOME)
  const result = privateState(paths, git)(command, app, values)
  console.log(JSON.stringify({ ...paths, ...result }, null, 2))
}

try {
  main()
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
