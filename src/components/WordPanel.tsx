// One sheet: a single big word (or name). Its letters are obstacles in the flow.
export default function WordPanel({ text, heading }: { text: string; heading?: boolean }) {
  const Tag = heading ? "h1" : "p";
  return (
    <div className="flex flex-1 flex-col justify-end">
      <Tag className="text-[clamp(60px,14vw,224px)] leading-[0.82] font-semibold tracking-[-0.06em]">
        {text.split(" ").map((w, i) => (
          <span key={i} data-obstacle className="block w-fit">
            {w}
          </span>
        ))}
      </Tag>
    </div>
  );
}
