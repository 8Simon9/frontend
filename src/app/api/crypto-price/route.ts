// app/api/crypto-price/route.ts
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    // Get codes from query params (comma-separated, e.g. "BTCUSDT,ETHUSDT")
    const { searchParams } = new URL(request.url);
    const codesParam = searchParams.get("codes") || searchParams.get("code") || "BTCUSDT";
    const codes = codesParam.split(",").map((c) => c.trim()).filter(Boolean);

    // Get API token from environment variables
    const token = process.env.NEXT_PUBLIC_ALL_TICK_API_KEY;

    if (!token) {
      return NextResponse.json(
        { success: false, message: "API token not configured" },
        { status: 500 }
      );
    }

    // Create unique trace ID
    const traceId = `${Date.now()}-${Math.random()
      .toString(36)
      .substring(2, 10)}`;

    // Use batch endpoint to fetch all codes in a single request
    const response = await fetch(
      `https://quote.alltick.io/quote-b-api/batch-kline?token=${token}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          trace: traceId,
          data: {
            data_list: codes.map((code) => ({
              code,
              kline_type: 8,
              kline_timestamp_end: 0,
              query_kline_num: 1,
              adjust_type: 0,
            })),
          },
        }),
      }
    );

    // Get response data
    const data = await response.json();

    // Return response
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error fetching crypto price:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
