interface Props {
  count: number;
}

export function CardCountBadge({ count }: Props) {
  return (
    <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gray-200 text-gray-600 text-xs font-medium">
      {count}
    </span>
  );
}
