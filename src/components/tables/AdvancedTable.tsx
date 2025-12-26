import { useState, useMemo, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Button from "@/components/ui/button/Button";
import Input from "@/components/form/input/InputField";
import {
  FilterIcon,
  PlusIcon,
  SearchIcon,
  UploadIcon,
  ChevronLeftIcon,
  DoubleChevronLeftIcon,
  XMarkIcon,
  AngleUpIcon,
  AngleDownIcon
} from "@/icons";
import Checkbox from "@/components/form/input/Checkbox";
import Select from "@/components/form/Select";
import DatePicker from "@/components/form/date-picker";
import { Dropdown } from "@/components/ui/dropdown/Dropdown";
import { Link } from "react-router";

export interface Column<T> {
  key: keyof T | string;
  label: string;
  width?: number;
  noWrap?: boolean;
  sortable?: boolean;
  filterable?: boolean;
  filterType?: 'text' | 'select' | 'date';
  filterOptions?: { value: string; label: string }[];
  render?: (value: any, row: T) => React.ReactNode;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AdvancedTableProps<T> {
  columns: Column<T>[];
  data: T[];
  isLoading?: boolean;
  onCreate?: () => void;
  onImport?: () => void;
  actions?: (row: T) => React.ReactNode;

  // Server-side features
  serverSide?: boolean;
  pagination?: PaginationMeta;
  onPaginationChange?: (page: number, limit: number) => void;
  onSortChange?: (sortBy: string | null, sortOrder: 'asc' | 'desc' | null) => void;
  onFilterChange?: (filters: Record<string, any>) => void;
  onGlobalSearchChange?: (value: string) => void;
}

const Skeleton = ({ className = "" }: { className?: string }) => (
  <div className={`animate-pulse bg-gray-200 dark:bg-gray-700 rounded ${className}`} />
);

const Pagination = ({
  currentPage,
  totalPages,
  onPageChange,
  disabled,
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}) => {
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];

    if (totalPages <= 7) {
      // Show all pages if total is small
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Always show first page
      pages.push(1);

      if (currentPage > 3) {
        pages.push('...');
      }

      // Show pages around current page
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      if (currentPage < totalPages - 2) {
        pages.push('...');
      }

      // Always show last page
      pages.push(totalPages);
    }

    return pages;
  };

  const pageNumbers = getPageNumbers();

  return (
    <div className="flex items-center gap-1">
      <Button
        variant="outlined"
        size="xs"
        onClick={() => onPageChange(1)}
        disabled={disabled || currentPage === 1}
        className="px-3"
      >
        <DoubleChevronLeftIcon className="size-4 -mx-1" />
      </Button>

      <Button
        variant="outlined"
        size="xs"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={disabled || currentPage === 1}
        className="px-3"
      >
        <ChevronLeftIcon className="size-4 -mx-1" />
      </Button>

      {pageNumbers.map((page, idx) => (
        page === '...' ? (
          <span key={`ellipsis-${idx}`} className="px-2 text-gray-500 dark:text-gray-400">
            ...
          </span>
        ) : (
          <Button
            key={page}
            variant={currentPage === page ? "contained" : "outlined"}
            size="xs"
            onClick={() => onPageChange(page as number)}
            disabled={disabled}
            className="min-w-[32px]"
          >
            {page}
          </Button>
        )
      ))}

      <Button
        variant="outlined"
        size="xs"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={disabled || currentPage === totalPages}
        className="px-3"
      >
        <ChevronLeftIcon className="size-4 -mx-1 rotate-180" />
      </Button>

      <Button
        variant="outlined"
        size="xs"
        onClick={() => onPageChange(totalPages)}
        disabled={disabled || currentPage === totalPages}
        className="px-3"
      >
        <DoubleChevronLeftIcon className="size-4 -mx-1 rotate-180" />
      </Button>
    </div>
  );
};

const useDebounce = (value: string, delay: number = 500) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
};

