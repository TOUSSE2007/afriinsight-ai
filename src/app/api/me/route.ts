import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { modelInfo } from "@/ai/predict";

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json({
    user: user ? { id: user.id, fullName: user.fullName, email: user.email, role: user.role } : null,
    modelInfo,
  });
}
