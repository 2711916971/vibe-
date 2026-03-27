import { NextResponse } from "next/server";
import { getProject } from "@/lib/project-store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params;
  const project = getProject(params.id);

  if (!project || !project.files?.html) {
    return new NextResponse("Not found", { status: 404 });
  }

  return new NextResponse(project.files.html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}
