import { createClient } from "npm:@supabase/supabase-js@2.120.1";

const DEFAULT_ORIGINS = ["http://localhost:5173"];
const BRANCH_PREVIEW_ORIGIN = /^https:\/\/(?:projeto-zero-beta-pessoal|sua-prancheta-digital)-git-commerc-[a-z0-9]+-simplicioj960-3121\.vercel\.app$/i;
const headers = (origin: string) => ({
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Headers": "content-type, apikey, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
});
function response(body: Record<string, unknown>, status: number, origin: string) {
  return new Response(JSON.stringify(body), { status, headers: headers(origin) });
}
function allowedOrigins() {
  const raw = Deno.env.get("CHECKOUT_ALLOWED_ORIGINS");
  return raw ? raw.split(",").map((v) => v.trim()).filter(Boolean) : DEFAULT_ORIGINS;
}
function getSecretKey() {
  const direct = Deno.env.get("SUPABASE_SECRET_KEY") ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (direct) return direct;
  const keys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}");
  return keys.default ?? Object.values(keys)[0] ?? "";
}
function hex(bytes: ArrayBuffer) {
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}
async function digest(value: string) {
  return hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
}
async function emailHash(email: string, secret: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), {name:"HMAC",hash:"SHA-256"}, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(email)));
}
async function tokenPair() {
  const bytes = new Uint8Array(32); crypto.getRandomValues(bytes);
  let binary = ""; for (const b of bytes) binary += String.fromCharCode(b);
  const token = btoa(binary).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"");
  return {token, hash:await digest(token)};
}
async function fetchPayment(id: string, token: string) {
  const r = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(id)}`, {headers:{Authorization:`Bearer ${token}`}});
  if (!r.ok) return null;
  return await r.json();
}
function pixResult(payment: Record<string,any>, purchaseId: string, token: string) {
  const tx=payment.point_of_interaction?.transaction_data ?? {};
  if (!tx.qr_code) return null;
  return {purchase_id:purchaseId,checkout_token:token,payment_id:String(payment.id),status:payment.status,qr_code:tx.qr_code,qr_code_base64:tx.qr_code_base64??null,ticket_url:tx.ticket_url??null,expires_at:payment.date_of_expiration??null};
}

Deno.serve(async (req: Request) => {
  const origin=req.headers.get("origin")??"";
  const allowed=allowedOrigins();
  const originAllowed=Boolean(origin) && (allowed.includes(origin) || BRANCH_PREVIEW_ORIGIN.test(origin));
  if(req.method==="OPTIONS") return originAllowed
    ? new Response("ok",{headers:headers(origin)}) : new Response(null,{status:403});
  if(req.method!=="POST") return response({error:"method_not_allowed"},405,origin||"*");
  if(!originAllowed) return response({error:"origin_not_allowed"},403,"null");

  try {
    const mode=Deno.env.get("MERCADOPAGO_MODE")??"";
    const mpToken=Deno.env.get("MERCADOPAGO_ACCESS_TOKEN")??"";
    if(mode!=="test"||!mpToken.startsWith("APP_USR-")) return response({error:"checkout_not_configured",message:"O pagamento via Pix ainda está sendo preparado. Nenhuma cobrança foi criada."},503,origin);
    let body:Record<string,unknown>;
    try{body=await req.json();}catch{return response({error:"invalid_json"},400,origin);}
    const email=String(body.email??"").trim().toLowerCase();
    if(email.length<3||email.length>320||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return response({error:"invalid_email",message:"Informe um e-mail válido do responsável pela compra."},400,origin);

    const supabaseUrl=Deno.env.get("SUPABASE_URL")??"";
    const secretKey=getSecretKey();
    if(!supabaseUrl||!secretKey) return response({error:"server_not_configured"},503,origin);
    const admin=createClient(supabaseUrl,secretKey,{auth:{persistSession:false,autoRefreshToken:false}});

    const {data:paidRows,error:paidError}=await admin.from("purchases")
      .select("id,user_id,total_amount,currency")
      .eq("provider","mercado_pago").eq("buyer_email",email).eq("status","paid")
      .order("created_at",{ascending:false}).limit(1);
    if(paidError) throw paidError;
    if(paidRows?.[0]){
      const p=paidRows[0];
      if(p.user_id) return response({error:"already_purchased",message:"Este e-mail já possui uma compra vinculada. Entre na sua conta para acessar a Prancheta."},409,origin);
      const pair=await tokenPair();
      const {error}=await admin.from("purchases").update({checkout_token_hash:pair.hash,updated_at:new Date().toISOString()}).eq("id",p.id).is("user_id",null);
      if(error) throw error;
      return response({purchase_id:p.id,checkout_token:pair.token,status:"paid",amount:Number(p.total_amount),currency:p.currency,next_step:"create_account_with_same_email"},200,origin);
    }

    const {data:activeRows,error:activeError}=await admin.from("purchases")
      .select("id,status").eq("provider","mercado_pago").eq("buyer_email",email)
      .in("status",["created","pending"]).order("created_at",{ascending:false}).limit(1);
    if(activeError) throw activeError;
    const active=activeRows?.[0];
    if(active){
      const {data:attempts,error}=await admin.from("payment_attempts").select("id,provider_payment_id")
        .eq("purchase_id",active.id).eq("provider","mercado_pago").not("provider_payment_id","is",null)
        .order("created_at",{ascending:false}).limit(1);
      if(error) throw error;
      const attempt=attempts?.[0];
      if(!attempt?.provider_payment_id) return response({error:"pending_reconciliation",message:"Já existe uma tentativa em verificação. Não faça outro pagamento; aguarde ou entre em contato com o suporte."},409,origin);
      const oldPayment=await fetchPayment(attempt.provider_payment_id,mpToken);
      if(!oldPayment) return response({error:"payment_status_unavailable",message:"Não foi possível confirmar o estado da tentativa anterior. Não gere outro Pix agora."},409,origin);
      if(oldPayment.status==="pending"){
        const expiry=oldPayment.date_of_expiration?Date.parse(oldPayment.date_of_expiration):NaN;
        if(Number.isFinite(expiry)&&expiry<=Date.now()) return response({error:"pending_expiry_unconfirmed",message:"O prazo informado terminou, mas o provedor ainda marca o Pix como pendente. Aguarde para evitar pagamento duplicado."},409,origin);
        const pair=await tokenPair();
        const {error:updateError}=await admin.from("purchases").update({checkout_token_hash:pair.hash,updated_at:new Date().toISOString()}).eq("id",active.id);
        if(updateError) throw updateError;
        const result=pixResult(oldPayment,active.id,pair.token);
        return result?response(result,200,origin):response({error:"pix_details_unavailable",message:"O código Pix não está disponível; não gere outra cobrança."},409,origin);
      }
      if(["rejected","cancelled","expired"].includes(String(oldPayment.status))){
        const {error:aError}=await admin.from("payment_attempts").update({status:oldPayment.status==="rejected"?"failed":"cancelled",updated_at:new Date().toISOString()}).eq("id",attempt.id);
        if(aError) throw aError;
        const {error:pError}=await admin.from("purchases").update({status:"cancelled",checkout_token_hash:null,updated_at:new Date().toISOString()}).eq("id",active.id);
        if(pError) throw pError;
      }else return response({error:"payment_not_terminal",message:"A tentativa anterior ainda não foi encerrada pelo provedor. Aguarde a atualização."},409,origin);
    }

    const emailDigest=await emailHash(email,secretKey);
    const {data:allowedToTry,error:limitError}=await admin.rpc("consume_guest_checkout_attempt",{p_email_hash:emailDigest});
    if(limitError) throw limitError;
    if(allowedToTry!==true) return response({error:"rate_limited",message:"Muitas tentativas para este e-mail. Aguarde uma hora antes de solicitar outro Pix."},429,origin);

    const {data:product,error:productError}=await admin.from("products")
      .select("id,sku,slug,name,current_price,currency,billing_interval,status")
      .eq("sku","SUA-PRANCHETA-DIGITAL-001").maybeSingle();
    if(productError) throw productError;
    const draftSandbox=mode==="test"&&product?.status==="draft";
    if(!product||(product.status!=="published"&&!draftSandbox)||Number(product.current_price)!==23||product.currency!=="BRL"||product.billing_interval!=="one_time")
      return response({error:"product_unavailable",message:"A oferta ainda não está disponível."},503,origin);

    const idem=crypto.randomUUID(), pair=await tokenPair();
    const {data:purchase,error:purchaseError}=await admin.from("purchases").insert({
      user_id:null,buyer_email:email,provider:"mercado_pago",idempotency_key:idem,
      checkout_token_hash:pair.hash,status:"created",currency:"BRL",
      subtotal_amount:23,discount_amount:0,total_amount:23,
    }).select("id").single();
    if(purchaseError?.code==="23505") return response({error:"checkout_conflict",message:"Já existe uma compra em andamento para este e-mail. Atualize a página para recuperar o Pix."},409,origin);
    if(purchaseError) throw purchaseError;

    const {error:itemError}=await admin.from("purchase_items").insert({
      purchase_id:purchase.id,product_id:product.id,quantity:1,unit_amount:23,line_total:23,currency:"BRL",
      product_snapshot:{sku:product.sku,slug:product.slug,name:product.name,price:23,currency:"BRL",billing_interval:"one_time"},
    });
    if(itemError) throw itemError;
    const {data:attempt,error:attemptError}=await admin.from("payment_attempts").insert({
      purchase_id:purchase.id,user_id:null,provider:"mercado_pago",amount:23,currency:"BRL",status:"pending",
    }).select("id").single();
    if(attemptError) throw attemptError;

    const expires=new Date(Date.now()+30*60*1000).toISOString();
    const mpResponse=await fetch("https://api.mercadopago.com/v1/payments",{
      method:"POST",
      headers:{Authorization:`Bearer ${mpToken}`,"Content-Type":"application/json","X-Idempotency-Key":idem},
      body:JSON.stringify({
        transaction_amount:23,description:"Sua Prancheta Digital",payment_method_id:"pix",
        payer:{email},external_reference:purchase.id,
        notification_url:`${supabaseUrl}/functions/v1/mercadopago-webhook`,
        date_of_expiration:expires,metadata:{purchase_id:purchase.id,product_sku:product.sku},
      }),
    });
    const payment=await mpResponse.json().catch(()=>({}));
    if(!mpResponse.ok||!payment.id){
      await admin.from("payment_attempts").update({status:"failed",failed_at:new Date().toISOString()}).eq("id",attempt.id);
      await admin.from("purchases").update({status:"cancelled",checkout_token_hash:null,updated_at:new Date().toISOString()}).eq("id",purchase.id);
      return response({error:"payment_provider_error",message:"Não foi possível gerar o Pix. Tente novamente mais tarde."},502,origin);
    }
    const {error:saveAttempt}=await admin.from("payment_attempts").update({provider_payment_id:String(payment.id)}).eq("id",attempt.id);
    if(saveAttempt) throw saveAttempt;
    const {error:savePurchase}=await admin.from("purchases").update({status:"pending",provider_order_id:String(payment.id),updated_at:new Date().toISOString()}).eq("id",purchase.id);
    if(savePurchase) throw savePurchase;
    const result=pixResult(payment,purchase.id,pair.token);
    if(!result) return response({error:"pix_details_unavailable",message:"O provedor criou o Pix, mas não retornou o QR Code. Não solicite outra cobrança; entre em contato com o suporte."},502,origin);
    return response(result,200,origin);
  }catch(error){
    console.error("create-guest-pix-payment failed:",error instanceof Error?error.message:"unknown_error");
    return response({error:"internal_error",message:"Não foi possível iniciar o pagamento."},500,origin||"*");
  }
});
