import { NextResponse } from "next/server";
import { APP_CONFIG } from "@/config/app.config";
import { getOraclePlaceholderStatus } from "@/lib/db/oracle.placeholder";

export async function GET() {
  const oracleStatus = getOraclePlaceholderStatus();

  return NextResponse.json({
    status: "initialized",
    application: APP_CONFIG.projectName,
    phase: APP_CONFIG.currentPhase,
    databaseConnected: oracleStatus.connected,
  });
}
