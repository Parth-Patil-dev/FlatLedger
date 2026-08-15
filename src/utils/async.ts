/**
 * Utility to run an async operation with a maximum timeout.
 * Prevents unhandled promises from hanging the UI indefinitely.
 */
export async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number = 3500,
  fallbackValue?: T
): Promise<T> {
  let timer: any;
  const timeoutPromise = new Promise<T>((resolve, reject) => {
    timer = setTimeout(() => {
      if (fallbackValue !== undefined) {
        resolve(fallbackValue);
      } else {
        // Resolve instead of rejecting so optimistic UI doesn't crash on background sync
        resolve(undefined as unknown as T);
      }
    }, timeoutMs);
  });

  try {
    const result = await Promise.race([promise, timeoutPromise]);
    clearTimeout(timer);
    return result;
  } catch (err) {
    clearTimeout(timer);
    if (fallbackValue !== undefined) {
      return fallbackValue;
    }
    throw err;
  }
}
