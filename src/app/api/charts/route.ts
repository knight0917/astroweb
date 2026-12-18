import { NextRequest, NextResponse } from "next/server";
import { getChartsByEmail, saveChart, updateChart, deleteChart, normalizeEmail, findExistingChartByEmailAndData, StoredBirthChart } from "@/lib/db";
import {
  verifyEmailToken,
  isHmacSecretConfigured,
  isSameOriginRequest,
  SESSION_COOKIE_NAME,
} from "@/lib/emailToken";
import { checkRateLimit, extractClientIp } from "@/lib/rateLimiter";

export const dynamic = "force-dynamic";
export const revalidate = 0;

/**
 * Resolves and verifies the caller's identity from the request.
 * Accepts token strictly via x-chart-token header (avoids URL query token leakage).
 * When isReadOnly=true (e.g. GET passwordless chart restore), allows fallback to claimed email.
 * When isReadOnly=false (e.g. POST/DELETE modifications), strictly requires valid HMAC token.
 * Returns the verified normalized email, or null if unauthorized.
 */
function resolveVerifiedEmail(req: NextRequest, claimedEmail: string, isReadOnly = false): string | null {
  const normClaimed = normalizeEmail(claimedEmail);
  if (!normClaimed || normClaimed.length > 254) return null;

  const headerToken = req.headers.get("x-chart-token")?.trim();
  const cookieToken = !headerToken ? req.cookies.get(SESSION_COOKIE_NAME)?.value?.trim() : undefined;
  const token = headerToken || cookieToken;

  if (!token) {
    return isReadOnly ? normClaimed : null;
  }

  // Enforce same-origin check on cookie-authenticated write mutations (CSRF protection)
  if (!headerToken && cookieToken && !isReadOnly) {
    const origin = req.headers.get("origin");
    const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
    if (!isSameOriginRequest(origin, host)) {
      return null;
    }
  }

  const verifiedEmail = verifyEmailToken(token);
  if (!verifiedEmail) {
    return isReadOnly ? normClaimed : null;
  }

  // Ensure the token email matches the claimed email in the request
  if (verifiedEmail !== normClaimed) return null;
  return verifiedEmail;
}

