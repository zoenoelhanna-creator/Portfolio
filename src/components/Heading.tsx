export default function Heading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-[clamp(44px,8vw,112px)] leading-[0.92] font-semibold tracking-[-0.04em]">
      {children}
    </h2>
  );
}
