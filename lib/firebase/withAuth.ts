import { getCurrentUser } from "./serverApp";

type Awaitable<T> = T | Promise<T>;

export function withAuth<Args extends unknown[], Return>(
  handler: (
    user: NonNullable<
      Awaited<ReturnType<typeof getCurrentUser>>["currentUser"]
    >,
    ...args: Args
  ) => Awaitable<Return>,
): (...args: Args) => Promise<Return> {
  return async (...args: Args): Promise<Return> => {
    const { currentUser } = await getCurrentUser();

    if (!currentUser) {
      throw new Error("Unauthorized: No user found");
    }

    return handler(currentUser, ...args);
  };
}
