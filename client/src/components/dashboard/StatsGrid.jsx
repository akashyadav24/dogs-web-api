import { FiGitBranch, FiLayers, FiClock, FiDatabase } from 'react-icons/fi';
import StatCard from './StatCard';
import Badge from '../ui/Badge';
import Skeleton from '../ui/Skeleton';
import Card from '../ui/Card';
import { relativeTime } from '../../utils/format';

/** The four-up analytics row. Shows skeletons while the first load is in flight. */
export default function StatsGrid({ breeds, loading, health }) {
  if (loading && breeds.length === 0) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="p-5">
            <Skeleton className="h-11 w-11 rounded-xl" />
            <Skeleton className="mt-4 h-4 w-24" />
            <Skeleton className="mt-2 h-7 w-16" />
          </Card>
        ))}
      </div>
    );
  }

  const totalBreeds = breeds.length;
  const totalSubBreeds = breeds.reduce((sum, b) => sum + (b.subBreeds?.length ?? 0), 0);
  const lastUpdated = breeds.reduce((latest, b) => {
    const t = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
    return t > latest ? t : latest;
  }, 0);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard icon={FiGitBranch} label="Total Breeds" value={totalBreeds} tone="brand" index={0} />
      <StatCard icon={FiLayers} label="Total Sub-Breeds" value={totalSubBreeds} tone="accent" index={1} />
      <StatCard
        icon={FiClock}
        label="Last Updated"
        value={lastUpdated ? relativeTime(lastUpdated) : '—'}
        hint="Most recent change"
        tone="amber"
        index={2}
      />
      <StatCard icon={FiDatabase} label="Database Status" value={health === 'healthy' ? 'Online' : 'Offline'} tone="success" index={3}>
        <Badge tone={health === 'healthy' ? 'success' : 'danger'} dot>
          {health === 'healthy' ? 'Healthy' : 'Down'}
        </Badge>
      </StatCard>
    </div>
  );
}
