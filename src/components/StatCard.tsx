interface StatCardProps {
  label: string;
  value: number | string;
}

export function StatCard({ label, value }: StatCardProps) {
  return (
    <article className="stat-card">
      <h3>{label}</h3>
      <p className="stat-value">{value}</p>
    </article>
  );
}
