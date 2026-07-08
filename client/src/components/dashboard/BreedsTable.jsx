import Card from '../ui/Card';
import BreedRow from './BreedRow';

const COLUMNS = ['Breed', 'Sub Breeds', 'Last Updated', 'Status', ''];

/** Desktop table of breeds. */
export default function BreedsTable({ breeds, onView, onEdit, onDelete }) {
  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-hairline bg-slate-50/60">
              {COLUMNS.map((col, i) => (
                <th
                  key={col || i}
                  scope="col"
                  className={`px-5 py-3 text-xs font-semibold uppercase tracking-wide text-ink-muted ${
                    i === COLUMNS.length - 1 ? 'text-right' : 'text-left'
                  }`}
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {breeds.map((breed) => (
              <BreedRow
                key={breed.name}
                breed={breed}
                onView={() => onView(breed)}
                onEdit={() => onEdit(breed)}
                onDelete={() => onDelete(breed)}
              />
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
