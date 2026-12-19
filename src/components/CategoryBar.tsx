import {MARKETPLACE_CATEGORY_LINKS, QuickCategoryLink} from '../data/categories';

interface CategoryBarProps {
  activeLinkId: string;
  onSelectLink: (link: QuickCategoryLink) => void;
}

export function CategoryBar({activeLinkId, onSelectLink}: CategoryBarProps) {
  return (
    <nav
      aria-label="Marketplace departments"
      className="bg-[#EFE6D5] border-b border-[#CCB99B]"
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar py-2.5">
          {MARKETPLACE_CATEGORY_LINKS.map((link) => {
            const isActive = activeLinkId === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => onSelectLink(link)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9C3B1C] ${
                  isActive
                    ? 'bg-[#22150F] text-[#FAF6EE]'
                    : 'text-[#3F291E] hover:text-[#9C3B1C] hover:bg-[#E2D4BC]/70'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
