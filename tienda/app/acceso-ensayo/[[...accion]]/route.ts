import { NextRequest, NextResponse } from "next/server";
import * as oidc from "openid-client";
import { PhotoError, processTrialPhoto, type TrialPhoto } from "../../../src/fotos/ensayo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Intentionally tied to two distinct loopback hosts and to disposable identities.
const origin = "http://127.0.0.1:3044";
const issuer = "http://localhost:18064/realms/colon-ensayo";
const base = "/acceso-ensayo";
const clientId = "colon-tienda-ensayo";
const callback = origin + base + "/retorno";
const loginCookie = "cj064_login";
const sessionCookie = "cj064_session";
const subjects = new Map<string, Role>([
  ["65e3495c-ab43-4d6b-b5cc-239b60b4d52b", "administracion"],
  ["8f3d82dc-d243-449d-80d6-671ade2fb201", "vendedor"],
]);
type Role = "administracion" | "vendedor";
type Permission = "leer" | "editar" | "publicar";
const permissions: Record<Role, readonly Permission[]> = {
  administracion: ["leer", "editar", "publicar"],
  vendedor: ["leer"],
};
type Expiring = { expires: number };
type Transaction = Expiring & { verifier: string; state: string; nonce: string };
type Session = Expiring & { subject: string; accessToken: string; idToken: string };
const logins = new Map<string, Transaction>();
const sessions = new Map<string, Session>();
const piece = { nombre: "Anillo ficticio", publicado: false };
// One fictitious image only. Neither buffer enters the filesystem or catalog database.
let photo: TrialPhoto | undefined;
let processingPhoto = false;

const headers = {
  "Cache-Control": "no-store",
  "Referrer-Policy": "no-referrer",
  "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'self' http://localhost:18064",
  "X-Content-Type-Options": "nosniff",
};

function reply(status: number, message: string) {
  return NextResponse.json({ error: message }, { status, headers });
}
function photoResponse(bytes: Buffer, contentType: string, filename?: string) {
  return new NextResponse(new Uint8Array(bytes), { headers: {
    ...headers, "Content-Type": contentType,
    ...(filename === undefined ? {} : { "Content-Disposition": `attachment; filename="${filename}"` }),
  } });
}
function photosEnabled() {
  return process.env.CJ065_LOCAL === "1";
}
function redirect(target: string | URL) {
  return NextResponse.redirect(target, { status: 303, headers });
}
function cookie(response: NextResponse, name: string, value: string, maxAge: number) {
  // HTTP is allowed only in this explicit loopback-only fixture.
  response.cookies.set(name, value, { path: base, httpOnly: true, sameSite: "lax", maxAge });
  return response;
}
function save<T extends Expiring>(table: Map<string, T>, entry: T) {
  for (const [key, value] of table) if (Date.now() >= value.expires) table.delete(key);
  if (table.size >= 128) return;
  const key = oidc.randomState();
  table.set(key, entry);
  return key;
}
function lookup<T extends Expiring>(table: Map<string, T>, key: string) {
  const value = table.get(key);
  if (!value || Date.now() < value.expires) return value;
  table.delete(key);
}

let pendingConfig: Promise<oidc.Configuration> | undefined;
function config() {
  pendingConfig ??= oidc.discovery(
    new URL(issuer), clientId, process.env.CJ064_CLIENT_SECRET, oidc.ClientSecretBasic(),
    {
      timeout: 3,
      execute: [oidc.allowInsecureRequests, oidc.enableNonRepudiationChecks],
      [oidc.customFetch]: (input, options) => {
        if (!String(input).startsWith(issuer + "/")) throw new Error("Unexpected local identity endpoint");
        const { body, ...init } = options;
        if (body !== undefined && body !== null && typeof body !== "string" && !(body instanceof URLSearchParams)) {
          throw new Error("Unexpected local identity request body");
        }
        return fetch(input, { ...init, body, redirect: "error", cache: "no-store" });
      },
    },
  ).then((provider) => {
    const metadata = provider.serverMetadata();
    if (metadata.authorization_endpoint !== issuer + "/protocol/openid-connect/auth"
      || metadata.end_session_endpoint !== issuer + "/protocol/openid-connect/logout") {
      throw new Error("Unexpected local identity redirect");
    }
    return provider;
  }).catch((error: unknown) => {
    pendingConfig = undefined;
    throw error;
  });
  return pendingConfig;
}

function enabled(request: NextRequest) {
  return process.env.NODE_ENV === "development" && process.env.CJ064_LOCAL === "1" && (process.env.CJ064_CLIENT_SECRET?.length ?? 0) >= 32
    && request.headers.get("host") === new URL(origin).host;
}

