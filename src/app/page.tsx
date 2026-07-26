
import { getAllMoves } from './actions';
import DamageCalculator from '@/components/DamageCalculator';

export default async function Home() {
  const allMoves = await getAllMoves();

  return (
    <main className="app-shell min-h-screen text-slate-800">
      <div className="py-6 sm:py-10">
        <DamageCalculator allMoves={allMoves} />
      </div>
    </main>
  );
}
