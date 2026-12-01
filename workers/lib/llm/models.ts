import { assertSafeProviderUrl } from "./safe-url";
import type { ProviderKind } from "./types";

function normalizeDiscoveredModelId(modelId: string, baseUrl: string): string {
  // Google's Gemini OpenAI-compatible /models endpoint returns REST resource
  // names (models/gemini-...). Chat Completions expects just the model ID.
  const hostname = new URL(baseUrl).hostname.toLowerCase();
  if (hostname === "generativelanguage.googleapis.com") {
    return modelId.replace(/^models\//, "");
  }
  return modelId;
}

export async function fetchProviderModels(input: { baseUrl: string; kind: ProviderKind; apiKey: string }): Promise<string[]> {
  const base=assertSafeProviderUrl(input.baseUrl);
  const basePath=base.toString().endsWith("/")?base.toString():base.toString()+"/";
  const endpoint=new URL("models",basePath);
  const headers:Record<string,string> = input.kind==="anthropic"
    ? {"x-api-key":input.apiKey,"anthropic-version":"2023-06-01"}
    : {Authorization:`Bearer ${input.apiKey}`};
  const response=await fetch(endpoint,{headers,redirect:"manual"});
  if(!response.ok) throw new Error(`Provider model discovery failed (${response.status})`);
  const body=await response.json() as {data?:Array<{id?:unknown}>;models?:Array<{name?:unknown;id?:unknown}>};
  const ids=(body.data??body.models??[]).map((x)=>{
    if ("id" in x && typeof x.id === "string") return x.id;
    if ("name" in x && typeof x.name === "string") return x.name;
    return "";
  }).filter(Boolean).map((id)=>normalizeDiscoveredModelId(id,input.baseUrl));
  return [...new Set(ids)].slice(0,500);
}
