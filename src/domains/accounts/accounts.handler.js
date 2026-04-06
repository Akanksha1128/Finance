import * as accountsProvider from './accounts.provider.js'
import { patchAccountRules } from './accounts.rules.js'
import { ok } from '../../helpers/envelope.js'

export const handleList = async (req, res, next) => {
  try {
    const result = await accountsProvider.listAccounts(req.query)
    return ok(res, result, 'Accounts retrieved')
  } catch (err) {
    next(err)
  }
}

export const handleFind = async (req, res, next) => {
  try {
    const account = await accountsProvider.findAccount(req.params.id)
    return ok(res, account, 'Account retrieved')
  } catch (err) {
    next(err)
  }
}

export const handlePatch = async (req, res, next) => {
  try {
    const data = patchAccountRules.parse(req.body)
    const account = await accountsProvider.patchAccount(req.params.id, data, req.user.id)
    return ok(res, account, 'Account updated')
  } catch (err) {
    next(err)
  }
}

export const handleFlipStatus = async (req, res, next) => {
  try {
    const account = await accountsProvider.flipStatus(req.params.id, req.user.id)
    return ok(res, account, `Account ${account.isActive ? 'activated' : 'suspended'}`)
  } catch (err) {
    next(err)
  }
}

export const handleRemove = async (req, res, next) => {
  try {
    await accountsProvider.removeAccount(req.params.id, req.user.id)
    return ok(res, null, 'Account removed')
  } catch (err) {
    next(err)
  }
}
