import { NextResponse } from "next/server";
import { ZodError, ZodType } from "zod";

/** Thrown anywhere inside a handler wrapped by `withApiHandler` to short-circuit with a status code. */
export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function jsonOk<T>(data: T, status = 200): NextResponse {
  return NextResponse.json(data, { status });
}

/**
 * Wraps a route handler so every thrown ApiError/ZodError/Mongoose error becomes a
 * consistent `{ error: string }` JSON response instead of an unhandled 500 with a stack trace.
 */
export function withApiHandler<Args extends unknown[]>(handler: (...args: Args) => Promise<NextResponse>) {
  return async (...args: Args): Promise<NextResponse> => {
    try {
      return await handler(...args);
    } catch (err) {
      if (err instanceof ApiError) {
        return NextResponse.json({ error: err.message }, { status: err.status });
      }
      if (err instanceof ZodError) {
        const message = err.issues.map((i) => `${i.path.join(".") || "value"}: ${i.message}`).join("; ");
        return NextResponse.json({ error: message }, { status: 400 });
      }
      if (err && typeof err === "object" && "code" in err && (err as { code: unknown }).code === 11000) {
        return NextResponse.json({ error: "That value is already in use." }, { status: 409 });
      }
      // Log the real error server-side, but never leak internal/driver details to the client.
      console.error(err);
      return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
    }
  };
}

export async function parseBody<T>(request: Request, schema: ZodType<T>): Promise<T> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    throw new ApiError(400, "Request body must be valid JSON.");
  }
  return schema.parse(raw);
}

export function paginationFromSearchParams(searchParams: URLSearchParams) {
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const pageSize = Math.min(60, Math.max(1, Number(searchParams.get("pageSize")) || 12));
  return { page, pageSize, skip: (page - 1) * pageSize };
}
