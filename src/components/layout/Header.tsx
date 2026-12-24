import { Bell, Search } from "lucide-react";
import { useAuth } from "../../context/useAuth";

export default function Header() {
  const { user } = useAuth();

  return (
    <header className="flex h-16 items-center justify-between border-b border-gray-200 bg-white px-8">
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <span>Workspace</span>
        <span>/</span>
        <span className="font-medium text-gray-900">Overview</span>
      </div>

      <div className="flex items-center gap-5">
        <button className="text-gray-500 hover:text-gray-900">
          <Search size={19} />
        </button>

        <button className="text-gray-500 hover:text-gray-900">
          <Bell size={19} />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 font-medium text-white">
            {(user?.name || user?.email || "U").charAt(0).toUpperCase()}
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-medium text-black">
              {user?.name || "User"}
            </p>
            <p className="text-xs text-slate-400">{user?.email}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
