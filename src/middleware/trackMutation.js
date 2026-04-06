import db from '../config/prisma.js'

/**
 * Records every data-modifying operation for compliance traceability.
 * Called inside provider (service) functions after successful mutations.
 */
const trackMutation = async ({ action, entity, entityId, delta, actorId }) => {
  try {
    await db.auditLog.create({
      data: {
        action,
        entity,
        entityId,
        changes: delta,
        performedById: actorId,
      },
    })
  } catch (err) {
    console.error('[MUTATION TRACKER]', err.message)
  }
}

export default trackMutation
