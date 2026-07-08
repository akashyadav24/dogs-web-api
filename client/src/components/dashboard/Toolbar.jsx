import { FiFilter, FiRefreshCw } from 'react-icons/fi';
import { PiSortAscending } from 'react-icons/pi';
import SearchInput from '../ui/SearchInput';
import IconButton from '../ui/IconButton';
import { SelectMenu } from '../ui/Dropdown';
import { FILTER_OPTIONS, SORT_OPTIONS } from '../../constants';
import { cn } from '../../utils/cn';

/** Search + Filter + Sort + Refresh controls above the table. */
export default function Toolbar({ search, onSearch, filter, onFilter, sort, onSort, onRefresh, refreshing }) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
      <div className="flex-1">
        <SearchInput value={search} onChange={onSearch} placeholder="Search breeds or sub-breeds…" />
      </div>
      <div className="flex items-center gap-2">
        <SelectMenu label="Filter" icon={FiFilter} value={filter} options={FILTER_OPTIONS} onChange={onFilter} />
        <SelectMenu label="Sort" icon={PiSortAscending} value={sort} options={SORT_OPTIONS} onChange={onSort} align="right" />
        <IconButton
          icon={(props) => <FiRefreshCw {...props} className={cn(props.className, refreshing && 'animate-spin')} />}
          label="Refresh"
          variant="surface"
          size="lg"
          onClick={onRefresh}
        />
      </div>
    </div>
  );
}
