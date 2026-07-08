import Card from '../ui/Card';
import Skeleton from '../ui/Skeleton';

/** Loading placeholder for the breeds table / card list. */
export default function TableSkeleton({ rows = 6, mobile = false }) {
  if (mobile) {
    return (
      <div className="flex flex-col gap-3">
        {Array.from({ length: rows }).map((_, i) => (
          <Card key={i} className="p-4">
            <div className="flex items-center gap-3">
              <Skeleton className="h-10 w-10 rounded-xl" />
              <div className="flex-1">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="mt-2 h-3 w-20" />
              </div>
            </div>
            <Skeleton className="mt-3 h-6 w-full rounded-full" />
          </Card>
        ))}
      </div>
    );
  }

  return (
    <Card className="overflow-hidden">
      <div className="border-b border-hairline bg-slate-50/60 px-5 py-3">
        <Skeleton className="h-3 w-40" />
      </div>
      <div className="divide-y divide-hairline">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-5 py-4">
            <Skeleton className="h-9 w-9 rounded-lg" />
            <Skeleton className="h-4 w-32" />
            <div className="ml-4 hidden flex-1 gap-2 sm:flex">
              <Skeleton className="h-6 w-16 rounded-full" />
              <Skeleton className="h-6 w-16 rounded-full" />
            </div>
            <Skeleton className="ml-auto h-4 w-20" />
            <Skeleton className="h-6 w-16 rounded-full" />
            <Skeleton className="h-8 w-8 rounded-lg" />
          </div>
        ))}
      </div>
    </Card>
  );
}