async function authorize(request: NextRequest, permission: Permission) {
  const key = request.cookies.get(sessionCookie)?.value ?? "";
  const session = lookup(sessions, key);
  if (!session) return { status: 401 } as const;
  const info = await oidc.tokenIntrospection(await config(), session.accessToken);
  if (!info.active || info.sub !== session.subject || info.client_id !== clientId) {
    sessions.delete(key);
    return { status: 401 } as const;
  }
  if (lookup(sessions, key) !== session) return { status: 401 } as const;
  const role = subjects.get(session.subject);
  return role && permissions[role].includes(permission) ? { status: 200, role } as const : { status: 403 } as const;
}

function escape(value: string) {
  return value.replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[char]!));
}
function view(role?: Role) {
  const body = !role ? `<p>Ingresá con una cuenta ficticia y su segundo factor.</p><a href="${base}/iniciar">Iniciar sesión</a>`
    : `<p>Rol: ${role === "administracion" ? "Administración" : "Vendedor"}</p>
       <p>${escape(piece.nombre)} · ${piece.publicado ? "Publicada" : "Borrador"}</p>
       ${role === "administracion" ? `
         <form method="post" action="${base}/editar"><label for="nombre">Nombre ficticio</label>
         <input id="nombre" name="nombre" required maxlength="80" value="${escape(piece.nombre)}">
         <button>Guardar nombre</button></form>
         <form method="post" action="${base}/publicar"><button>Publicar en el ensayo</button></form>` : ""}
       <form method="post" action="${base}/salir"><button>Cerrar sesión</button></form>`;
  return new NextResponse(`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
    <title>Acceso de ensayo | Colón Joyas</title><style>
    body{margin:0;background:#faf8f3;color:#272019;font:1.05rem/1.6 system-ui}
    main{max-width:36rem;margin:5vh auto;padding:1.5rem}h1{font-family:Georgia,serif}
    form{margin-block:1rem}label,input{display:block}input{box-sizing:border-box;width:100%;margin-bottom:.6rem}
    button,input{font:inherit;padding:.45em .7em}a{color:#62401e}:focus-visible{outline:3px solid #70481d;outline-offset:3px}
    </style><main><p>Colón Joyas · entorno local</p><h1>Acceso de ensayo</h1>${body}</main></html>`,
    // no-referrer would serialize Origin as null on browser form submissions.
    { headers: { ...headers, "Referrer-Policy": "same-origin", "Content-Type": "text/html; charset=utf-8" } });
}

type Context = { params: Promise<{ accion?: string[] }> };
export async function GET(request: NextRequest, { params }: Context) {
  if (!enabled(request)) return reply(404, "No disponible");
  const action = (await params).accion?.join("/") ?? "";
  try {
    switch (action) {
      case "": {
        const access = await authorize(request, "leer");
        if (access.status === 403) return reply(403, "Permiso insuficiente");
        return view(access.status === 200 ? access.role : undefined);
      }
      case "iniciar": {
        const provider = await config();
        const verifier = oidc.randomPKCECodeVerifier();
        const state = oidc.randomState();
        const nonce = oidc.randomNonce();
        const key = save(logins, { verifier, state, nonce, expires: Date.now() + 300_000 });
        if (!key) return reply(503, "Reintentá más tarde");
        const url = oidc.buildAuthorizationUrl(provider, {
          redirect_uri: callback, scope: "openid", prompt: "login", state, nonce,
          code_challenge_method: "S256", code_challenge: await oidc.calculatePKCECodeChallenge(verifier),
        });
        return cookie(redirect(url), loginCookie, key, 300);
      }
      case "retorno": {
        const key = request.cookies.get(loginCookie)?.value ?? "";
        const transaction = lookup(logins, key);
        logins.delete(key);
        const deny = () => cookie(reply(401, "No se pudo iniciar sesión"), loginCookie, "", 0);
        if (!transaction) return deny();
        const provider = await config();
        const callbackUrl = new URL(callback);
        callbackUrl.search = request.nextUrl.search;
        const tokens = await oidc.authorizationCodeGrant(provider, callbackUrl, {
          pkceCodeVerifier: transaction.verifier, expectedState: transaction.state,
          expectedNonce: transaction.nonce, idTokenExpected: true,
        }).catch(() => undefined);
        const subject = tokens?.claims()?.sub;
        if (!tokens?.id_token || !subject || !subjects.has(subject)) return deny();
        const age = Math.min(300, tokens.expiresIn() ?? 0, process.env.CJ064_TEST_SHORT_SESSION === "1" ? 35 : 300);
        if (age <= 0) return deny();
        const sessionKey = save(sessions, {
          subject, accessToken: tokens.access_token, idToken: tokens.id_token, expires: Date.now() + age * 1000,
        });
        if (!sessionKey) return reply(503, "Reintentá más tarde");
        sessions.delete(request.cookies.get(sessionCookie)?.value ?? "");
        return cookie(cookie(redirect(origin + base), loginCookie, "", 0), sessionCookie, sessionKey, age);
      }
      case "pieza": {
        const access = await authorize(request, "leer");
        return access.status === 200 ? NextResponse.json(piece, { headers }) : reply(access.status, "Acceso denegado");
      }
      case "foto":
        if (!photosEnabled() || !piece.publicado || !photo) return reply(404, "No disponible");
        return photoResponse(photo.derivative, "image/webp");
      case "foto/original": {
        if (!photosEnabled()) return reply(404, "No disponible");
        const access = await authorize(request, "editar");
        if (access.status !== 200) return reply(access.status, "Acceso denegado");
        if (!photo) return reply(404, "No disponible");
        return photoResponse(photo.original, photo.originalType,
          photo.originalType === "image/jpeg" ? "original.jpg" : "original.png");
      }
      default: return reply(404, "No disponible");
    }
  } catch {
    return reply(503, "Acceso temporalmente no disponible");
  }
}

