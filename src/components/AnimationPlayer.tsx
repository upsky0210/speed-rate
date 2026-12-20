import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  SkipBack,
  SkipForward,
  Image as ImageIcon,
  Sparkles,
} from 'lucide-react';
import type { GeometryProblem } from '../types/geometry';
import { evaluateTimeline, getTotalDuration } from '../engine/timeline';
import { GeometryStage } from './GeometryStage';

interface AnimationPlayerProps {
  problem: GeometryProblem;
  autoPlayKey?: number;
  onNextProblem?: () => void;
}

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5];

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
}

function toSpeech(text: string): string {
  return text
    .replace(/(\d+)\s*\/\s*(\d+)/g, (_, a, b) => `${b}分之${a}`)
    .replace(/(\d+)²/g, '$1的平方')
    .replace(/√/g, '根號')
    .replace(/×/g, '乘以')
    .replace(/÷/g, '除以')
    .replace(/[=＝]/g, '等於')
    .replace(/[−-](?=\s*\d)/g, '減')
    .replace(/[+＋]/g, '加')
    .replace(/cm²|平方cm/g, '平方公分')
    .replace(/m²/g, '平方公尺')
    .replace(/km\/h/gi, '公里每小時')
    .replace(/m\/s/gi, '公尺每秒')
    .replace(/m\/min/gi, '公尺每分鐘')
    .replace(/km/gi, '公里')
    .replace(/cm/g, '公分')
    .replace(/△/g, '三角形')
    .replace(/°/g, '度')
    .replace(/π/g, '圓周率')
    .replace(/%/g, '趴')
    .replace(/✨/g, '');
}

