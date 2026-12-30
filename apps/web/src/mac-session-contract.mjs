export function isMacSessionCurrent(expectedToken, currentToken) {
  return typeof expectedToken === "string" && expectedToken.length > 0 && expectedToken === currentToken;
}
