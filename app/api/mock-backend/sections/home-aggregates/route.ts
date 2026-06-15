import { NextResponse } from "next/server";
import {
  getHomeAggregateFaqs,
  getHomeAggregateFeatures,
  getHomeAggregateTimeline
} from "@finpilot/framework/content/pageSections";

export async function GET() {
  return NextResponse.json({
    features: getHomeAggregateFeatures(),
    faqs: getHomeAggregateFaqs(),
    timeline: getHomeAggregateTimeline()
  });
}
