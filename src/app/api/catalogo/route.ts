import { catalog } from "@/lib/academy";
export const dynamic = "force-static";
export function GET() {
  return Response.json(catalog(), {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=300",
    },
  });
}
