import Image from "next/image";

type BrandLogoProps = {
  size?: "header" | "footer" | "admin" | "sidebar";
  tone?: "on-light" | "on-dark";
};

const sizes = {
  header: { mark: "h-[68px] w-[68px] sm:h-[78px] sm:w-[78px]", title: "text-[22px] sm:text-[26px]", subtitle: "text-[17px] sm:text-[21px]" },
  footer: { mark: "h-14 w-14", title: "text-xl", subtitle: "text-base" },
  admin: { mark: "h-20 w-20", title: "text-2xl", subtitle: "text-lg" },
  sidebar: { mark: "h-10 w-10", title: "text-sm", subtitle: "text-[11px]" },
};

export function BrandLogo({ size = "header", tone = "on-light" }: BrandLogoProps) {
  const style = sizes[size];
  const titleColor = tone === "on-dark" ? "text-white" : "text-[#101214]";

  return (
    <span className="inline-flex items-center gap-2.5 sm:gap-3">
      <Image
        src="/logo-mark.png"
        alt=""
        aria-hidden="true"
        width={1254}
        height={1254}
        priority={size === "header"}
        className={`${style.mark} shrink-0 object-contain`}
      />
      <span className="flex flex-col leading-[.98]">
        <span className={`font-display font-extrabold tracking-[-.025em] ${titleColor} ${style.title}`}>BHASKAR</span>
        <span className={`mt-1 font-display font-extrabold tracking-[.015em] text-brand-red ${style.subtitle}`}>ELECTRONICS</span>
      </span>
    </span>
  );
}
