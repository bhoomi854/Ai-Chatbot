
import {
  PanelLeft,
  Sun,
  Moon,
  Sparkles
} from "lucide-react";

function Header({
  onToggleSidebar,
  isSidebarOpen,
  activeChat,
  theme,
  onToggleTheme
}) {
  return (
    <header className="app-header">

      <div className="header-left">

        <button
          className="icon-button"
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
          aria-expanded={isSidebarOpen}
          aria-controls="app-sidebar"
          title="Toggle sidebar"
        >
          <PanelLeft size={22} />
        </button>

        <div className="header-title">
          <h1>
            {activeChat?.title || "PDF AI Assistant"}
          </h1>

          <span>AI-powered document assistant</span>
        </div>

      </div>

      <div className="header-right">

        <div className="model-label">
          <Sparkles size={16} />
          <span>Gemini AI</span>
        </div>

        <button
          className="icon-button theme-toggle"
          onClick={onToggleTheme}
          aria-label={
            theme === "dark"
              ? "Switch to light mode"
              : "Switch to dark mode"
          }
          title={
            theme === "dark"
              ? "Light mode"
              : "Dark mode"
          }
        >
          {theme === "dark"
            ? <Sun size={21} />
            : <Moon size={21} />
          }
        </button>

      </div>

    </header>
  );
}

export default Header;
