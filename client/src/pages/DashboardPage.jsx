import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { FiPlus } from 'react-icons/fi';

import Navbar from '../components/layout/Navbar';
import Hero from '../components/layout/Hero';
import StatsGrid from '../components/dashboard/StatsGrid';
import Toolbar from '../components/dashboard/Toolbar';
import BreedsTable from '../components/dashboard/BreedsTable';
import BreedCard from '../components/dashboard/BreedCard';
import TableSkeleton from '../components/dashboard/TableSkeleton';
import BreedFormModal from '../components/dashboard/BreedFormModal';
import DeleteBreedDialog from '../components/dashboard/DeleteBreedDialog';
import BreedDrawer from '../components/dashboard/BreedDrawer';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import Pagination from '../components/ui/Pagination';

import { useBreeds } from '../hooks/useBreeds';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { PAGE_SIZE } from '../constants';
import { pluralize } from '../utils/format';

/** Apply the client-side filter + sort to the (already search-filtered) breeds. */
function applyFilterSort(breeds, filter, sort) {
  let result = [...breeds];

  if (filter === 'with') result = result.filter((b) => (b.subBreeds?.length ?? 0) > 0);
  if (filter === 'without') result = result.filter((b) => (b.subBreeds?.length ?? 0) === 0);

  const subs = (b) => b.subBreeds?.length ?? 0;
  const time = (b) => (b.updatedAt ? new Date(b.updatedAt).getTime() : 0);
  const comparators = {
    'name-asc': (a, b) => a.name.localeCompare(b.name),
    'name-desc': (a, b) => b.name.localeCompare(a.name),
    'subs-desc': (a, b) => subs(b) - subs(a) || a.name.localeCompare(b.name),
    'subs-asc': (a, b) => subs(a) - subs(b) || a.name.localeCompare(b.name),
    'updated-desc': (a, b) => time(b) - time(a) || a.name.localeCompare(b.name),
  };
  return result.sort(comparators[sort] ?? comparators['name-asc']);
}

export default function DashboardPage() {
  const {
    breeds,
    loading,
    error,
    search,
    setSearch,
    health,
    refresh,
    createBreed,
    editBreed,
    deleteBreed,
    updateBreedSubs,
  } = useBreeds();

  const isMobile = useMediaQuery('(max-width: 767px)');

  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('name-asc');
  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);

  // Modal / drawer state.
  const [addOpen, setAddOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [drawerTarget, setDrawerTarget] = useState(null);

  const processed = useMemo(() => applyFilterSort(breeds, filter, sort), [breeds, filter, sort]);

  const pageCount = Math.max(1, Math.ceil(processed.length / PAGE_SIZE));
  const paginated = useMemo(
    () => processed.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [processed, page]
  );

  // Keep the page in range as the result set changes.
  useEffect(() => {
    setPage(1);
  }, [search, filter, sort]);
  useEffect(() => {
    if (page > pageCount) setPage(pageCount);
  }, [page, pageCount]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const openEditFromDrawer = (breed) => {
    setDrawerTarget(null);
    setEditTarget(breed);
  };

  const showEmpty = !loading && !error && processed.length === 0;

  return (
    <div className="min-h-screen bg-canvas">
      <Navbar search={search} onSearch={setSearch} />

      <main className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:px-8">
        <Hero onAddBreed={() => setAddOpen(true)} />

        <div className="mt-8">
          <StatsGrid breeds={breeds} loading={loading} health={health} />
        </div>

        <div className="mt-8">
          <Toolbar
            search={search}
            onSearch={setSearch}
            filter={filter}
            onFilter={setFilter}
            sort={sort}
            onSort={setSort}
            onRefresh={handleRefresh}
            refreshing={refreshing}
          />
        </div>

        <div className="mt-5">
          {loading && breeds.length === 0 ? (
            <TableSkeleton mobile={isMobile} />
          ) : error ? (
            <ErrorState description={error} onRetry={refresh} />
          ) : showEmpty ? (
            <div className="rounded-2xl border border-hairline bg-surface shadow-card">
              <EmptyState
                title={search ? 'No matching breeds' : 'No breeds found'}
                description={
                  search
                    ? `Nothing matched “${search}”. Try a different search.`
                    : 'Start by creating your first breed.'
                }
                actionLabel="Add Breed"
                onAction={() => setAddOpen(true)}
              />
            </div>
          ) : (
            <>
              <p className="mb-3 text-sm text-ink-soft">
                Showing {paginated.length} of {pluralize(processed.length, 'breed')}
              </p>

              {isMobile ? (
                <div className="flex flex-col gap-3">
                  {paginated.map((breed, i) => (
                    <BreedCard
                      key={breed.name}
                      breed={breed}
                      index={i}
                      onView={() => setDrawerTarget(breed)}
                      onEdit={() => setEditTarget(breed)}
                      onDelete={() => setDeleteTarget(breed)}
                    />
                  ))}
                </div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  <BreedsTable
                    breeds={paginated}
                    onView={setDrawerTarget}
                    onEdit={setEditTarget}
                    onDelete={setDeleteTarget}
                  />
                </motion.div>
              )}

              <Pagination page={page} pageCount={pageCount} onChange={setPage} className="mt-6" />
            </>
          )}
        </div>
      </main>

      {/* Mobile floating Add button */}
      <button
        onClick={() => setAddOpen(true)}
        className="fixed bottom-6 right-6 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-brand text-white shadow-elevated transition hover:bg-brand-hover sm:hidden"
        aria-label="Add breed"
      >
        <FiPlus className="h-6 w-6" />
      </button>

      {/* Add breed */}
      <BreedFormModal
        open={addOpen}
        mode="create"
        onClose={() => setAddOpen(false)}
        onSubmit={(name, subs) => createBreed(name, subs)}
      />

      {/* Edit breed */}
      <BreedFormModal
        open={Boolean(editTarget)}
        mode="edit"
        breed={editTarget}
        onClose={() => setEditTarget(null)}
        onSubmit={(name, subs) => editBreed(editTarget.name, name, subs)}
      />

      {/* Delete confirmation */}
      <DeleteBreedDialog
        open={Boolean(deleteTarget)}
        breed={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={(breed) => deleteBreed(breed.name)}
      />

      {/* Details drawer */}
      <BreedDrawer
        open={Boolean(drawerTarget)}
        breed={drawerTarget}
        onClose={() => setDrawerTarget(null)}
        onSave={(name, subs) => updateBreedSubs(name, subs)}
        onEditBreed={openEditFromDrawer}
      />
    </div>
  );
}
