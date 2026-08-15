import { Leaf } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Navbar() {
  return (
    <header className="border-b border-gray-200 bg-white">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold text-gray-950">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-white">
            <Leaf size={19} aria-hidden="true" />
          </span>
          AI Diet Planner
        </Link>
      </nav>
    </header>
  );
}
