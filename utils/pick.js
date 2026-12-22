// Copy only the allowed fields from a request body, so clients can't set
// fields such as userId or _id themselves.
export const pick = (body = {}, fields) =>
  Object.fromEntries(fields.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));
