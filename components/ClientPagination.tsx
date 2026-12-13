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

// "use client";

// import {
//   Pagination,
//   PaginationContent,
//   PaginationEllipsis,
//   PaginationItem,
//   PaginationLink,
//   PaginationNext,
//   PaginationPrevious,
// } from "@/components/ui/pagination";
// import { searchOptions, searchParsers } from "@/lib/search-params";
// import { useQueryStates } from "nuqs";

// export default function ClientPagination({
//   totalPages,
// }: {
//   totalPages: number;
// }) {
//   const [filters, setFilters] = useQueryStates(searchParsers, searchOptions);

//   function scrollTo() {
//     window.scrollTo({ top: 0, behavior: "smooth" });
//   }

//   function decrementPage() {
//     if (filters.page - 1 <= 0) {
//       return;
//     } else {
//       setFilters({ page: filters.page - 1 });
//       scrollTo();
//     }
//   }

//   function incrementPage() {
//     if (filters.page + 1 > totalPages) {
//       return;
//     } else {
//       setFilters({ page: filters.page + 1 });
//       scrollTo();
//     }
//   }

//   function getWindow(current: number, total: number, size = 10) {
//     const first = Math.max(
//       1,
//       Math.min(current - Math.floor(size / 2), total - size + 1),
//     );
//     const last = Math.min(total, first + size - 1);
//     return { first, last };
//   }

//   const { first, last } = getWindow(filters.page, totalPages);
//   const visiblePages = Array.from(
//     { length: last - first + 1 },
//     (_, i) => first + i,
//   );

//   return (
//     <div className="dark text-white mt-6">
//       <Pagination>
//         <PaginationContent>
//           <PaginationItem>
//             <PaginationPrevious
//               onClick={decrementPage}
//               aria-disabled={filters.page <= 1}
//               className={
//                 filters.page <= 1 ? "pointer-events-none opacity-50" : undefined
//               }
//             />
//           </PaginationItem>
//           {first > 2 && (
//             <>
//               <PaginationItem>
//                 <PaginationLink
//                   onClick={() => {
//                     setFilters({ page: 1 });
//                     scrollTo();
//                   }}
//                   isActive={filters.page === 1}
//                 >
//                   1
//                 </PaginationLink>
//               </PaginationItem>
//               <PaginationItem>
//                 <PaginationEllipsis />
//               </PaginationItem>
//             </>
//           )}
//           {visiblePages.map((page) => {
//             return (
//               <PaginationItem key={page}>
//                 <PaginationLink
//                   isActive={filters.page === page}
//                   onClick={() => {
//                     setFilters({ page: page });
//                     scrollTo();
//                   }}
//                 >
//                   {page}
//                 </PaginationLink>
//               </PaginationItem>
//             );
//           })}
//           {last < totalPages - 1 && (
//             <>
//               <PaginationItem>
//                 <PaginationEllipsis />
//               </PaginationItem>
//               <PaginationItem>
//                 <PaginationLink
//                   isActive={filters.page === totalPages}
//                   onClick={() => {
//                     setFilters({ page: totalPages });
//                     scrollTo();
//                   }}
//                 >
//                   {totalPages}
//                 </PaginationLink>
//               </PaginationItem>
//             </>
//           )}
//           <PaginationItem>
//             <PaginationNext
//               onClick={incrementPage}
//               aria-disabled={filters.page >= totalPages}
//               className={
//                 filters.page >= totalPages
//                   ? "pointer-events-none opacity-50"
//                   : undefined
//               }
//             />
//           </PaginationItem>
//         </PaginationContent>
//       </Pagination>
//     </div>
//   );
// }
