import { Link } from "react-router";

interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface BreadcrumbProps {
  pageTitle?: string;
  enableBigTitle?: boolean;
  items?: BreadcrumbItem[];
  overrideBreadcrumbs?: BreadcrumbItem[];
}

const PageBreadcrumb: React.FC<BreadcrumbProps> = ({
  pageTitle,
  enableBigTitle = true,
  items = [],
  overrideBreadcrumbs,
}) => {

  let breadcrumbs: BreadcrumbItem[];

  if (overrideBreadcrumbs && overrideBreadcrumbs.length > 0) {
    breadcrumbs = overrideBreadcrumbs;
  } else {
    breadcrumbs = [
      { label: "Home", to: "/" },
      ...items,
      ...(pageTitle ? [{ label: pageTitle }] : []),
    ];
  }

  return (
    <div className="flex flex-col-reverse gap-3 mb-[26px]">
      {enableBigTitle && pageTitle && (
        <h2 className="text-2xl font-semibold text-gray-800 dark:text-white/90">
          {pageTitle}
        </h2>
      )}

      <nav>
        <ol className="flex items-center gap-1.5">
          {breadcrumbs.map((item, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            const isLink = item.to && !isLast;

            return (
              <li key={idx} className="flex items-center gap-1.5">
                {isLink ? (
                  <Link
                    className="inline-flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400"
                    to={item.to!}
                  >
                    {item.label}

                    {!isLast && (
                      <svg
                        className="stroke-current"
                        width="17"
                        height="16"
                        viewBox="0 0 17 16"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M6.0765 12.667L10.2432 8.50033L6.0765 4.33366"
                          strokeWidth="1.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </Link>
                ) : (
                  <span className="text-sm text-gray-800 dark:text-white/90">
                    {item.label}
                  </span>
                )}

                {/* Arrow for non-last items when item is plain text */}
                {!isLast && !item.to && (
                  <svg
                    className="stroke-current text-gray-500 dark:text-gray-400"
                    width="17"
                    height="16"
                    viewBox="0 0 17 16"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M6.0765 12.667L10.2432 8.50033L6.0765 4.33366"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
};

export default PageBreadcrumb;
