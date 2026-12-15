// Řada malých čísel (KPI) pod nadpisem podstránky
export default function MiniStats({ items }: { items: { label: string; value: string }[] }) {
  return (
    <dl className="mini-stats">
      {items.map(item => (
        <div key={item.label}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
