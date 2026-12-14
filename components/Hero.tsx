import Image from "next/image";
import Link from "next/link";
import { bandItems } from "@/lib/data";

type Props = {
  title: string;
  lead: string;
  primary: { href: string; label: string };
  secondary: { href: string; label: string };
  image: { src: string; alt: string; caption: string };
};

export default function Hero({ title, lead, primary, secondary, image }: Props) {
  return (
    <>
      <div className="hero">
        <div className="wrap">
          <div>
            <h1>{title}</h1>
            <p className="lead">{lead}</p>
            <div className="cta">
              <a className="btn" href={primary.href}>{primary.label}</a>
              <Link className="btn ghost" href={secondary.href}>{secondary.label}</Link>
            </div>
          </div>
          <figure>
            <Image src={image.src} alt={image.alt} width={549} height={343} priority style={{ width: "100%", height: "auto" }} />
            <figcaption>{image.caption}</figcaption>
          </figure>
        </div>
      </div>
      <div className="band">
        <div className="wrap">
          <ul>{bandItems.map((b) => <li key={b}>{b}</li>)}</ul>
        </div>
      </div>
    </>
  );
}
