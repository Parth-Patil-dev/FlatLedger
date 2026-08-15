/**
 * User-friendly error message translator for database and network operations.
 * Protects users from raw technical error strings or stack traces.
 */
export function getFriendlyErrorMessage(error: unknown, fallbackMessage = 'An unexpected error occurred. Please try again.'): string {
  if (!error) return fallbackMessage;

  const rawMessage = error instanceof Error ? error.message : String(error);

  // Firestore permission or auth error
  if (rawMessage.includes('permission-denied') || rawMessage.includes('Missing or insufficient permissions')) {
    return 'Permission denied. You do not have access to perform this action.';
  }

  // Network / Offline errors
  if (rawMessage.includes('unavailable') || rawMessage.includes('network') || rawMessage.includes('offline')) {
    return 'Unable to reach the server. Your change is saved locally and will synchronize when back online.';
  }

  // Quota or deadline errors
  if (rawMessage.includes('resource-exhausted') || rawMessage.includes('deadline-exceeded')) {
    return 'Server is temporarily busy. Please wait a moment and try again.';
  }

  // Validation errors that were thrown intentionally with friendly messages
  if (
    rawMessage.includes('Description') ||
    rawMessage.includes('amount') ||
    rawMessage.includes('Amount') ||
    rawMessage.includes('Split') ||
    rawMessage.includes('split') ||
    rawMessage.includes('Payer') ||
    rawMessage.includes('settlement') ||
    rawMessage.includes('Settlement') ||
    rawMessage.includes('duplicate') ||
    rawMessage.includes('already been generated') ||
    rawMessage.includes('exceed')
  ) {
    return rawMessage;
  }

  return fallbackMessage;
}
