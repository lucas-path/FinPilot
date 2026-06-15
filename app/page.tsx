import IntentShell from "@/components/IntentShell";

type HomePageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const queryIntent = typeof params.intent === "string" ? params.intent : "home";

  return (
    <main>
      <IntentShell initialIntent={queryIntent} />
    </main>
  );
}
