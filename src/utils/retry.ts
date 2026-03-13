/**
 * Retries an asynchronous function a specified number of times.
 */
export async function retry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    if (retries === 0) throw e;
    console.warn(`Retrying... attempts left: ${retries}`);
    return retry(fn, retries - 1);
  }
}
