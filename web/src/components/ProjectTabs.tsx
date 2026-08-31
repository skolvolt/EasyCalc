import { useProject } from '../state';

/**
 * Strip of the projects open in this window. Only appears once there is more
 * than one — a single project needs no chooser. Each tab is coloured by its
 * own discipline, so the strip shows at a glance which are AV and which are
 * Security, whatever the active project's theme is.
 */
export default function ProjectTabs() {
  const { tabs, path, switchTab, closeTab } = useProject();
  if (tabs.length < 2) return null;

  return (
    <div className="proj-tabs" role="tablist" aria-label="Open projects">
      {tabs.map((t) => (
        <div
          key={t.path}
          role="tab"
          tabIndex={0}
          aria-selected={t.path === path}
          title={t.path}
          className={`proj-tab disc-${t.discipline}${t.path === path ? ' on' : ''}`}
          onClick={() => switchTab(t.path)}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') switchTab(t.path); }}
        >
          <span className="proj-tab-name">{t.name}</span>
          <span
            className="proj-tab-x"
            role="button"
            aria-label={`Close ${t.name}`}
            title="Close this project"
            // Closing must not also select the tab underneath the click.
            onClick={(e) => { e.stopPropagation(); closeTab(t.path); }}
          >
            ×
          </span>
        </div>
      ))}
    </div>
  );
}
