import { StudioApp } from "@finpilot/studio";
import StudioSchemaRenderer from "../components/StudioSchemaRenderer";

export default function StudioHomePage() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_APP_URL ?? "http://localhost:3000";
  return <StudioApp PreviewRenderer={StudioSchemaRenderer} siteUrl={siteUrl} />;
}
