import { formatRating } from '../../lib/format';

// Průměrné hodnocení jako „★ 4,34“, čtečce obrazovky celou větou
export default function Stars({ value }: { value: number }) {
  return (
    <span className="stars" aria-label={`Hodnocení ${formatRating(value)} z 5`}>
      <span aria-hidden="true">★</span> {formatRating(value)}
    </span>
  );
}