export default function AdvancedTable<T extends { id: string | number; href?: string }>(
  props: AdvancedTableProps<T>
) {
  const {
    columns,
    data,
    isLoading = false,
    onCreate,
    onImport,
    actions,
    serverSide = false,
    pagination,
    onPaginationChange,
    onSortChange,
    onFilterChange,
    onGlobalSearchChange,
  } = props;

  const [globalSearchInput, setGlobalSearchInput] = useState("");
  const [selected, setSelected] = useState<Record<string | number, boolean>>({});
  const [localSort, setLocalSort] = useState<{ key: string; direction: "asc" | "desc" } | null>(null);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState<Record<string, any>>({});

  // Debounce search value for actual filtering/API calls
  const debouncedGlobalSearch = useDebounce(globalSearchInput, 500);

  // Debounce filters (for both client and server side)
  const debouncedFilters = useDebounce(JSON.stringify(filters), 500);

  // Effect to trigger server-side global search changes (debounced)
  useEffect(() => {
    if (serverSide && onGlobalSearchChange) {
      onGlobalSearchChange(debouncedGlobalSearch);
    }
  }, [debouncedGlobalSearch, serverSide, onGlobalSearchChange]);

  useEffect(() => {
    if (serverSide && onFilterChange) {
      const parsedFilters = JSON.parse(debouncedFilters);
      onFilterChange(parsedFilters);
    }
  }, [debouncedFilters, serverSide, onFilterChange]);

  const toggleSelect = (id: string | number) => {
    setSelected((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const isAllSelected = data.length > 0 && data.every((d) => selected[d.id]);

  const toggleSelectAll = () => {
    if (isAllSelected) {
      const cleared: Record<string | number, boolean> = {};
      data.forEach((d) => (cleared[d.id] = false));
      setSelected(cleared);
    } else {
      const filled: Record<string | number, boolean> = {};
      data.forEach((d) => (filled[d.id] = true));
      setSelected(filled);
    }
  };

  // Client-side sorting
  const sortedData = useMemo(() => {
    if (serverSide || !localSort) return data;
    const { key, direction } = localSort;
    return [...data].sort((a: any, b: any) => {
      const v1 = a[key];
      const v2 = b[key];
      if (v1 < v2) return direction === "asc" ? -1 : 1;
      if (v1 > v2) return direction === "asc" ? 1 : -1;
      return 0;
    });
  }, [data, localSort, serverSide]);

  const filteredData = useMemo(() => {
    if (serverSide) return sortedData;

    let result = sortedData;

    if (debouncedGlobalSearch) {
      result = result.filter((row) =>
        Object.values(row).some((val) =>
          String(val).toLowerCase().includes(debouncedGlobalSearch.toLowerCase())
        )
      );
    }

    const parsedFilters = JSON.parse(debouncedFilters);
    if (Object.keys(parsedFilters).length > 0) {
      result = result.filter((row: any) => {
        return Object.entries(parsedFilters).every(([key, value]) => {
          if (!value) return true;
          const rowValue = row[key];
          return String(rowValue).toLowerCase().includes(String(value).toLowerCase());
        });
      });
    }

    return result;
  }, [sortedData, debouncedGlobalSearch, debouncedFilters, serverSide]);

  const handleSort = (col: Column<T>) => {
    if (!col.sortable) return;

    if (serverSide && onSortChange) {
      // Server-side sorting
      if (!localSort || localSort.key !== col.key) {
        setLocalSort({ key: col.key as string, direction: "asc" });
        onSortChange(col.key as string, "asc");
      } else if (localSort.direction === "asc") {
        setLocalSort({ key: col.key as string, direction: "desc" });
        onSortChange(col.key as string, "desc");
      } else {
        setLocalSort(null);
        onSortChange(null, null);
      }
    } else {
      // Client-side sorting
      setLocalSort((prev) => {
        if (!prev || prev.key !== col.key)
          return { key: col.key as string, direction: "asc" };
        if (prev.direction === "asc") return { key: col.key as string, direction: "desc" };
        return null;
      });
    }
  };

  const handleFilterChange = (key: string, value: any) => {
    const newFilters = { ...filters, [key]: value };
    if (!value) {
      delete newFilters[key];
    }
    setFilters(newFilters);
  };

  const handleClearFilters = () => {
    setFilters({});
    if (serverSide && onFilterChange) {
      onFilterChange({});
    }
  };

  const filterableColumns = columns.filter(col => col.filterable);
  const hasActiveFilters = Object.keys(filters).length > 0;

  // Generate skeleton rows
  const skeletonRows = Array.from({ length: 5 }, (_, i) => i);

  // Page size options
  const pageSizeOptions = [
    { value: "10", label: "10" },
    { value: "25", label: "25" },
    { value: "50", label: "50" },
    { value: "100", label: "100" },
  ];

  return (
    <div className="space-y-4 w-full">
      <div className="rounded-xl border border-gray-200 bg-white dark:border-white/[0.05] dark:bg-white/[0.03]">
        <div className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3 w-full md:w-64">
            {onCreate && (
              <Button
                size="sm"
                startIcon={<PlusIcon className="size-5 -ml-1" />}
                onClick={onCreate}
                disabled={isLoading}
              >
                Create
              </Button>
            )}
            {onImport && (
              <Button
                variant="outlined"
                size="sm"
                startIcon={<UploadIcon className="size-4" />}
                onClick={onImport}
                disabled={isLoading}
              >
                Import
              </Button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Input
                key="global-search-input"
                placeholder="Search"
                value={globalSearchInput}
                onChange={(e) => setGlobalSearchInput(e.target.value)}
              />
              <span className="absolute z-30 -translate-y-1/2 cursor-pointer right-4 top-1/2">
                <SearchIcon className="text-gray-500 dark:text-gray-400 size-4" />
              </span>
            </div>

            {filterableColumns.length > 0 && (
              <div className="relative">
                <Button
                  variant="outlined"
                  size="sm"
                  startIcon={<FilterIcon className="size-4" />}
                  onClick={() => setIsFilterOpen(!isFilterOpen)}
                  disabled={isLoading}
                  className="dropdown-toggle"
                >
                  Filter {hasActiveFilters && `(${Object.keys(filters).length})`}
                </Button>

                <Dropdown
                  isOpen={isFilterOpen}
                  onClose={() => setIsFilterOpen(false)}
                  className="w-80 max-h-[360px] overflow-y-auto shadow-xl"
                >
                  <div className="p-4 space-y-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-gray-900 dark:text-white">Filters</h3>
                      {hasActiveFilters && (
                        <button
                          onClick={handleClearFilters}
                          className="text-sm text-brand-500 hover:text-brand-600 dark:text-brand-400 flex items-center gap-1"
                        >
                          <XMarkIcon className="size-3" />
                          Clear All
                        </button>
                      )}
                    </div>

                    {filterableColumns.map((col) => (
                      <div key={col.key as string} className="space-y-1">
                        <div>
                          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            {col.label}
                          </label>
                        </div>

                        {(!col.filterType || col.filterType === 'text') && (
                          <Input
                            type="text"
                            placeholder={`Filter by ${col.label.toLowerCase()}`}
                            value={filters[col.key as string] || ""}
                            onChange={(e) => handleFilterChange(col.key as string, e.target.value)}
                          />
                        )}

                        {col.filterType === 'select' && col.filterOptions && (
                          <Select
                            options={col.filterOptions}
                            placeholder={`Select ${col.label.toLowerCase()}`}
                            defaultValue={filters[col.key as string] || ""}
                            onChange={(value) => handleFilterChange(col.key as string, value)}
                          />
                        )}

                        {col.filterType === 'date' && (
                          <DatePicker
                            id={`filter-${col.key as string}`}
                            placeholder="Select date"
                            defaultDate={filters[col.key as string] || ""}
                            onChange={(_, currentDateString) => {
                              handleFilterChange(col.key as string, currentDateString);
                            }}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </Dropdown>
              </div>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table className="min-w-full">
            <TableHeader className="border-y border-gray-100 dark:border-white/[0.05]">
              <TableRow>
                <TableCell isHeader className="px-4 py-3 w-8">
                  <Checkbox
                    className="scale-90"
                    checked={isAllSelected}
                    onChange={toggleSelectAll}
                    disabled={isLoading}
                  />
                </TableCell>

                {columns.map((col) => (
                  <TableCell
                    key={col.key as string}
                    isHeader
                    className={`
                      font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400
                      ${col.noWrap ? "whitespace-nowrap" : ""}
                      ${col.sortable ? "cursor-pointer select-none hover:text-gray-700 dark:hover:text-gray-200" : ""}
                    `}
                  >
                    <div
                      className="px-4 py-3 flex items-center gap-2"
                      onClick={() => handleSort(col)}
                    >
                      {col.label}
                      {col.sortable && (
                        <div className="flex flex-col leading-none">
                          <AngleUpIcon
                            className={`
                              size-2
                              ${localSort?.key === col.key && localSort.direction === "asc"
                                ? "text-brand-600 dark:text-brand-500"
                                : ""
                              }
                            `}
                          />
                          <AngleDownIcon
                            className={`
                              size-2
                              ${localSort?.key === col.key && localSort.direction === "desc"
                                ? "text-brand-600 dark:text-brand-500"
                                : ""
                              }
                            `}
                          />
                        </div>
                      )}
                    </div>
                  </TableCell>
                ))}

                <TableCell isHeader className="px-4 py-3 font-medium text-gray-500 text-start text-theme-xs dark:text-gray-400">
                  Actions
                </TableCell>
              </TableRow>
            </TableHeader>

            <TableBody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
              {isLoading ? (
                skeletonRows.map((i) => (
                  <TableRow key={i}>
                    <TableCell className="px-4 py-3 text-start">
                      <Skeleton className="w-4 h-4 rounded" />
                    </TableCell>

                    {columns.map((col) => (
                      <TableCell
                        key={col.key as string}
                        className="px-4 py-3 text-gray-500 text-start text-theme-sm dark:text-gray-400"
                      >
                        <Skeleton className="h-4 w-full max-w-[200px]" />
                      </TableCell>
                    ))}

                    <TableCell className="px-4 py-3">
                      <Skeleton className="h-4 w-16" />
                    </TableCell>
                  </TableRow>
                ))
              ) : filteredData.length === 0 ? (
                <TableRow>
                  <td
                    colSpan={columns.length + 2}
                    className="px-4 py-12 text-center text-gray-500 dark:text-gray-400"
                  >
                    No data found
                  </td>
                </TableRow>
              ) : (
                filteredData.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="px-4 py-3 text-start">
                      <Checkbox checked={!!selected[row.id]} onChange={() => toggleSelect(row.id)} />
                    </TableCell>

                    {columns.map((col) => (
                      <TableCell
                        key={col.key as string}
                        className={`
                          px-4 py-3 text-gray-500 text-start text-theme-sm dark:text-gray-400
                          ${col.noWrap ? "whitespace-nowrap" : ""}
                        `}
                      >
                        {col.render ? col.render((row as any)[col.key], row) : (row as any)[col.key]}
                      </TableCell>
                    ))}

                    <TableCell className="px-4 py-3">
                      {actions ? (
                        actions(row)
                      ) : (
                        <Link
                          to={row.href ?? '#'}
                          className="text-brand-500 hover:text-brand-600 dark:text-brand-400 text-sm"
                        >
                          Detail
                        </Link>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        {/* Pagination */}
        {serverSide && pagination && onPaginationChange && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 border-t-[1px] border-gray-100 dark:border-white/[0.05]">
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <p className="whitespace-nowrap">Rows per page:</p>
              <Select
                options={pageSizeOptions}
                defaultValue={String(pagination.limit)}
                onChange={(value) => onPaginationChange(1, Number(value))}
              />
            </div>

            <div className="flex items-center gap-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} results
              </p>

              <Pagination
                currentPage={pagination.page}
                totalPages={pagination.totalPages}
                onPageChange={(page) => onPaginationChange(page, pagination.limit)}
                disabled={isLoading}
              />
            </div>
          </div>
        )}
      </div>

    </div>
  );
}