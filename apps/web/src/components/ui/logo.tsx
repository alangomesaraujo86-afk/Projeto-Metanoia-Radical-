import Image from 'next/image';

export function Logo({ size = 40 }: { size?: number }) {
  return (
    <span className="inline-block shrink-0 overflow-hidden rounded-full" style={{ width: size, height: size }}>
      {/* O recorte original traz uma borda colorida; o zoom a esconde. */}
      <Image src="/logo.png" alt="" width={size} height={size} className="size-full scale-[1.14] object-cover" />
    </span>
  );
}
