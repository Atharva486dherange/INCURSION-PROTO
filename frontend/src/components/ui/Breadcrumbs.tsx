import { Link } from "react-router-dom";

export interface BreadcrumbItem {
  label: string;
  to: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

export function Breadcrumbs({ items }: BreadcrumbsProps) {
  if (items.length === 0) return null;

  return (
    <nav aria-label="Breadcrumbs" className="ns-breadcrumb text-xs text-[#69737D] mb-3">
      <ol>
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={item.to + item.label}>
              {isLast ? (
                <Link
                  to={item.to}
                  aria-current="page"
                  className="font-semibold text-[#20283A] no-underline hover:underline"
                >
                  {item.label}
                </Link>
              ) : (
                <Link to={item.to} className="text-[#253746] underline hover:text-[#20283A]">
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
