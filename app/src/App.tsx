import { useState, useCallback, useEffect } from 'react';
import type { Project } from './types';
import { setApiKey, getApiKey, clearApiKey, getProjects } from './api/client';
import { useClips } from './hooks/useClips';
import { useInfiniteScroll } from './hooks/useInfiniteScroll';
import { ClipGrid } from './components/ClipGrid';
import { ViewControls } from './components/ViewControls';
import { UploadButton } from './components/UploadButton';
import './styles/index.css';

type Theme = 'light' | 'dark';

function getInitialTheme(): Theme {
  const saved = localStorage.getItem('cinebody_theme');
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

export default function App() {
  const [apiKeyInput, setApiKeyInput] = useState(getApiKey() || '');
  const [isAuthenticated, setIsAuthenticated] = useState(!!getApiKey());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  // Projects list
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [projectsError, setProjectsError] = useState<string | null>(null);

  // Selected project
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    localStorage.getItem('cinebody_last_project') || ''
  );
  const [project, setProject] = useState<Project | null>(null);

  const [viewOrientation, setViewOrientation] = useState<'horizontal' | 'vertical'>('vertical');
  const [viewFillMode, setViewFillMode] = useState<'cover' | 'contain' | 'fill'>('cover');
  const [scrollSpeed, setScrollSpeed] = useState(30); // seconds for full animation cycle

  const { clips, loading, error, pagination, loadClips, loadMore, reset } = useClips();

  const sentinelRef = useInfiniteScroll({
    onLoadMore: loadMore,
    hasMore: pagination.hasMore,
    loading,
  });

  // Apply theme to document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('cinebody_theme', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme(t => t === 'dark' ? 'light' : 'dark');
  }, []);

  // Fetch projects when authenticated
  const fetchProjects = useCallback(async () => {
    setProjectsLoading(true);
    setProjectsError(null);
    try {
      const response = await getProjects();
      setProjects(response.projects);
    } catch (err) {
      setProjectsError(err instanceof Error ? err.message : 'Failed to load projects');
    } finally {
      setProjectsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchProjects();
    }
  }, [isAuthenticated, fetchProjects]);

  const handleLogin = useCallback(() => {
    if (apiKeyInput.trim()) {
      setApiKey(apiKeyInput.trim());
      setIsAuthenticated(true);
    }
  }, [apiKeyInput]);

  const handleLogout = useCallback(() => {
    clearApiKey();
    setIsAuthenticated(false);
    setProject(null);
    setProjects([]);
    reset();
  }, [reset]);

  const handleProjectChange = useCallback(async (projectId: string) => {
    setSelectedProjectId(projectId);

    if (!projectId) {
      setProject(null);
      reset();
      return;
    }

    localStorage.setItem('cinebody_last_project', projectId);

    // Find project from list
    const selectedProject = projects.find(p => p.id === projectId);
    if (selectedProject) {
      setProject(selectedProject);
      await loadClips(projectId);
    }
  }, [projects, loadClips, reset]);

  // Auto-load last project when projects are fetched
  useEffect(() => {
    if (projects.length > 0 && selectedProjectId && !project) {
      const lastProject = projects.find(p => p.id === selectedProjectId);
      if (lastProject) {
        handleProjectChange(selectedProjectId);
      }
    }
  }, [projects, selectedProjectId, project, handleProjectChange]);

  if (!isAuthenticated) {
    return (
      <div className="login-container">
        <div className="login-box">
          <h1>Cinebody Clips Viewer</h1>
          <p>Enter your API key to continue</p>
          <input
            type="password"
            value={apiKeyInput}
            onChange={e => setApiKeyInput(e.target.value)}
            placeholder="API Key"
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
          />
          <button onClick={handleLogin}>Connect</button>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      {/* Toggle button */}
      <button
        className="drawer-toggle"
        onClick={() => setDrawerOpen(!drawerOpen)}
        title={drawerOpen ? 'Hide controls' : 'Show controls'}
      >
        {drawerOpen ? '✕' : '☰'}
      </button>

      {/* Drawer with controls */}
      <div className={`drawer ${drawerOpen ? 'open' : ''}`}>
        <header className="app-header">
          <h1>Cinebody Clips Viewer</h1>
          <div className="header-controls">
            <select
              value={selectedProjectId}
              onChange={e => handleProjectChange(e.target.value)}
              disabled={projectsLoading || loading}
              className="project-select"
            >
              <option value="">
                {projectsLoading ? 'Loading projects...' : 'Select a project'}
              </option>
              {projects.map(p => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
            <button
              onClick={fetchProjects}
              disabled={projectsLoading}
              className="refresh-button"
              title="Refresh projects"
            >
              ↻
            </button>
            <button
              onClick={toggleTheme}
              className="theme-toggle"
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
            <button className="logout-button" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </header>

        {projectsError && (
          <div className="error-banner">
            <span>{projectsError}</span>
            <button onClick={fetchProjects}>Retry</button>
          </div>
        )}

        {error && (
          <div className="error-banner">
            <span>{error}</span>
            <button onClick={() => selectedProjectId && loadClips(selectedProjectId)}>Retry</button>
          </div>
        )}

        {project && (
          <div className="project-info">
            <h2>{project.title}</h2>
            <p>{project.description}</p>
            <span className="clip-count">
              {pagination.total} clips • Showing {clips.length}
            </span>
          </div>
        )}

        {project && (
          <div className="toolbar">
            <ViewControls
              orientation={viewOrientation}
              fillMode={viewFillMode}
              onOrientationChange={setViewOrientation}
              onFillModeChange={setViewFillMode}
            />
            <div className="speed-control">
              <span className="control-label">Speed:</span>
              <input
                type="range"
                min="10"
                max="120"
                value={scrollSpeed}
                onChange={e => setScrollSpeed(Number(e.target.value))}
                className="speed-slider"
              />
              <span className="speed-value">{scrollSpeed}s</span>
            </div>
          </div>
        )}

        {!project && !projectsLoading && projects.length > 0 && (
          <div className="select-project-message">
            <p>Select a project from the dropdown to view clips</p>
          </div>
        )}

        {!project && !projectsLoading && projects.length === 0 && !projectsError && (
          <div className="select-project-message">
            <p>No projects found for this API key</p>
          </div>
        )}
      </div>

      {/* Clips always visible */}
      <main className="main-content">
        <div className="clips-section">
          <h1 className="clips-heading">This month's clips</h1>
          <p className="clips-subheading">
            {project?.userCounts?.total ? (
              <>
                <strong>{project.userCounts.total.toLocaleString()}</strong> filmers have captured{' '}
              </>
            ) : (
              <>This month we have captured{' '}</>
            )}
            <strong>
              {clips.reduce((total, clip) => {
                const duration = clip.duration || clip.lengthSeconds || 0;
                return total + duration;
              }, 0).toLocaleString()}
            </strong>{' '}
            seconds of content! Click below to contribute yours
          </p>
          {project && (
            <div className="clips-buttons">
              <a
                href={`https://cinebody.app.link/sign-up?join_code=${project.joinCode}`}
                target="_blank"
                rel="noopener noreferrer"
                className="start-filming-button"
              >
                Start Filming
              </a>
              <UploadButton
                projectId={project.id}
                onUploadComplete={() => loadClips(project.id)}
              />
            </div>
          )}
          <ClipGrid
            clips={clips}
            sentinelRef={sentinelRef}
            loading={loading}
            hasMore={pagination.hasMore}
            orientation={viewOrientation}
            fillMode={viewFillMode}
            scrollSpeed={scrollSpeed}
          />
        </div>
      </main>
    </div>
  );
}
