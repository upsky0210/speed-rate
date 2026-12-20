import { useMemo, useRef, useState } from 'react';
import {
  Wand2,
  Sparkles,
  BookOpen,
  GraduationCap,
  PlayCircle,
  ChevronRight,
} from 'lucide-react';
import { DEMO_PROBLEMS } from './data/demoProblems';
import type { GeometryProblem } from './types/geometry';
import { AnimationPlayer } from './components/AnimationPlayer';

type FilterTab = 'all' | 'elementary' | 'junior_high';

export function App() {
  const [activeProblem, setActiveProblem] = useState<GeometryProblem>(
    () => DEMO_PROBLEMS[0]
  );
  const [autoPlayKey, setAutoPlayKey] = useState(0);
  const [filterTab, setFilterTab] = useState<FilterTab>('all');

  const playerTopRef = useRef<HTMLDivElement>(null);

  const elementaryCount = useMemo(
    () => DEMO_PROBLEMS.filter((p) => p.grade === 'elementary').length,
    []
  );
  const juniorHighCount = useMemo(
    () => DEMO_PROBLEMS.filter((p) => p.grade === 'junior_high').length,
    []
  );

  const filteredProblems = useMemo(() => {
    switch (filterTab) {
      case 'elementary':
        return DEMO_PROBLEMS.filter((p) => p.grade === 'elementary');
      case 'junior_high':
        return DEMO_PROBLEMS.filter((p) => p.grade === 'junior_high');
      default:
        return DEMO_PROBLEMS;
    }
  }, [filterTab]);

  const handleSelectProblem = (prob: GeometryProblem) => {
    setActiveProblem(prob);
    setAutoPlayKey((k) => k + 1);
    if (window.innerWidth < 1024) {
      playerTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleNextProblem = () => {
    const list = filteredProblems.length > 0 ? filteredProblems : DEMO_PROBLEMS;
    const currentIdx = list.findIndex((p) => p.id === activeProblem.id);
    const nextProb = list[(currentIdx + 1) % list.length];
    if (nextProb) handleSelectProblem(nextProb);
  };

  return (
    <div className="app-root">
      {/* Top Navigation */}
      <header className="app-header">
        <div className="header-inner">
          <div className="brand">
            <div className="brand-logo">
              <Wand2 size={22} />
            </div>
            <div>
              <h1 className="brand-title">速率魔法劇場</h1>
              <p className="brand-tagline">
                圖解速率秒懂教室・國小到國中一鏡到底動畫
              </p>
            </div>
          </div>

          <div className="header-actions">
            <span className="lesson-count-badge">
              <Sparkles size={14} />
              <span>共 {DEMO_PROBLEMS.length} 部動畫</span>
            </span>
            <button
              type="button"
              className="btn-next-episode"
              onClick={handleNextProblem}
            >
              <span>下一題</span>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Workspace */}
      <main className="main-layout">
        {/* Left Primary Animated Cinema */}
        <div className="primary-col" ref={playerTopRef}>
          <AnimationPlayer
            problem={activeProblem}
            autoPlayKey={autoPlayKey}
            onNextProblem={handleNextProblem}
          />
        </div>

        {/* Right Problem Playlist Sidebar */}
        <aside className="library-col">
          <div className="library-card">
            <div className="library-header">
              <div className="library-title-row">
                <Sparkles size={18} className="library-icon" />
                <h2>動畫節目單</h2>
              </div>
              <p className="library-desc">
                點選任一題目立即自動播放完整圖解動畫
              </p>
            </div>

            <div className="filter-tabs" role="tablist">
              <button
                type="button"
                className={`filter-tab ${filterTab === 'all' ? 'active' : ''}`}
                onClick={() => setFilterTab('all')}
              >
                全部 ({DEMO_PROBLEMS.length})
              </button>
              <button
                type="button"
                className={`filter-tab ${filterTab === 'elementary' ? 'active' : ''}`}
                onClick={() => setFilterTab('elementary')}
              >
                <BookOpen size={13} />
                國小 ({elementaryCount})
              </button>
              <button
                type="button"
                className={`filter-tab ${filterTab === 'junior_high' ? 'active' : ''}`}
                onClick={() => setFilterTab('junior_high')}
              >
                <GraduationCap size={13} />
                國中 ({juniorHighCount})
              </button>
            </div>

            <div className="problem-list">
              {filteredProblems.map((prob) => {
                const isSelected = prob.id === activeProblem.id;
                return (
                  <button
                    key={prob.id}
                    type="button"
                    className={`problem-item ${isSelected ? 'selected' : ''}`}
                    onClick={() => handleSelectProblem(prob)}
                  >
                    <div className="problem-item-top">
                      <span className={`mini-grade-tag ${prob.grade}`}>
                        {prob.gradeLabel}
                      </span>
                      <span className="mini-answer-tag">{prob.answer}</span>
                    </div>
                    <div className="problem-item-title-row">
                      <PlayCircle
                        size={17}
                        className={`play-indicator ${isSelected ? 'active' : ''}`}
                      />
                      <span className="problem-item-title">{prob.title}</span>
                    </div>
                    <div className="problem-item-footer">
                      <span className="strategy-pill">{prob.strategy}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}

export default App;
