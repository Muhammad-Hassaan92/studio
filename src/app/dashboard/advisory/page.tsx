import { AdvisoryList } from "./advisory-list";

export default function AdvisoryPage() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-headline text-3xl font-bold tracking-tight">Advisory Feed</h1>
        <p className="text-muted-foreground">AI-powered recommendations and advice to improve your farm's productivity.</p>
      </div>

      <AdvisoryList />
    </div>
  );
}
