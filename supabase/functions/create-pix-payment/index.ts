Deno.serve((request: Request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
      },
    });
  }
  return new Response(JSON.stringify({
    error: "legacy_endpoint_retired",
    message: "Este endpoint da antiga Payments API foi desativado. O checkout comercial usa somente a Orders API no fluxo de visitante.",
  }), {
    status: 410,
    headers: { "Content-Type": "application/json" },
  });
});
