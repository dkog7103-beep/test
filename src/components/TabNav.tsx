import './TabNav.css'

type Tab<T extends string> = {
  id: T
  label: string
}

type TabNavProps<T extends string> = {
  tabs: readonly Tab<T>[]
  activeId: T
  onChange: (id: T) => void
}

function TabNav<T extends string>({ tabs, activeId, onChange }: TabNavProps<T>) {
  return (
    <nav className="tab-nav">
      <div className="tab-nav__inner" role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={tab.id === activeId}
            className={`tab-nav__button${tab.id === activeId ? ' tab-nav__button--active' : ''}`}
            onClick={() => onChange(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </nav>
  )
}

export default TabNav
