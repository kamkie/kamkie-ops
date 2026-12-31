// Three outstanding requests. Their completion order comes from the caller.
export const requests = [
  { id: 1, folder: 'A', rows: ['old A'] },
  { id: 2, folder: 'B', rows: ['B'] },
  { id: 3, folder: 'A', rows: ['new A'] }
]

export function* orders(ids) {
  if (!ids.length) yield []
  for (const id of ids) {
    for (const rest of orders(ids.filter(other => other !== id))) {
      yield [id, ...rest]
    }
  }
}

export function selection(strategy) {
  const policies = {
    arrival: () => true,
    folder: (active, reply) => active.folder === reply.folder,
    request: (active, reply) => active.id === reply.id
  }
  if (!Object.hasOwn(policies, strategy)) throw Error('Unknown strategy')
  let active
  let view
  return {
    select(request) {
      active = request
      view = { folder: request.folder, loading: true }
    },
    complete(reply, failed) {
      if (policies[strategy](active, reply)) {
        view = failed
          ? { folder: active.folder, error: 'Retry' }
          : { folder: active.folder, rows: reply.rows }
      }
    },
    read: () => view
  }
}

export function replay(strategy, order, errors = []) {
  const page = selection(strategy)
  for (const request of requests) page.select(request)
  for (const id of order) page.complete(requests.find(r => r.id === id), errors.includes(id))
  return page.read()
}
