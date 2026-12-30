// Helpers so every API route answers in the same JSON shape: { ok, data, error }.
export function ok(data = null, status = 200) {
  return Response.json({ ok: true, data, error: null }, { status });
}

export function fail(error, status = 400) {
  return Response.json({ ok: false, data: null, error }, { status });
}

// Reads the request body as JSON. Returns null if the body is missing or invalid.
export async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

// Last-resort answer for unexpected errors. We log only the message, never passwords or tokens.
export function serverError(error) {
  console.error("API error:", error?.message);
  return fail("Something went wrong on our side. Please try again.", 500);
}
