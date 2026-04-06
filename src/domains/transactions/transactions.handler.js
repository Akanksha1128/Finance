import * as txProvider from './transactions.provider.js'
import { newEntryRules, patchEntryRules, queryRules } from './transactions.rules.js'
import { ok } from '../../helpers/envelope.js'

export const handleCreate = async (req, res, next) => {
  try {
    const body = newEntryRules.parse(req.body)
    const entry = await txProvider.insertEntry(body, req.user.id)
    return ok(res, entry, 'Entry created', 201)
  } catch (err) {
    next(err)
  }
}

export const handleQuery = async (req, res, next) => {
  try {
    const params = queryRules.parse(req.query)
    const result = await txProvider.queryEntries(params, req.user.role, req.user.id)
    return ok(res, result, 'Entries retrieved')
  } catch (err) {
    next(err)
  }
}

export const handleFind = async (req, res, next) => {
  try {
    const entry = await txProvider.findEntry(req.params.id, req.user.role, req.user.id)
    return ok(res, entry, 'Entry retrieved')
  } catch (err) {
    next(err)
  }
}

export const handlePatch = async (req, res, next) => {
  try {
    const body = patchEntryRules.parse(req.body)
    const entry = await txProvider.patchEntry(req.params.id, body, req.user.role, req.user.id)
    return ok(res, entry, 'Entry updated')
  } catch (err) {
    next(err)
  }
}

export const handleArchive = async (req, res, next) => {
  try {
    await txProvider.archiveEntry(req.params.id, req.user.role, req.user.id)
    return ok(res, null, 'Entry archived')
  } catch (err) {
    next(err)
  }
}
