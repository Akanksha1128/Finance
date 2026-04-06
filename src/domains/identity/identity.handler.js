import * as identityProvider from './identity.provider.js'
import { signupRules, signinRules } from './identity.rules.js'
import { ok } from '../../helpers/envelope.js'

export const handleSignup = async (req, res, next) => {
  try {
    const body = signupRules.parse(req.body)
    const result = await identityProvider.signup(body)
    return ok(res, result, 'Account created', 201)
  } catch (err) {
    next(err)
  }
}

export const handleSignin = async (req, res, next) => {
  try {
    const body = signinRules.parse(req.body)
    const result = await identityProvider.signin(body)
    return ok(res, result, 'Signed in')
  } catch (err) {
    next(err)
  }
}

export const handleWhoami = async (req, res, next) => {
  try {
    const account = await identityProvider.whoami(req.user.id)
    return ok(res, account, 'Profile retrieved')
  } catch (err) {
    next(err)
  }
}
