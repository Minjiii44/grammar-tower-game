import { useState, useEffect, useRef, useCallback } from 'react';
import { TowerScene } from './three/TowerScene';
import { TitleScreen } from './components/TitleScreen';
import { GameplayHUD } from './components/GameplayHUD';
import { VictoryModal } from './components/VictoryModal';
import { GameOverModal } from './components/GameOverModal';
import { PauseModal } from './components/PauseModal';
import { StudyHubModal } from './components/StudyHubModal';
import { soundManager } from './audio/soundManager';
import {
  AvatarCustomization,
  CompetitorBot,
  GameMode,
  GrammarQuestion,
  PlayerProgress,
  PlayerStats
} from './types/game';
import { UnlimitedQuestionStream } from './data/grammarGenerator';
import {
  calculateBlockGain,
  calculateLavaSpeed,
  calculateScore,
  checkAnswer,
  checkLossCondition,
  checkWinCondition
} from './game/rules';
import { computeRacePlacement, createRaceBots, stepRaceBot } from './game/botAI';
import {
  createEmptyCategoryStats,
  loadProgress,
  recordRunResult,
  resetProgress,
  saveProgress,
  updateLiveHeightPeak
} from './utils/progressStorage';

type GameState = 'title' | 'playing' | 'paused' | 'gameover';

