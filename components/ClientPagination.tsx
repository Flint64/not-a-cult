"use client";

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { searchOptions, searchParsers } from "@/lib/search-params";
import { useQueryStates } from "nuqs";

const WINDOW_SIZE = 5;

function getWindow(current: number, total: number, size = WINDOW_SIZE) {
  const first = Math.max(
    1,
    Math.min(current - Math.floor(size / 2), total - size + 1),
  );
  const last = Math.min(total, first + size - 1);
  return { first, last };
}

export default function ClientPagination({
  totalPages,
}: {
  totalPages: number;
}) {
  const [filters, setFilters] = useQueryStates(searchParsers, searchOptions);
  const current = filters.page;

  // Every navigation (numbers, first/last, prev/next) goes through here
  function goToPage(page: number) {
    const next = Math.min(Math.max(1, page), totalPages);
    if (next === current) return;
    setFilters({ page: next });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (totalPages <= 1) return null;

  const { first, last } = getWindow(current, totalPages);
  const visiblePages = Array.from(
    { length: last - first + 1 },
    (_, i) => first + i,
  );

  const atStart = current <= 1;
  const atEnd = current >= totalPages;

  const pageItem = (page: number) => (
    <PaginationItem key={page}>
      <PaginationLink
        isActive={current === page}
        onClick={() => goToPage(page)}
      >
        {page}
      </PaginationLink>
    </PaginationItem>
  );

  const ellipsis = (
    <PaginationItem>
      <PaginationEllipsis />
    </PaginationItem>
  );

  return (
    <div className="dark text-white mt-6">
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              onClick={() => goToPage(current - 1)}
              aria-disabled={atStart}
              className={atStart ? "pointer-events-none opacity-50" : undefined}
            />
          </PaginationItem>

          {first > 1 && pageItem(1)}
          {/* Only show an ellipsis when it actually hides pages */}
          {first > 2 && ellipsis}

          {visiblePages.map(pageItem)}

          {last < totalPages - 1 && ellipsis}
          {last < totalPages && pageItem(totalPages)}

          <PaginationItem>
            <PaginationNext
              onClick={() => goToPage(current + 1)}
              aria-disabled={atEnd}
              className={atEnd ? "pointer-events-none opacity-50" : undefined}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}
