import Avatar from '../ui/Avatar';
import SearchInput from '../ui/SearchInput';

/** Sticky top navigation: logo + title, global search, avatar. */
export default function Navbar({ search, onSearch }) {
  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-surface/80 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-[1280px] items-center gap-4 px-4 sm:px-6 lg:px-8">
        {/* Logo + title */}
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand to-accent shadow-soft">
            <img src="/dog.svg" alt="" className="h-5 w-5 brightness-0 invert" />
          </span>
          <span className="text-lg font-bold tracking-tight text-ink">Dogs Dashboard</span>
        </div>

        {/* Global search (hidden on small screens, replaced by toolbar search) */}
        <div className="ml-4 hidden max-w-md flex-1 md:block">
          <SearchInput value={search} onChange={onSearch} placeholder="Search breeds or sub-breeds…" />
        </div>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <Avatar name="Akash Yadav" />
        </div>
      </div>
    </header>
  );
}
