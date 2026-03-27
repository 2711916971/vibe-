import { NextResponse } from "next/server";
import { getProject } from "@/lib/project-store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params;
  const project = getProject(params.id);

  if (!project) {
    return NextResponse.json({ message: "not found" }, { status: 404 });
  }

  return NextResponse.json(project);
}
