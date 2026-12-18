import { NextRequest, NextResponse } from "next/server";
import {
  isHmacSecretConfigured,
  isSameOriginRequest,
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SEC,
  SESSION_TTL_DAYS,
  signEmailToken,
  verifyEmailToken,
} from "@/lib/emailToken";

export const dynamic = "force-dynamic";
export const revalidate = 0;

/**
 * GET /api/auth/session
 * Restores a returning user's remembered email from the hardened HttpOnly session cookie
 * (even if browser localStorage was cleared), and slides the expiry forward by 365 days.
 */
export async function GET(req: NextRequest) {
  try {
    if (!isHmacSecretConfigured()) {
      return NextResponse.json(
        { authenticated: false, email: null },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    }

    const cookieToken = req.cookies.get(SESSION_COOKIE_NAME)?.value?.trim();
    if (!cookieToken) {
      return NextResponse.json(
        { authenticated: false, email: null },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    }

    const email = verifyEmailToken(cookieToken);
    if (!email) {
      const res = NextResponse.json(
        { authenticated: false, email: null },
        { headers: { "Cache-Control": "private, no-store" } }
      );
      res.cookies.set(SESSION_COOKIE_NAME, "", {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 0,
      });
      return res;
    }

    // Sliding renewal: refresh both token and cookie lifetime on active return visits
    const refreshedToken = signEmailToken(email, SESSION_TTL_DAYS);
    const res = NextResponse.json(
      { authenticated: true, email },
      { headers: { "Cache-Control": "private, no-store" } }
    );
    res.cookies.set(SESSION_COOKIE_NAME, refreshedToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: SESSION_MAX_AGE_SEC,
    });
    return res;
  } catch (err) {
    console.error("[auth/session GET] Error:", err);
    return NextResponse.json(
      { authenticated: false, email: null },
      { status: 500, headers: { "Cache-Control": "private, no-store" } }
    );
  }
}

/**
 * DELETE /api/auth/session
 * Clears the HttpOnly session cookie when the user explicitly disconnects their email.
 */
export async function DELETE(req: NextRequest) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (!isSameOriginRequest(origin, host)) {
    return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
  }

  const res = NextResponse.json({ success: true });
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}
