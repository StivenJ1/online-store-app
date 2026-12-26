export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };

export const okValue = <T>(value: T): Result<T, never> => ({ ok: true, value });
export const failValue = <E>(error: E): Result<never, E> => ({ ok: false, error });

export const andThen = <T, U, E, F>(
    result: Result<T, E>,
    next: (value: T) => Result<U, F>,
): Result<U, E | F> => (result.ok ? next(result.value) : result);

export const andThenAsync = async <T, U, E, F>(
    result: Result<T, E>,
    next: (value: T) => Promise<Result<U, F>>,
): Promise<Result<U, E | F>> => (result.ok ? next(result.value) : result);