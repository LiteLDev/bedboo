'use strict'
/**
 * Feature values in which Bedrock 1.26.70 (protocol 2259) differs from the base table (features.js, 1.26.51).
 */
module.exports = {
  actionPacketsHaveHand: true,
  // 1.26.70 renamed craft_reserved to craft_disc_press, the ids are the same as in 1.26.60
  stackRequestHasCraftReserved: true
}