export default function App() {
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const towerSceneRef = useRef<TowerScene | null>(null);
  const questionStreamRef = useRef<UnlimitedQuestionStream | null>(null);

  // Persistent Saved Player Progress (localStorage)
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const progressRef = useRef<PlayerProgress>(progress);
  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  // Game Lifecycle State
  const [gameState, setGameState] = useState<GameState>('title');
  const [gameMode, setGameMode] = useState<GameMode>('race');
  const [isStudyHubOpen, setIsStudyHubOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVictory, setIsVictory] = useState(false);
  const [isNewHeightRecord, setIsNewHeightRecord] = useState(false);

  // Avatar Customization (synced with saved progress)
  const [avatarCustomization, setAvatarCustomization] = useState<AvatarCustomization>(
    () => progress.avatar
  );

  // Current Question (drawn cleanly when a run starts)
  const [questionNumber, setQuestionNumber] = useState(1);
  const [currentQuestion, setCurrentQuestion] = useState<GrammarQuestion | null>(null);

  // Run Stats & Live Refs for stable simulation loop
  const [playerHeight, setPlayerHeight] = useState(2);
  const [lavaHeight, setLavaHeight] = useState(-4);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [competitors, setCompetitors] = useState<CompetitorBot[]>([]);
  const [finalTimeSeconds, setFinalTimeSeconds] = useState(0);
  const [lastFeedback, setLastFeedback] = useState<{
    isCorrect: boolean;
    explanation: string;
    answer: string;
  } | null>(null);

  const [playerStats, setPlayerStats] = useState<PlayerStats>({
    height: 2,
    targetHeight: 100,
    score: 0,
    streak: 0,
    maxStreak: 0,
    correctAnswers: 0,
    totalAnswers: 0,
    categoryStats: createEmptyCategoryStats()
  });

  // Refs synced for 100ms physics/bot loop without recreating interval
  const playerHeightRef = useRef(2);
  const lavaHeightRef = useRef(-4);
  const scoreRef = useRef(0);
  const streakRef = useRef(0);
  const targetHeightRef = useRef(100);
  const gameModeRef = useRef<GameMode>('race');
  const runStartTimeRef = useRef(performance.now());
  const questionStartTimeRef = useRef(performance.now());
  const playerStatsRef = useRef<PlayerStats>(playerStats);
  const runRecordedRef = useRef(false);

  useEffect(() => {
    document.body.dataset.state = gameState;
  }, [gameState]);

  const finishRun = useCallback((victory: boolean) => {
    setGameState('gameover');
    setIsVictory(victory);
    const duration = Math.round((performance.now() - runStartTimeRef.current) / 1000);
    setFinalTimeSeconds(duration);

    if (!runRecordedRef.current && (gameModeRef.current === 'race' || gameModeRef.current === 'endless')) {
      runRecordedRef.current = true;
      const finalStats: PlayerStats = {
        ...playerStatsRef.current,
        height: playerHeightRef.current,
        score: scoreRef.current
      };
      const { progress: updated, isNewHeightRecord: newRec } = recordRunResult(
        progressRef.current,
        gameModeRef.current,
        finalStats,
        victory
      );
      setProgress(updated);
      progressRef.current = updated;
      setIsNewHeightRecord(newRec);
    }

    if (victory) {
      soundManager.playVictoryFanfare();
      towerSceneRef.current?.playerAvatar.triggerCheer();
    } else {
      soundManager.playOofSound();
      towerSceneRef.current?.playerAvatar.triggerFall();
    }
  }, []);

  const startNewRun = useCallback((mode: GameMode = 'race') => {
    const chosenMode: 'race' | 'endless' = mode === 'endless' ? 'endless' : 'race';
    const target = chosenMode === 'race' ? 100 : 999999;

    // Fresh unlimited procedural + curated question stream
    const stream = new UnlimitedQuestionStream(progressRef.current.selectedDifficulty);
    questionStreamRef.current = stream;
    setCurrentQuestion(stream.next());
    setQuestionNumber(1);

    const now = performance.now();
    runStartTimeRef.current = now;
    questionStartTimeRef.current = now;
    runRecordedRef.current = false;

    playerHeightRef.current = 2;
    lavaHeightRef.current = -4;
    scoreRef.current = 0;
    streakRef.current = 0;
    targetHeightRef.current = target;
    gameModeRef.current = chosenMode;

    const freshStats: PlayerStats = {
      height: 2,
      targetHeight: target,
      score: 0,
      streak: 0,
      maxStreak: 0,
      correctAnswers: 0,
      totalAnswers: 0,
      categoryStats: createEmptyCategoryStats()
    };
    playerStatsRef.current = freshStats;

    setGameMode(chosenMode);
    setGameState('playing');
    setIsVictory(false);
    setIsNewHeightRecord(false);
    setLastFeedback(null);
    setPlayerHeight(2);
    setLavaHeight(-4);
    setScore(0);
    setStreak(0);
    setPlayerStats(freshStats);

    // Spawn clever rival bots in 100m Race mode
    const bots: CompetitorBot[] = chosenMode === 'race' ? createRaceBots(now) : [];
    setCompetitors(bots);

    if (towerSceneRef.current) {
      towerSceneRef.current.isTitleScreen = false;
      towerSceneRef.current.resetScene();
      if (bots.length > 0) {
        towerSceneRef.current.initCompetitors(bots);
      }
    }
  }, []);

  // Mount 3D Three.js TowerScene once
  useEffect(() => {
    if (!canvasContainerRef.current) return;

    const scene = new TowerScene({
      container: canvasContainerRef.current,
      avatarCustomization: progressRef.current.avatar,
      onLavaProximityChange: (proximity) => {
        soundManager.updateLavaRumble(proximity);
      }
    });
    towerSceneRef.current = scene;

    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('autostart') === '1') {
      setTimeout(() => {
        startNewRun('race');
      }, 120);
    }

    return () => {
      scene.dispose();
      soundManager.dispose();
      towerSceneRef.current = null;
    };
  }, [startNewRun]);

  // Stable 100ms Simulation Loop (Lava rise + fair AI bots + Win/Loss)
  useEffect(() => {
    if (gameState !== 'playing') return;

    const interval = setInterval(() => {
      const now = performance.now();
      const elapsedRunSeconds = (now - runStartTimeRef.current) / 1000;
      const mode = gameModeRef.current;

      const speed = calculateLavaSpeed(elapsedRunSeconds, playerHeightRef.current, mode);
      const newLavaY = lavaHeightRef.current + speed * 0.1;
      lavaHeightRef.current = newLavaY;
      setLavaHeight(newLavaY);

      if (towerSceneRef.current) {
        towerSceneRef.current.setLavaHeight(newLavaY);
      }

      if (checkLossCondition(playerHeightRef.current, newLavaY, mode)) {
        finishRun(false);
        return;
      }

      if (checkWinCondition(playerHeightRef.current, targetHeightRef.current, mode)) {
        finishRun(true);
        return;
      }

      if (mode === 'race') {
        setCompetitors((prevBots) =>
          prevBots.map((bot) => {
            const { bot: updatedBot, event } = stepRaceBot(bot, {
              nowMs: now,
              playerHeight: playerHeightRef.current,
              lavaHeight: newLavaY,
              targetHeight: targetHeightRef.current
            });

            if (event === 'fell') {
              towerSceneRef.current?.competitorAvatars.get(bot.id)?.triggerFall();
            } else if (event === 'climbed' || event === 'finished') {
              towerSceneRef.current?.syncBotHeight(updatedBot.id, updatedBot.height);
              if (event === 'finished') {
                towerSceneRef.current?.competitorAvatars.get(updatedBot.id)?.triggerCheer();
              }
            }

            return updatedBot;
          })
        );
      }
    }, 100);

    return () => clearInterval(interval);
  }, [gameState, finishRun]);

  const handleUpdateAvatar = (newCust: AvatarCustomization) => {
    setAvatarCustomization(newCust);
    const nextProgress = saveProgress({ ...progressRef.current, avatar: newCust });
    setProgress(nextProgress);
    progressRef.current = nextProgress;
    towerSceneRef.current?.updateAvatarCustomization(newCust);
  };

  const handleChangeDifficulty = (diff: PlayerProgress['selectedDifficulty']) => {
    const nextProgress = saveProgress({ ...progressRef.current, selectedDifficulty: diff });
    setProgress(nextProgress);
    progressRef.current = nextProgress;
  };

  const handleResetProgress = () => {
    const fresh = resetProgress();
    const preserved = saveProgress({
      ...fresh,
      avatar: avatarCustomization,
      selectedDifficulty: progressRef.current.selectedDifficulty
    });
    setProgress(preserved);
    progressRef.current = preserved;
  };

  const handleSubmitAnswer = useCallback((rawAnswer: string) => {
    if (gameState !== 'playing' || !currentQuestion) return;

    const now = performance.now();
    const answerTimeSeconds = (now - questionStartTimeRef.current) / 1000;
    const isCorrect = checkAnswer(currentQuestion, rawAnswer);

    setLastFeedback({
      isCorrect,
      explanation: currentQuestion.ruleExplanation,
      answer: currentQuestion.answer
    });

    const cat = currentQuestion.category;
    const prevStats = playerStatsRef.current;
    const currentCat = prevStats.categoryStats[cat] || { correct: 0, total: 0 };
    const nextStreak = isCorrect ? streakRef.current + 1 : 0;

    let nextScore = scoreRef.current;
    let nextHeight = playerHeightRef.current;

    if (isCorrect) {
      const points = calculateScore(100, nextStreak, currentQuestion.difficulty, answerTimeSeconds);
      nextScore += points;

      const blocksGained = calculateBlockGain(nextStreak, answerTimeSeconds);
      nextHeight += blocksGained;

      streakRef.current = nextStreak;
      scoreRef.current = nextScore;
      playerHeightRef.current = nextHeight;

      setStreak(nextStreak);
      setScore(nextScore);
      setPlayerHeight(nextHeight);

      soundManager.playBlockSlam(nextStreak);
      soundManager.playCorrectChime(nextStreak);

      towerSceneRef.current?.syncPlayerHeight(nextHeight);

      // Persist peak height immediately so progress is saved live
      if (gameModeRef.current === 'race' || gameModeRef.current === 'endless') {
        const { progress: updatedPeak, isNewRecord } = updateLiveHeightPeak(
          progressRef.current,
          gameModeRef.current,
          nextHeight
        );
        if (updatedPeak !== progressRef.current) {
          setProgress(updatedPeak);
          progressRef.current = updatedPeak;
        }
        if (isNewRecord) {
          setIsNewHeightRecord(true);
        }
      }
    } else {
      streakRef.current = 0;
      setStreak(0);
      soundManager.playWrongBuzz();
    }

    const updatedStats: PlayerStats = {
      ...prevStats,
      height: nextHeight,
      score: nextScore,
      streak: nextStreak,
      maxStreak: Math.max(prevStats.maxStreak, nextStreak),
      correctAnswers: prevStats.correctAnswers + (isCorrect ? 1 : 0),
      totalAnswers: prevStats.totalAnswers + 1,
      categoryStats: {
        ...prevStats.categoryStats,
        [cat]: {
          correct: currentCat.correct + (isCorrect ? 1 : 0),
          total: currentCat.total + 1
        }
      }
    };
    playerStatsRef.current = updatedStats;
    setPlayerStats(updatedStats);

    if (isCorrect && checkWinCondition(nextHeight, targetHeightRef.current, gameModeRef.current)) {
      finishRun(true);
      return;
    }

    // Stream next randomized question
    if (questionStreamRef.current) {
      setCurrentQuestion(questionStreamRef.current.next());
    }
    setQuestionNumber((n) => n + 1);
    questionStartTimeRef.current = performance.now();
  }, [currentQuestion, gameState, finishRun]);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      soundManager.setMuted(next);
      return next;
    });
  }, []);

  const handleReturnTitle = () => {
    // Save partial climb if player answered at least one question before exiting from Pause
    if (
      !runRecordedRef.current &&
      playerStatsRef.current.totalAnswers > 0 &&
      (gameModeRef.current === 'race' || gameModeRef.current === 'endless')
    ) {
      runRecordedRef.current = true;
      const { progress: updated } = recordRunResult(
        progressRef.current,
        gameModeRef.current,
        { ...playerStatsRef.current, height: playerHeightRef.current, score: scoreRef.current },
        false
      );
      setProgress(updated);
      progressRef.current = updated;
    }

    setGameState('title');
    if (towerSceneRef.current) {
      towerSceneRef.current.isTitleScreen = true;
      towerSceneRef.current.resetScene();
    }
  };

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-black select-none font-sans">
      {/* 3D WebGL Canvas Mount */}
      <div
        ref={canvasContainerRef}
        data-testid="threejs-canvas"
        className="absolute inset-0 w-full h-full z-0 pointer-events-auto"
      />

      {/* Title Screen */}
      {gameState === 'title' && (
        <TitleScreen
          onStartGame={startNewRun}
          avatarCustomization={avatarCustomization}
          onUpdateAvatar={handleUpdateAvatar}
          progress={progress}
          onChangeDifficulty={handleChangeDifficulty}
          onResetProgress={handleResetProgress}
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
          onOpenStudyHub={() => setIsStudyHubOpen(true)}
        />
      )}

      {/* Playing HUD */}
      {gameState === 'playing' && currentQuestion && (
        <GameplayHUD
          currentQuestion={currentQuestion}
          questionNumber={questionNumber}
          onSubmitAnswer={handleSubmitAnswer}
          playerHeight={playerHeight}
          bestHeight={progress.highestOverallHeight}
          targetHeight={playerStats.targetHeight}
          lavaHeight={lavaHeight}
          score={score}
          streak={streak}
          competitors={competitors}
          gameMode={gameMode}
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
          onPause={() => setGameState('paused')}
          lastFeedback={lastFeedback}
        />
      )}

      {/* Paused Modal */}
      {gameState === 'paused' && (
        <PauseModal
          onResume={() => setGameState('playing')}
          onRestart={() => startNewRun(gameMode)}
          onOpenStudyHub={() => setIsStudyHubOpen(true)}
          onReturnTitle={handleReturnTitle}
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
        />
      )}

      {/* Outcome Modals */}
      {gameState === 'gameover' && isVictory && (
        <VictoryModal
          stats={{ ...playerStats, height: playerHeight, score }}
          timeSeconds={finalTimeSeconds}
          progress={progress}
          isNewHeightRecord={isNewHeightRecord}
          racePlacement={
            gameMode === 'race' && competitors.length > 0
              ? computeRacePlacement(playerHeight, competitors)
              : null
          }
          onPlayAgain={() => startNewRun(gameMode)}
          onOpenStudyHub={() => setIsStudyHubOpen(true)}
          onReturnTitle={handleReturnTitle}
        />
      )}

      {gameState === 'gameover' && !isVictory && (
        <GameOverModal
          stats={{ ...playerStats, height: playerHeight, score }}
          progress={progress}
          isNewHeightRecord={isNewHeightRecord}
          onTryAgain={() => startNewRun(gameMode)}
          onOpenStudyHub={() => setIsStudyHubOpen(true)}
          onReturnTitle={handleReturnTitle}
        />
      )}

      {/* Grammar Study Hub Modal */}
      {isStudyHubOpen && <StudyHubModal onClose={() => setIsStudyHubOpen(false)} />}
    </main>
  );
}
