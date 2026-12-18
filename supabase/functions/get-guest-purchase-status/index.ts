import { createClient } from "npm:@supabase/supabase-js@2.120.1";
const ORIGINS=["http://localhost:5173"];
const BRANCH_PREVIEW_ORIGIN=/^https:\/\/(?:projeto-zero-beta-pessoal|sua-prancheta-digital)-git-commerc-[a-z0-9]+-simplicioj960-3121\.vercel\.app$/i;
function allowed(origin:string){const v=Deno.env.get("CHECKOUT_ALLOWED_ORIGINS");const list=v?v.split(",").map(x=>x.trim()).filter(Boolean):ORIGINS;return list.includes(origin)||BRANCH_PREVIEW_ORIGIN.test(origin);}
function h(origin:string){return {"Content-Type":"application/json","Access-Control-Allow-Origin":origin,"Access-Control-Allow-Headers":"content-type, apikey, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"};}
function reply(body:Record<string,unknown>,status:number,origin:string){return new Response(JSON.stringify(body),{status,headers:h(origin)});}
function secret(){const d=Deno.env.get("SUPABASE_SECRET_KEY")??Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");if(d)return d;const k=JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS")??"{}");return k.default??Object.values(k)[0]??"";}
function hex(b:ArrayBuffer){return Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,"0")).join("");}
async function hash(v:string){return hex(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(v)));}
Deno.serve(async(req:Request)=>{
 const origin=req.headers.get("origin")??"";
 if(req.method==="OPTIONS")return origin&&allowed(origin)?new Response("ok",{headers:h(origin)}):new Response(null,{status:403});
 if(req.method!=="POST")return reply({error:"method_not_allowed"},405,origin||"*");
 if(!origin||!allowed(origin))return reply({error:"origin_not_allowed"},403,"null");
 try{
  const url=Deno.env.get("SUPABASE_URL")??"",key=secret();
  if(!url||!key)return reply({error:"server_not_configured"},503,origin);
  const body=await req.json(),id=String(body.purchase_id??""),token=String(body.checkout_token??"");
  if(!/^[0-9a-f-]{36}$/i.test(id)||token.length<40||token.length>100)return reply({error:"invalid_checkout_reference"},400,origin);
  const admin=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data,error}=await admin.from("purchases").select("id,status,total_amount,currency,updated_at")
    .eq("id",id).eq("checkout_token_hash",await hash(token)).maybeSingle();
  if(error)throw error;if(!data)return reply({error:"checkout_not_found"},404,origin);
  return reply({purchase_id:data.id,status:data.status,amount:Number(data.total_amount),currency:data.currency,updated_at:data.updated_at,next_step:data.status==="paid"?"create_account_with_same_email":null},200,origin);
 }catch(error){console.error("get-guest-purchase-status failed:",error instanceof Error?error.message:"unknown_error");return reply({error:"internal_error"},500,origin);}
});
