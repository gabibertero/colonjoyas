import { randomBytes } from "node:crypto";
import { chmodSync, mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";

// Fresh realm only. Passwords and the client secret never enter the checkout.
const dir = mkdtempSync(join(resolve(tmpdir()), "colon-cj064-"));
chmodSync(dir, 0o700);
mkdirSync(join(dir, "import"), { mode: 0o700 });
const secret = () => randomBytes(32).toString("base64url");
const accounts = { admin: secret(), vendedor: secret() };
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const otpSecret = () => Array.from(randomBytes(32), (byte) => alphabet[byte & 31]).join("");
const factors = { admin: otpSecret(), vendedor: otpSecret() };
const client = secret();
const callback = "http://127.0.0.1:3044/acceso-ensayo";
const user = (id, username, password, factor) => ({
  id, username, enabled: true,
  credentials: [
    { type: "password", value: password },
    {
      type: "otp", userLabel: "Ensayo local",
      secretData: JSON.stringify({ value: factor }),
      credentialData: JSON.stringify({
        subType: "totp", digits: 6, counter: 0, period: 30, algorithm: "HmacSHA1", secretEncoding: "BASE32",
      }),
    },
  ],
  requiredActions: ["CONFIGURE_RECOVERY_AUTHN_CODES"],
});
const flow = (alias, topLevel, authenticationExecutions) => ({
  alias, providerId: "basic-flow", topLevel, builtIn: false, authenticationExecutions,
});
const execution = (authenticator, requirement, priority) => ({ authenticator, requirement, priority });
const realm = {
  realm: "colon-ensayo",
  enabled: true,
  registrationAllowed: false,
  resetPasswordAllowed: false,
  loginWithEmailAllowed: false,
  bruteForceProtected: true,
  accessTokenLifespan: 300,
  ssoSessionIdleTimeout: 900,
  ssoSessionMaxLifespan: 900,
  browserFlow: "colon-browser",
  authenticationFlows: [
    flow("colon-2fa", false, [
      execution("auth-otp-form", "ALTERNATIVE", 10),
      execution("auth-recovery-authn-code-form", "ALTERNATIVE", 20),
    ]),
    flow("colon-browser", true, [
      execution("auth-username-password-form", "REQUIRED", 10),
      { flowAlias: "colon-2fa", authenticatorFlow: true, requirement: "REQUIRED", priority: 20 },
    ]),
  ],
  requiredActions: [
    { alias: "CONFIGURE_RECOVERY_AUTHN_CODES", providerId: "CONFIGURE_RECOVERY_AUTHN_CODES", enabled: true, defaultAction: false, priority: 20 },
  ],
  clients: [{
    clientId: "colon-tienda-ensayo", enabled: true, protocol: "openid-connect",
    publicClient: false, secret: client, standardFlowEnabled: true, directAccessGrantsEnabled: false,
    implicitFlowEnabled: false, serviceAccountsEnabled: false,
    redirectUris: [callback + "/retorno"], webOrigins: [],
    fullScopeAllowed: false,
    protocolMappers: [{
      name: "Audiencia exclusiva de la tienda de ensayo",
      protocol: "openid-connect", protocolMapper: "oidc-audience-mapper",
      config: { "included.client.audience": "colon-tienda-ensayo", "id.token.claim": "false",
        "access.token.claim": "true", "introspection.token.claim": "true" },
    }],
    attributes: { "pkce.code.challenge.method": "S256", "post.logout.redirect.uris": callback },
  }],
  users: [
    user("65e3495c-ab43-4d6b-b5cc-239b60b4d52b", "administracion", accounts.admin, factors.admin),
    user("8f3d82dc-d243-449d-80d6-671ade2fb201", "vendedor", accounts.vendedor, factors.vendedor),
  ],
};
writeFileSync(join(dir, "import", "colon-ensayo-realm.json"), JSON.stringify(realm), { mode: 0o600 });
writeFileSync(join(dir, "cuentas.json"), JSON.stringify(accounts), { mode: 0o600 });
writeFileSync(join(dir, "segundo-factor.json"), JSON.stringify(factors), { mode: 0o600 });
writeFileSync(join(dir, "app.env"), `CJ064_LOCAL=1\nCJ064_CLIENT_SECRET=${client}\n`, { mode: 0o600 });
process.stdout.write(dir + "\n");
