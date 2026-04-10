
import { getAllMoves } from './actions';
import DamageCalculator from '@/components/DamageCalculator';

export default async function Home() {
  const allMoves = await getAllMoves();

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      <div className="py-12">
        <DamageCalculator allMoves={allMoves} />
      </div>
    </main>
  );
}
