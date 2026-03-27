import { NextResponse } from "next/server";
import { getProjectLogs } from "@/lib/project-store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params;
  const logs = getProjectLogs(params.id);
  return NextResponse.json({ logs });
}
