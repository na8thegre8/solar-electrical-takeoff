interface TabNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const TABS = [
  { id: 'summary', label: 'Summary' },
  { id: 'reference', label: 'Project Reference' },
  { id: 'proposal', label: 'Proposal' },
  { id: 'labor', label: 'Labor' },
  { id: 'clarifications', label: 'Clarifications' },
];

export default function TabNav({ activeTab, onTabChange }: TabNavProps) {
  return (
    <nav className="bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-[1600px] mx-auto px-6">
        <div className="flex gap-1">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`
                px-5 py-3 text-sm font-medium transition-colors relative
                ${activeTab === tab.id
                  ? 'text-primary-700 font-bold'
                  : 'text-gray-500 hover:text-gray-700'
                }
              `}
            >
              {tab.label}
              {activeTab === tab.id && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-600 rounded-t" />
              )}
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}
