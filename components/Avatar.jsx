// Round profile picture. Shows the uploaded image if there is one, otherwise a coloured circle
// with the first letter of the name.
import Image from "next/image";

export default function Avatar({ src, name = "?", size = 40 }) {
  const box = { width: size, height: size };
  if (src) {
    return <Image src={src} alt={`${name}'s avatar`} width={size} height={size} style={box} className="rounded-full object-cover" />;
  }
  return (
    <span aria-hidden="true" style={box} className="grid shrink-0 place-items-center rounded-full bg-purple font-bold text-white">
      {name.charAt(0).toUpperCase()}
    </span>
  );
}
