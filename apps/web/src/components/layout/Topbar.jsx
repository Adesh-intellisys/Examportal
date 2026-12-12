<<<<<<< HEAD
=======
import { useState } from "react";
import { Bell, ChevronDown, Menu, Search, UserCircle2 } from "lucide-react";

export default function Topbar({ onMenuClick }) {
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <header className="topbar">
      <button className="topbar__icon-btn topbar__menu" onClick={onMenuClick} aria-label="Open menu">
        <Menu size={24} />
      </button>

      <div className="topbar__brand">
        <div className="topbar__logo">E</div>
        <span>EXAM HUB</span>
      </div>      

      <div className="topbar__right">
        <button
          className="topbar__icon-btn topbar__search-toggle"
          onClick={() => setSearchOpen((o) => !o)}
          ar ia-label="Toggle search"
        >
          <Search size={22} />
        </button>
        <button className="topbar__icon-btn" aria-label="Notifications">
          <Bell size={22} />
        </button>
        <button className="topbar__user">
          <UserCircle2 size={28} />
          <span>Supriya</span>
          <ChevronDown size={18} />
        </button>
      </div>
    </header>
  );
}
>>>>>>> 6312349fd13f7e909f08aa056185505c383355a1