export async function GET(req: NextRequest) {
  try {
    const clientIp = extractClientIp(req.headers);
    const rl = checkRateLimit(`charts-get:${clientIp}`, 30, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please try again shortly." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
      );
    }

    const { searchParams } = new URL(req.url);
    const email = searchParams.get("email");

    if (!email || !normalizeEmail(email)) {
      return NextResponse.json(
        { error: "Email query parameter is required." },
        { status: 400 }
      );
    }

    // Verify caller identity via HMAC-signed token (with graceful passwordless read-only fallback)
    const verifiedEmail = resolveVerifiedEmail(req, email, true);
    if (!verifiedEmail) {
      return NextResponse.json(
        { error: "Unauthorized. A valid identity token is required to access charts." },
        { status: 401 }
      );
    }

    const charts = await getChartsByEmail(verifiedEmail);
    return NextResponse.json(
      { success: true, charts, count: charts.length },
      {
        headers: {
          "Cache-Control": "private, no-store, no-cache, must-revalidate",
        },
      }
    );
  } catch (err: unknown) {
    console.error("Error in GET /api/charts:", err);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

function requireVerifiedWriteEmail(
  req: NextRequest,
  claimedEmail: string,
  actionLabel: "save" | "update" | "delete"
): { verifiedEmail: string } | { response: NextResponse } {
  if (!isHmacSecretConfigured()) {
    return {
      response: NextResponse.json(
        {
          error: "AUTH_SECRET_NOT_CONFIGURED",
          message:
            "Server chart authentication secret (EMAIL_HMAC_SECRET) is not configured in deployment environment variables.",
        },
        { status: 503 }
      ),
    };
  }

  const verifiedEmail = resolveVerifiedEmail(req, claimedEmail);
  if (!verifiedEmail) {
    return {
      response: NextResponse.json(
        { error: `Unauthorized. A valid identity token is required to ${actionLabel} charts.` },
        { status: 401 }
      ),
    };
  }

  return { verifiedEmail };
}

type ParsedChartPayload = Omit<StoredBirthChart, "createdAt" | "updatedAt">;

function parseAndValidateChartPayload(
  req: NextRequest,
  body: any,
  actionLabel: "save" | "update",
  requireId = false
): { ok: true; payload: ParsedChartPayload } | { ok: false; response: NextResponse } {
  const { userEmail, name, gender, dateIso, location, ayanamsha, houseSystem, isDefault, notes, id } = body || {};

  if (!userEmail || typeof userEmail !== "string" || !normalizeEmail(userEmail)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "A valid email address is required." },
        { status: 400 }
      ),
    };
  }

  // Verify server secret configuration + caller HMAC identity token
  const authCheck = requireVerifiedWriteEmail(req, userEmail, actionLabel);
  if ("response" in authCheck) {
    return { ok: false, response: authCheck.response };
  }
  const verifiedEmail = authCheck.verifiedEmail;

  const trimmedId = typeof id === "string" ? id.trim() : "";
  if (requireId && (!trimmedId || trimmedId.length > 64)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "A valid chart ID (1–64 characters) is required to update a chart." },
        { status: 400 }
      ),
    };
  }

  if (!name || typeof name !== "string" || !name.trim() || name.trim().length > 120) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "A valid chart name (1–120 characters) is required." },
        { status: 400 }
      ),
    };
  }

  if (!dateIso || typeof dateIso !== "string" || isNaN(new Date(dateIso).getTime())) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "A valid dateIso is required." },
        { status: 400 }
      ),
    };
  }

  if (
    !location ||
    typeof location.latitude !== "number" ||
    typeof location.longitude !== "number" ||
    !Number.isFinite(location.latitude) ||
    !Number.isFinite(location.longitude) ||
    Math.abs(location.latitude) > 90 ||
    Math.abs(location.longitude) > 180
  ) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "A valid location with finite latitude [-90, 90] and longitude [-180, 180] is required." },
        { status: 400 }
      ),
    };
  }

  const birthDate = new Date(dateIso);
  const rawTz = Number(location.timezoneOffsetHours);
  const tzOffset = Number.isFinite(rawTz) && Math.abs(rawTz) <= 14 ? rawTz : 0;
  const localMs = birthDate.getTime() + tzOffset * 3600 * 1000;
  const localDate = new Date(localMs);

  const year = localDate.getUTCFullYear();
  const month = String(localDate.getUTCMonth() + 1).padStart(2, "0");
  const day = String(localDate.getUTCDate()).padStart(2, "0");
  const hours = String(localDate.getUTCHours()).padStart(2, "0");
  const minutes = String(localDate.getUTCMinutes()).padStart(2, "0");
  const seconds = String(localDate.getUTCSeconds()).padStart(2, "0");

  const dob = `${year}-${month}-${day}`;
  const time = seconds !== "00" ? `${hours}:${minutes}:${seconds}` : `${hours}:${minutes}`;
  const safeNotes = typeof notes === "string" ? notes.trim().slice(0, 2000) : undefined;
  const safeElevation = Number.isFinite(Number(location.elevation)) ? Number(location.elevation) : 0;

  return {
    ok: true,
    payload: {
      id: trimmedId ? trimmedId.slice(0, 64) : "",
      userEmail: verifiedEmail,
      name: name.trim(),
      gender: gender === "female" ? "female" : "male",
      dateIso,
      dob,
      time,
      location: {
        cityName: String(location.cityName || "Unknown City").slice(0, 120),
        country: String(location.country || "India").slice(0, 120),
        latitude: location.latitude,
        longitude: location.longitude,
        elevation: safeElevation,
        timezoneOffsetHours: tzOffset,
      },
      ayanamsha: typeof ayanamsha === "string" ? ayanamsha.slice(0, 32) : "Lahiri",
      houseSystem: typeof houseSystem === "string" ? houseSystem.slice(0, 32) : "WholeSign",
      isDefault: Boolean(isDefault),
      notes: safeNotes,
    },
  };
}