export const AnimationPlayer: React.FC<AnimationPlayerProps> = ({
  problem,
  autoPlayKey = 0,
  onNextProblem,
}) => {
  const totalDuration = useMemo(() => getTotalDuration(problem), [problem]);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [showSourceImage, setShowSourceImage] = useState(false);

  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number | null>(null);
  const lastSpokenStepRef = useRef<number>(-1);
  const isPlayingRef = useRef(isPlaying);
  const speedRef = useRef(speed);
  const voiceEnabledRef = useRef(voiceEnabled);
  const isSpeakingRef = useRef(false);
  const speechTokenRef = useRef(0);
  const speechTimeoutRef = useRef<number | null>(null);
  const utterRef = useRef<SpeechSynthesisUtterance | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const pickedVoiceRef = useRef<SpeechSynthesisVoice | null>(null);

  isPlayingRef.current = isPlaying;
  speedRef.current = speed;
  voiceEnabledRef.current = voiceEnabled;

  // Pick Taiwanese Mandarin voice cleanly (avoiding zh-HK/Cantonese) and listen for async voice loading
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const pick = () => {
      const vs = window.speechSynthesis.getVoices();
      const lc = (v: SpeechSynthesisVoice) => v.lang.toLowerCase().replace('_', '-');
      pickedVoiceRef.current =
        vs.find((v) => lc(v) === 'zh-tw') ??
        vs.find((v) => lc(v).startsWith('cmn')) ??
        vs.find((v) => lc(v) === 'zh-cn') ??
        null;
    };
    pick();
    window.speechSynthesis.addEventListener('voiceschanged', pick);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', pick);
  }, []);

  const stepBoundaries = useMemo(() => {
    const bounds: { start: number; end: number }[] = [];
    let cursor = 0;
    for (const step of problem.steps) {
      const dur = Math.max(0.5, step.duration);
      bounds.push({ start: cursor, end: cursor + dur });
      cursor += dur;
    }
    return bounds;
  }, [problem.steps]);

  const evaluation = useMemo(
    () => evaluateTimeline(problem, currentTime),
    [problem, currentTime]
  );

  const isEnded = currentTime >= totalDuration - 0.02 && !isPlaying;

  const cancelSpeech = useCallback(() => {
    speechTokenRef.current += 1;
    isSpeakingRef.current = false;
    utterRef.current = null;
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (speechTimeoutRef.current !== null) {
      window.clearTimeout(speechTimeoutRef.current);
      speechTimeoutRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  // Reset and auto-play whenever problem changes
  useEffect(() => {
    setCurrentTime(0);
    setIsPlaying(true);
    setShowSourceImage(false);
    lastFrameRef.current = null;
    lastSpokenStepRef.current = -1;
    cancelSpeech();
  }, [problem.id, autoPlayKey, cancelSpeech]);

  // Continuous 60fps animation loop (waits at step end while voiceover is still speaking)
  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastFrameRef.current = null;
      return;
    }

    const tick = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const dt = Math.min(0.1, (now - lastFrameRef.current) / 1000);
      lastFrameRef.current = now;

      setCurrentTime((prev) => {
        const next = prev + dt * speedRef.current;

        if (voiceEnabledRef.current && isSpeakingRef.current && stepBoundaries.length > 0) {
          let activeIdx = stepBoundaries.length - 1;
          for (let i = 0; i < stepBoundaries.length; i++) {
            if (prev < stepBoundaries[i].end - 0.005) {
              activeIdx = i;
              break;
            }
          }
          const holdPoint = stepBoundaries[activeIdx].end - 0.02;
          if (next >= holdPoint) {
            return Math.max(prev, holdPoint);
          }
        }

        if (next >= totalDuration) {
          setIsPlaying(false);
          return totalDuration;
        }
        return next;
      });

      if (isPlayingRef.current) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastFrameRef.current = null;
    };
  }, [isPlaying, totalDuration, stepBoundaries]);

  // Keep playbackRate in sync if speed changes while MP3 is playing
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
  }, [speed]);

  // Pre-recorded Gemini TTS MP3 voiceover with upgraded Web Speech fallback
  const speakWithBrowserFallback = useCallback(
    (text: string, token: number, finish: () => void) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        finish();
        return;
      }
      const spoken = toSpeech(text);
      const parts = spoken
        .split(/(?<=[。！？!?])/)
        .map((s) => s.trim())
        .filter(Boolean);
      const clauses = parts.length > 0 ? parts : [spoken];

      const rate = Math.min(1.5, Math.max(0.85, speedRef.current * 1.02));
      clauses.forEach((clause, idx) => {
        const utter = new SpeechSynthesisUtterance(clause);
        utter.lang = 'zh-TW';
        utter.rate = rate;
        utter.pitch = 1.05;
        if (pickedVoiceRef.current) utter.voice = pickedVoiceRef.current;

        if (idx === clauses.length - 1) {
          utter.onend = finish;
          utter.onerror = finish;
          utterRef.current = utter;
        }
        window.speechSynthesis.speak(utter);
      });

      const maxWaitMs = Math.max(9000, Math.round((spoken.length * 360) / rate) + 2500);
      speechTimeoutRef.current = window.setTimeout(() => {
        if (speechTokenRef.current === token) finish();
      }, maxWaitMs);
    },
    []
  );

  const speakStep = useCallback(
    (problemId: string, stepId: string, text: string) => {
      cancelSpeech();
      const token = speechTokenRef.current;
      isSpeakingRef.current = true;

      const finish = () => {
        if (speechTokenRef.current !== token) return;
        isSpeakingRef.current = false;
        utterRef.current = null;
        if (audioRef.current) {
          audioRef.current.onended = null;
          audioRef.current.onerror = null;
          audioRef.current = null;
        }
        if (speechTimeoutRef.current !== null) {
          window.clearTimeout(speechTimeoutRef.current);
          speechTimeoutRef.current = null;
        }
      };

      const audioUrl = `${import.meta.env.BASE_URL}voice/${problemId}-${stepId}.mp3`;
      const audio = new Audio(audioUrl);
      audio.playbackRate = speedRef.current;
      audioRef.current = audio;

      let fellBack = false;
      const fallback = () => {
        if (fellBack || speechTokenRef.current !== token) return;
        fellBack = true;
        audio.onended = null;
        audio.onerror = null;
        audioRef.current = null;
        speakWithBrowserFallback(text, token, finish);
      };

      audio.onended = finish;
      audio.onerror = fallback;
      audio.play().catch(fallback);
    },
    [cancelSpeech, speakWithBrowserFallback]
  );

  useEffect(() => {
    if (!voiceEnabled) {
      cancelSpeech();
      lastSpokenStepRef.current = -1;
      return;
    }
    if (!isPlaying) {
      // If naturally ended, don't cancel; if user paused mid-way, reset so Play re-speaks current step
      if (currentTime < totalDuration - 0.05) {
        cancelSpeech();
        lastSpokenStepRef.current = -1;
      }
      return;
    }
    if (evaluation.currentStepIndex !== lastSpokenStepRef.current) {
      lastSpokenStepRef.current = evaluation.currentStepIndex;
      speakStep(
        problem.id,
        evaluation.currentStep.id,
        evaluation.currentStep.narration
      );
    }
  }, [
    voiceEnabled,
    isPlaying,
    currentTime,
    totalDuration,
    problem.id,
    evaluation.currentStepIndex,
    evaluation.currentStep.id,
    evaluation.currentStep.narration,
    speakStep,
    cancelSpeech,
  ]);

  // Cleanup speech on unmount
  useEffect(() => {
    return () => {
      cancelSpeech();
    };
  }, [cancelSpeech]);

  const handlePlayPause = () => {
    if (currentTime >= totalDuration - 0.05) {
      setCurrentTime(0);
      lastSpokenStepRef.current = -1;
      setIsPlaying(true);
    } else {
      setIsPlaying((p) => !p);
    }
  };

  const handleReplay = () => {
    lastFrameRef.current = null;
    setCurrentTime(0);
    lastSpokenStepRef.current = -1;
    setIsPlaying(true);
  };

  const handleJumpStep = (stepIndex: number) => {
    const clamped = Math.max(0, Math.min(problem.steps.length - 1, stepIndex));
    const targetTime = evaluation.stepStartTimes[clamped] ?? 0;
    lastFrameRef.current = null;
    lastSpokenStepRef.current = -1;
    setCurrentTime(targetTime + 0.01);
    setIsPlaying(true);
  };

  const handleScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    lastSpokenStepRef.current = -1;
    setCurrentTime(val);
  };

  const handleCycleSpeed = () => {
    const idx = SPEED_OPTIONS.indexOf(speed);
    const next = SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length];
    setSpeed(next);
  };

  const progressPct = totalDuration > 0 ? (currentTime / totalDuration) * 100 : 0;

  const resolvedSourceImage = problem.sourceImage
    ? problem.sourceImage.startsWith('http') || problem.sourceImage.startsWith('data:')
      ? problem.sourceImage
      : `${import.meta.env.BASE_URL}${problem.sourceImage.replace(/^\//, '')}`
    : undefined;

  return (
    <div className="player-card">
      {/* Stage or Original Photo comparison */}
      <div className="player-viewport">
        {showSourceImage && resolvedSourceImage ? (
          <div className="source-image-preview">
            <img src={resolvedSourceImage} alt="原始題目圖示" />
            <span className="source-image-tag">原始題目參考</span>
          </div>
        ) : (
          <GeometryStage problem={problem} evaluation={evaluation} />
        )}

        {/* Replay / Next overlay when animation completes */}
        {isEnded && !showSourceImage && (
          <div className="replay-overlay">
            <button
              type="button"
              className="replay-overlay-btn"
              onClick={handleReplay}
            >
              <RotateCcw size={18} />
              <span>再看一次</span>
            </button>
            {onNextProblem && (
              <button
                type="button"
                className="replay-overlay-btn next-btn"
                onClick={onNextProblem}
              >
                <SkipForward size={18} />
                <span>看下一題</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Video Timeline Controls */}
      <div className="player-controls">
        {/* Progress bar with chapter markers */}
        <div className="scrubber-wrap">
          <div className="scrubber-track">
            <div
              className="scrubber-fill"
              style={{ width: `${progressPct}%` }}
            />
            {evaluation.stepStartTimes.map((startT, idx) => {
              const pct = (startT / totalDuration) * 100;
              const isActive = idx === evaluation.currentStepIndex;
              return (
                <button
                  key={problem.steps[idx].id}
                  type="button"
                  className={`chapter-marker ${isActive ? 'active' : ''}`}
                  style={{ left: `${pct}%` }}
                  title={problem.steps[idx].title}
                  onClick={() => handleJumpStep(idx)}
                />
              );
            })}
          </div>
          <input
            type="range"
            min={0}
            max={totalDuration}
            step={0.02}
            value={currentTime}
            onChange={handleScrub}
            className="scrubber-input"
            aria-label="動畫時間軸"
          />
        </div>

        {/* Buttons Row */}
        <div className="controls-row">
          <div className="controls-left">
            <button
              type="button"
              className="ctrl-btn primary"
              onClick={handlePlayPause}
              title={isPlaying ? '暫停' : '播放'}
            >
              {isPlaying ? <Pause size={18} /> : <Play size={18} />}
              <span>{isPlaying ? '暫停' : isEnded ? '重播' : '播放'}</span>
            </button>

            <button
              type="button"
              className="ctrl-btn icon-only"
              onClick={() => handleJumpStep(evaluation.currentStepIndex - 1)}
              disabled={evaluation.currentStepIndex === 0}
              title="上一段"
            >
              <SkipBack size={16} />
            </button>

            <button
              type="button"
              className="ctrl-btn icon-only"
              onClick={() => handleJumpStep(evaluation.currentStepIndex + 1)}
              disabled={evaluation.currentStepIndex >= problem.steps.length - 1}
              title="下一段"
            >
              <SkipForward size={16} />
            </button>

            <button
              type="button"
              className="ctrl-btn icon-only"
              onClick={handleReplay}
              title="從頭開始"
            >
              <RotateCcw size={16} />
            </button>

            <span className="time-readout">
              {formatTime(currentTime)} / {formatTime(totalDuration)}
            </span>
          </div>

          <div className="controls-right">
            {problem.sourceImage && (
              <button
                type="button"
                className={`ctrl-btn ${showSourceImage ? 'active-pill' : ''}`}
                onClick={() => setShowSourceImage((s) => !s)}
              >
                <ImageIcon size={15} />
                <span>{showSourceImage ? '回動畫' : '看原圖'}</span>
              </button>
            )}

            <button
              type="button"
              className={`ctrl-btn ${voiceEnabled ? 'active-pill' : ''}`}
              onClick={() => setVoiceEnabled((v) => !v)}
              title="切換中文語音講解"
            >
              {voiceEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
              <span>{voiceEnabled ? '語音老師：開' : '語音老師：關'}</span>
            </button>

            <button
              type="button"
              className="ctrl-btn speed-btn"
              onClick={handleCycleSpeed}
              title="切換播放速度"
            >
              {speed}x
            </button>
          </div>
        </div>

        {/* Clickable Chapter Strip */}
        <div className="chapter-strip">
          {problem.steps.map((step, idx) => {
            const active = idx === evaluation.currentStepIndex;
            const passed = idx < evaluation.currentStepIndex;
            return (
              <button
                key={step.id}
                type="button"
                className={`chapter-chip ${active ? 'active' : ''} ${
                  passed ? 'passed' : ''
                }`}
                onClick={() => handleJumpStep(idx)}
              >
                <span className="chip-num">{idx + 1}</span>
                <span className="chip-text">{step.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Problem Statement & Golden Insight Summary */}
      <div className="lesson-notes">
        <div className="lesson-header">
          <div>
            <div className="badge-row">
              <span className={`grade-badge ${problem.grade}`}>
                {problem.gradeLabel}
              </span>
              <span className="strategy-badge">
                <Sparkles size={13} />
                {problem.strategy}
              </span>
            </div>
            <h2 className="lesson-title">{problem.title}</h2>
            <p className="lesson-statement">{problem.statement}</p>
          </div>
          <div className="answer-box">
            <span className="answer-box-label">最終答案</span>
            <strong className="answer-box-value">{problem.answer}</strong>
          </div>
        </div>

        <div className="takeaway-box">
          <strong>解題小秘訣：</strong>
          <span>{problem.keyTakeaway}</span>
        </div>

        <div className="formula-list">
          {problem.formulaSteps.map((fs, i) => (
            <div key={i} className="formula-row">
              <span
                className="formula-step-tag"
                style={{
                  backgroundColor: fs.color ? `${fs.color}18` : '#eef2ff',
                  color: fs.color ?? '#4338ca',
                }}
              >
                步驟 {i + 1}・{fs.label}
              </span>
              <span className="formula-expr">{fs.expression}</span>
              <strong
                className="formula-res"
                style={{ color: fs.color ?? '#1e293b' }}
              >
                = {fs.result}
              </strong>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
