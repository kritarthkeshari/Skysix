/** Thin fetch wrapper for browser calls into our own /api routes. Cookie-based auth, so credentials always ride along. */
export class ApiRequestError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(path, {
    ...options,
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
  });

  const isJson = res.headers.get("content-type")?.includes("application/json");
  const body = isJson ? await res.json().catch(() => null) : null;

  if (!res.ok) {
    throw new ApiRequestError(res.status, (body && body.error) || `Request failed (${res.status})`);
  }

  return body as T;
}

/** Uploads a single image file to local disk storage, returns its public URL. */
export async function uploadImage(file: File): Promise<{ url: string }> {
  const form = new FormData();
  form.append("file", file);

  const res = await fetch("/api/upload", { method: "POST", credentials: "same-origin", body: form });
  const body = await res.json().catch(() => null);

  if (!res.ok) {
    throw new ApiRequestError(res.status, (body && body.error) || `Upload failed (${res.status})`);
  }

  return body as { url: string };
}
