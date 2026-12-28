export function verify_snowflake(id) {
  return typeof id === 'string' && /^\d{17,20}$/.test(id)
}
