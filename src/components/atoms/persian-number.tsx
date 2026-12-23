const formatter = new Intl.NumberFormat("fa-IR");

// Isolate numbers so adjacent Latin text cannot reorder them.
export function PersianNumber({ value }: { value: number }) {
  return <bdi>{formatter.format(value)}</bdi>;
}
