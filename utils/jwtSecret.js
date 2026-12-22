// The JWT secret must come from the environment and be long enough to resist guessing.
// Failing fast at startup is safer than signing tokens with an empty or weak secret.
export const MIN_SECRET_LENGTH = 32;

export const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < MIN_SECRET_LENGTH) {
    throw new Error(`JWT_SECRET must be set and at least ${MIN_SECRET_LENGTH} characters long`);
  }
  return secret;
};
