import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useState } from "react";
import {
  Dimensions,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { Avocado, AvocadoColor, AvocadoObject } from "../components/Avocado";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const HOLE_SIZE = Math.min(SCREEN_WIDTH / 4, 100);

const avocadoColors: AvocadoColor[] = ["green", "blue", "black", "pink"];

function generateAvocado(
  gameTime: number,
  usedPositions: Set<number>
): AvocadoObject | null {
  const availablePositions = [0, 1, 2, 3, 4, 5].filter(
    (pos) => !usedPositions.has(pos)
  );
  if (availablePositions.length === 0) return null;

  const difficulty = Math.min(gameTime / 10, 5);
  const color = avocadoColors[Math.floor(Math.random() * avocadoColors.length)];
  const points = Math.floor(Math.random() * 3) + 1 + Math.floor(difficulty);
  const lifetime = Math.max(2.5 - difficulty * 0.2, 1.2);
  const position =
    availablePositions[Math.floor(Math.random() * availablePositions.length)];

  return {
    id: Math.random().toString(36).substr(2, 9),
    position,
    color,
    points,
    lifetime,
  };
}

export default function App() {
  const [gameState, setGameState] = useState<"idle" | "playing" | "paused">(
    "idle"
  );
  const [avocados, setAvocados] = useState<AvocadoObject[]>([]);
  const [score, setScore] = useState(0);
  const [gameTime, setGameTime] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Load high score on mount
  useEffect(() => {
    AsyncStorage.getItem("avocadoHighScore").then((saved: string | null) => {
      if (saved) setHighScore(parseInt(saved, 10));
    });
  }, []);

  const startGame = () => {
    setGameState("playing");
    setScore(0);
    setGameTime(0);
    setAvocados([]);
  };

  const togglePause = () => {
    setGameState((prev) => (prev === "playing" ? "paused" : "playing"));
  };

  const handleSmash = useCallback(
    (id: string, points: number) => {
      setAvocados((prev) => prev.filter((obj) => obj.id !== id));
      setScore((prev) => {
        const newScore = prev + points;
        if (newScore > highScore) {
          setHighScore(newScore);
          AsyncStorage.setItem("avocadoHighScore", newScore.toString());
        }
        return newScore;
      });
    },
    [highScore]
  );

  const handleExpire = useCallback((id: string) => {
    setAvocados((prev) => prev.filter((obj) => obj.id !== id));
  }, []);

  // Game timer
  useEffect(() => {
    if (gameState !== "playing") return;

    const gameTimer = setInterval(() => {
      setGameTime((prev) => prev + 0.1);
    }, 100);

    return () => clearInterval(gameTimer);
  }, [gameState]);

  // Avocado spawner
  useEffect(() => {
    if (gameState !== "playing") return;

    const spawnRate = Math.max(1500 - gameTime * 15, 600);

    const spawner = setInterval(() => {
      setAvocados((prev) => {
        const usedPositions = new Set(prev.map((a) => a.position));
        const newAvocado = generateAvocado(gameTime, usedPositions);
        if (newAvocado) {
          return [...prev, newAvocado];
        }
        return prev;
      });
    }, spawnRate);

    return () => clearInterval(spawner);
  }, [gameState, gameTime]);

  // Get hole position in grid (2 rows x 3 cols)
  const getHoleStyle = (index: number) => {
    const row = Math.floor(index / 3);
    const col = index % 3;
    const spacing = (SCREEN_WIDTH - HOLE_SIZE * 3) / 4;
    return {
      left: spacing + col * (HOLE_SIZE + spacing),
      top: row * (HOLE_SIZE + 40),
    };
  };

  return (
    <LinearGradient
      colors={["#81C784", "#4CAF50", "#388E3C"]}
      style={styles.container}
    >
      <StatusBar style="light" />

      {/* Top UI */}
      <View style={styles.topUI}>
        <View style={styles.buttonRow}>
          {/* Pause Button */}
          <Pressable
            onPress={togglePause}
            disabled={gameState === "idle"}
            style={[
              styles.iconButton,
              gameState === "idle" && styles.buttonDisabled,
            ]}
          >
            <View style={styles.iconInner}>
              <Ionicons
                name={gameState === "paused" ? "play" : "pause"}
                size={24}
                color="#333"
              />
            </View>
          </Pressable>

          {/* Sound Button */}
          <Pressable
            onPress={() => setSoundEnabled(!soundEnabled)}
            style={styles.iconButton}
          >
            <View style={styles.iconInner}>
              <Ionicons
                name={soundEnabled ? "volume-high" : "volume-mute"}
                size={24}
                color="#333"
              />
            </View>
          </Pressable>
        </View>

        {/* Score Display */}
        <LinearGradient
          colors={["#D97706", "#92400E"]}
          style={styles.scoreContainer}
        >
          <Text style={styles.scoreText}>SCORE: {score}</Text>
        </LinearGradient>
      </View>

      {/* Game Title (only on start screen) */}
      {gameState === "idle" && (
        <Animated.View entering={FadeIn} style={styles.titleContainer}>
          <Text style={styles.titleSmall}>SMASH THE</Text>
          <Text style={styles.titleLarge}>AVOCADO</Text>
        </Animated.View>
      )}

      {/* Game Board */}
      <View style={styles.gameBoard}>
        {[0, 1, 2, 3, 4, 5].map((index) => {
          const holeStyle = getHoleStyle(index);
          return (
            <View
              key={index}
              style={[
                styles.holeContainer,
                { left: holeStyle.left, top: holeStyle.top },
              ]}
            >
              {/* The hole */}
              <LinearGradient
                colors={["#78350F", "#1C1917"]}
                style={styles.hole}
              />

              {/* Avocados in this hole */}
              {gameState === "playing" &&
                avocados
                  .filter((a) => a.position === index)
                  .map((avocado) => (
                    <Avocado
                      key={avocado.id}
                      avocado={avocado}
                      onSmash={handleSmash}
                      onExpire={handleExpire}
                    />
                  ))}
            </View>
          );
        })}
      </View>

      {/* Start/Resume Button */}
      {(gameState === "idle" || gameState === "paused") && (
        <Animated.View
          entering={FadeIn}
          exiting={FadeOut}
          style={styles.playButtonContainer}
        >
          {gameState === "paused" && (
            <View style={styles.pausedBadge}>
              <Text style={styles.pausedText}>PAUSED</Text>
            </View>
          )}
          <Pressable
            onPress={gameState === "idle" ? startGame : togglePause}
            style={styles.playButton}
          >
            <LinearGradient
              colors={["#D97706", "#92400E"]}
              style={styles.playButtonGradient}
            >
              <Ionicons name="play" size={48} color="white" />
            </LinearGradient>
          </Pressable>
        </Animated.View>
      )}

      {/* High Score */}
      {highScore > 0 && gameState === "idle" && (
        <Animated.View entering={FadeIn} style={styles.highScoreContainer}>
          <Text style={styles.highScoreText}>🏆 HIGH SCORE: {highScore}</Text>
        </Animated.View>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === "ios" ? 60 : 40,
  },
  topUI: {
    paddingHorizontal: 20,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  iconButton: {
    width: 56,
    height: 56,
    backgroundColor: "#FCD34D",
    borderRadius: 12,
    borderWidth: 4,
    borderColor: "#78350F",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  iconInner: {
    backgroundColor: "white",
    borderRadius: 8,
    padding: 8,
  },
  scoreContainer: {
    borderRadius: 16,
    borderWidth: 4,
    borderColor: "#451A03",
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  scoreText: {
    color: "#FDE047",
    fontSize: 32,
    fontWeight: "900",
    textAlign: "center",
    textShadowColor: "#000",
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 0,
  },
  titleContainer: {
    position: "absolute",
    top: 160,
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 20,
  },
  titleSmall: {
    fontSize: 36,
    fontWeight: "900",
    color: "#8BC34A",
    textShadowColor: "#000",
    textShadowOffset: { width: 3, height: 3 },
    textShadowRadius: 0,
    letterSpacing: 2,
  },
  titleLarge: {
    fontSize: 48,
    fontWeight: "900",
    color: "#8BC34A",
    textShadowColor: "#000",
    textShadowOffset: { width: 3, height: 3 },
    textShadowRadius: 0,
    letterSpacing: 2,
  },
  gameBoard: {
    flex: 1,
    marginTop: 80,
    position: "relative",
  },
  holeContainer: {
    position: "absolute",
    width: HOLE_SIZE,
    height: HOLE_SIZE * 0.75,
    alignItems: "center",
  },
  hole: {
    width: "100%",
    height: "100%",
    borderRadius: HOLE_SIZE / 2,
    borderWidth: 4,
    borderColor: "#78350F",
  },
  playButtonContainer: {
    position: "absolute",
    bottom: 100,
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 20,
  },
  pausedBadge: {
    backgroundColor: "rgba(0,0,0,0.8)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 12,
  },
  pausedText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 14,
  },
  playButton: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 10,
  },
  playButtonGradient: {
    width: 140,
    height: 80,
    borderRadius: 16,
    borderWidth: 4,
    borderColor: "#451A03",
    justifyContent: "center",
    alignItems: "center",
  },
  highScoreContainer: {
    position: "absolute",
    bottom: 200,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  highScoreText: {
    backgroundColor: "rgba(120, 53, 15, 0.9)",
    color: "#FDE047",
    fontWeight: "bold",
    fontSize: 14,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    overflow: "hidden",
  },
});
