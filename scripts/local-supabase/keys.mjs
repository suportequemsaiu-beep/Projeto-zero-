// Gera segredo JWT e chaves anon/service_role SÓ para o ambiente local.
import crypto from "node:crypto";

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
function sign(payload, secret) {
  const head = b64({ alg: "HS256", typ: "JWT" });
  const body = b64(payload);
  const sig = crypto.createHmac("sha256", secret).update(`${head}.${body}`).digest("base64url");
  return `${head}.${body}.${sig}`;
}
const secret = process.argv[2] || crypto.randomBytes(32).toString("hex");
const iat = Math.floor(Date.now() / 1000);
const exp = iat + 60 * 60 * 24 * 365 * 5;
console.log(`LOCAL_JWT_SECRET=${secret}`);
console.log(`LOCAL_ANON_KEY=${sign({ iss: "supabase-local", role: "anon", iat, exp }, secret)}`);
console.log(`LOCAL_SERVICE_ROLE_KEY=${sign({ iss: "supabase-local", role: "service_role", iat, exp }, secret)}`);
