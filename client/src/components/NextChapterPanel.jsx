import { useState } from "react";

import RecommendationSidebar from "./RecommendationSidebar";
import AiRecommendationPanel from "./AiRecommendationPanel";

import "../styles/next-chapter.css";

function NextChapterPanel({ books = [] }) {
  const [activeTab, setActiveTab] = useState("discover");

  return (
    <section
      className="next-chapter-panel"
      aria-label="Personalized Book Discovery"
    >
      <div
        className="next-chapter-tabs"
        role="group"
        aria-label="Recommendation mode"
      >
        <button
          type="button"
          className={activeTab === "discover" ? "active" : ""}
          onClick={() => setActiveTab("discover")}
          aria-pressed={activeTab === "discover"}
        >
          Discover
        </button>

        <button
          type="button"
          className={activeTab === "ask" ? "active" : ""}
          onClick={() => setActiveTab("ask")}
          aria-pressed={activeTab === "ask"}
        >
          Ask Afterword
        </button>
      </div>

      {activeTab === "discover" ? (
        <RecommendationSidebar books={books} />
      ) : (
        <AiRecommendationPanel books={books} />
      )}
    </section>
  );
}

export default NextChapterPanel;