export async function POST(req: NextRequest) {
  try {
    const clientIp = extractClientIp(req.headers);
    const rl = checkRateLimit(`charts-write:${clientIp}`, 20, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many chart save requests. Please wait a moment." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
      );
    }

    const body = await req.json();
    const parsed = parseAndValidateChartPayload(req, body, "save", false);
    if (!parsed.ok) return parsed.response;

    const payload = parsed.payload;

    // 1. Check if identical chart already exists on this email (Prevent duplicate data, instruct to sync)
    if (!body?.forceOverwrite) {
      const existing = await findExistingChartByEmailAndData(payload.userEmail, {
        id: payload.id || undefined,
        name: payload.name,
        dob: payload.dob,
        time: payload.time,
        dateIso: payload.dateIso,
        latitude: payload.location.latitude,
        longitude: payload.location.longitude,
      });

      if (existing) {
        return NextResponse.json(
          {
            success: false,
            alreadyExists: true,
            existingChart: existing,
            error: "This chart data is already available on this email. Please sync to restore it.",
            message: `Birth chart for '${existing.name}' is already available on ${payload.userEmail}. Please sync to restore it on this device.`,
          },
          { status: 409 }
        );
      }
    }

    const savedRecord = await saveChart(payload);

    return NextResponse.json({
      success: true,
      chart: savedRecord,
      message: `Birth chart for '${savedRecord.name}' successfully saved!`,
    });
  } catch (err: unknown) {
    const errMsg = err instanceof Error && err.message.includes("ownership") ? err.message : undefined;
    if (errMsg) {
      return NextResponse.json({ error: errMsg }, { status: 403 });
    }
    console.error("Error in POST /api/charts:", err);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const clientIp = extractClientIp(req.headers);
    const rl = checkRateLimit(`charts-write:${clientIp}`, 20, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many chart update requests. Please wait a moment." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
      );
    }

    const body = await req.json();
    const parsed = parseAndValidateChartPayload(req, body, "update", true);
    if (!parsed.ok) return parsed.response;

    const updatedRecord = await updateChart(parsed.payload);
    if (!updatedRecord) {
      return NextResponse.json(
        { error: "Saved chart not found or access denied." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      chart: updatedRecord,
      message: `Birth chart '${updatedRecord.name}' successfully updated!`,
    });
  } catch (err: unknown) {
    const errMsg = err instanceof Error && err.message.includes("ownership") ? err.message : undefined;
    if (errMsg) {
      return NextResponse.json({ error: errMsg }, { status: 403 });
    }
    console.error("Error in PATCH /api/charts:", err);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const clientIp = extractClientIp(req.headers);
    const rl = checkRateLimit(`charts-delete:${clientIp}`, 20, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many delete requests. Please wait a moment." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
      );
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const email = searchParams.get("email");

    if (!id || id.length > 64 || !email || !normalizeEmail(email)) {
      return NextResponse.json(
        { error: "Both 'id' and 'email' parameters are required to delete a chart." },
        { status: 400 }
      );
    }

    // Verify server secret configuration + caller HMAC identity token
    const authCheck = requireVerifiedWriteEmail(req, email, "delete");
    if ("response" in authCheck) {
      return authCheck.response;
    }
    const verifiedEmail = authCheck.verifiedEmail;

    const success = await deleteChart(id, verifiedEmail);
    if (!success) {
      return NextResponse.json(
        { error: "Chart not found or unauthorized." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, message: "Chart deleted successfully." });
  } catch (err: unknown) {
    console.error("Error in DELETE /api/charts:", err);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
