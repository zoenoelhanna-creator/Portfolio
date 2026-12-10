// One sheet: a single big word (or name). Its letters are obstacles in the flow.
export default function WordPanel({ text, heading }: { text: string; heading?: boolean }) {
  const Tag = heading ? "h1" : "p";
  return (
    <div className="flex flex-1 flex-col justify-end">
      <Tag className="font-display text-[clamp(60px,15.5vw,198px)] leading-[0.86] font-bold tracking-[-0.01em] uppercase">
        {text.split(" ").map((w, i) => (
          <span key={i} data-obstacle className="block w-fit">
            {w}
          </span>
        ))}
      </Tag>
    </div>
  );
}
