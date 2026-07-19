export function PageHeader({
  eyebrow,
  title,
  intro,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
}) {
  return (
    <div className="mb-8 max-w-2xl">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="font-display text-4xl font-bold text-ink">{title}</h1>
      {intro && <p className="mt-3 text-base text-steel">{intro}</p>}
    </div>
  );
}