async function nameFrom(request: NextRequest) {
  if (!request.headers.get("content-type")?.startsWith("application/x-www-form-urlencoded")) return;
  const reader = request.body?.getReader();
  if (!reader) return;
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let body = "", size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 2048) { await reader.cancel(); return; }
    body += decoder.decode(value, { stream: true });
  }
  body += decoder.decode();
  const values = new URLSearchParams(body).getAll("nombre");
  const name = values[0]?.trim();
  return values.length === 1 && name && /^[\p{L}\p{N} .,'()–-]{1,80}$/u.test(name) ? name : undefined;
}

async function uploadTrialPhoto(request: NextRequest) {
  if (!photosEnabled()) return reply(404, "No disponible");
  const access = await authorize(request, "editar");
  if (access.status !== 200) return reply(access.status, "Acceso denegado");
  if (piece.publicado || photo) return reply(409, "Solo se admite una foto nueva en un borrador");
  if (processingPhoto) return reply(409, "Ya se está procesando una foto");
  processingPhoto = true;
  try {
    const candidate = await processTrialPhoto(request);
    // Authorization and publication state may have changed during decoding.
    const confirmed = await authorize(request, "editar");
    if (confirmed.status !== 200) return reply(confirmed.status, "Acceso denegado");
    if (request.signal.aborted) return reply(408, "Se interrumpió la carga");
    if (piece.publicado) return reply(409, "Solo se admite una foto nueva en un borrador");
    photo = candidate;
    return NextResponse.json({ foto: "recibida" }, { status: 201, headers });
  } catch (error) {
    if (error instanceof PhotoError) return reply(error.status, error.message);
    throw error;
  } finally {
    processingPhoto = false;
  }
}

export async function POST(request: NextRequest, { params }: Context) {
  if (!enabled(request)) return reply(404, "No disponible");
  if (request.headers.get("origin") !== origin) return reply(403, "Origen no autorizado");
  const action = (await params).accion?.join("/") ?? "";
  if (action === "salir") {
    const key = request.cookies.get(sessionCookie)?.value ?? "";
    const session = lookup(sessions, key);
    sessions.delete(key);
    logins.delete(request.cookies.get(loginCookie)?.value ?? "");
    const url = session && await config().then((provider) => oidc.buildEndSessionUrl(provider, {
      id_token_hint: session.idToken, post_logout_redirect_uri: origin + base,
    })).catch(() => undefined);
    return cookie(cookie(redirect(url || origin + base), loginCookie, "", 0), sessionCookie, "", 0);
  }
  if (action !== "editar" && action !== "publicar" && action !== "foto") return reply(404, "No disponible");
  try {
    if (action === "foto") return await uploadTrialPhoto(request);
    // Read and validate the form first so no asynchronous work follows authorization before the write.
    const name = action === "editar" ? await nameFrom(request).catch(() => undefined) : undefined;
    const access = await authorize(request, action);
    if (access.status !== 200) return reply(access.status, "Acceso denegado");
    if (action === "editar") {
      if (!name) return reply(400, "Ingresá un nombre ficticio válido");
      piece.nombre = name;
    } else {
      piece.publicado = true;
    }
    return redirect(origin + base);
  } catch {
    return reply(503, "Acceso temporalmente no disponible");
  }
}
