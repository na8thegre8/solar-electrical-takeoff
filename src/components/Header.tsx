import { Sun } from 'lucide-react';

export default function Header() {
  return (
    <header className="bg-gradient-to-r from-primary-800 via-primary-700 to-primary-600 text-white shadow-lg">
      <div className="max-w-[1600px] mx-auto px-6 py-4 flex items-center gap-4">
        <div className="bg-solar-400 p-2.5 rounded-xl shadow-md">
          <Sun className="w-7 h-7 text-primary-900" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight">Solar Electrical Takeoff & Estimator</h1>
          <p className="text-primary-200 text-sm">Davis Electrical - Calculated Takeoff Tool</p>
        </div>
      </div>
    </header>
  );
}
