import { useEffect, useState } from "react";
import "./Dashboard.css";
import { useNavigate } from "react-router-dom";
import { authFetch } from "../api/api";
import GameCarousel from "../components/GameCarousel";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [topGames, setTopGames] = useState([]);
  const [trends, setTrends] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  async function loadDashboard() {
    try {
      setLoading(true);
      setError("");

      const [summaryData, topGamesData, trendsData, recommendationsData] =
        await Promise.all([
          authFetch("/analytics/summary"),
          authFetch("/analytics/top-games"),
          authFetch("/analytics/sentiment-trends"),
          authFetch("/recommendations"),
        ]);

      setSummary(summaryData);
      setTopGames(topGamesData.items || []);
      setTrends(trendsData.items || []);
      setRecommendations(recommendationsData.items || []);
    } catch (err) {
      console.error(err);
      setError("Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) return <div className="container">Loading dashboard...</div>;
  if (error) return <div className="container error">{error}</div>;

  const positivePercent =
    summary?.totalReviews > 0
      ? Math.round(
          (summary.sentimentCounts.positive / summary.totalReviews) * 100
        )
      : 0;

  const COLORS = [
    "#22c55e",
    "#facc15",
    "#ef4444",
    "#94a3b8"
  ];

  const sentimentData = [
    { name: "Positive", value: summary?.sentimentCounts?.positive || 0 },
    { name: "Neutral", value: summary?.sentimentCounts?.neutral || 0 },
    { name: "Negative", value: summary?.sentimentCounts?.negative || 0 },
    { name: "Unknown", value: summary?.sentimentCounts?.unknown || 0 },
  ];

  return (
    <div className="container">
      <div className="dashboard-header">
        <div>
          <h1>Game Tracker Analytics</h1>
          <p>Track reviews, ratings, sentiment, and recommendations.</p>
        </div>

        <button onClick={loadDashboard}>Refresh</button>
      </div>

      <div className="stats-grid">
        <div className="card stat-card">
          <span>Total Reviews</span>
          <strong>{summary?.totalReviews}</strong>
        </div>

        <div className="card stat-card">
          <span>Average Rating</span>
          <strong>{summary?.averageRating}</strong>
        </div>

        <div className="card stat-card">
          <span>Games Reviewed</span>
          <strong>{summary?.totalGamesReviewed}</strong>
        </div>

        <div className="card stat-card">
          <span>Positive Sentiment</span>
          <strong>{positivePercent}%</strong>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card">
          <h2>Sentiment Trends</h2>

          <div className="chart-box">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={trends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="positive" stroke={COLORS[0]} strokeWidth={2} />
                <Line type="monotone" dataKey="neutral" stroke={COLORS[1]} strokeWidth={2} />
                <Line type="monotone" dataKey="negative" stroke={COLORS[2]} strokeWidth={2} />
                <Line type="monotone" dataKey="unknown" stroke={COLORS[3]} strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h2>Sentiment Breakdown</h2>

          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={sentimentData}
                dataKey="value"
                nameKey="name"
                outerRadius={100}
                label
              >
                {sentimentData.map((entry, index) => (
                  <Cell key={index} fill = {COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

    <GameCarousel title="Recommended Games" games={recommendations} />

      <div className="card">
        <h2>Top Games Ratings</h2>

        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={topGames.slice(0, 5)}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="title" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="averageRating" fill="#3b82f6" radius={[8, 8, 0, 0,]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="card">
        <h2>Top Games Table</h2>

        <table>
          <thead>
            <tr>
              <th>Game</th>
              <th>Avg Rating</th>
              <th>Reviews</th>
              <th>Positive</th>
              <th>Neutral</th>
              <th>Negative</th>
              <th>Unknown</th>
            </tr>
          </thead>

          <tbody>
            {topGames.map((game) => (
              <tr key={game.gameId}>
                <td>
                  <div className="table-game-cell">
                    {game.coverUrl ? (
                      <img
                        src={game.coverUrl}
                        alt={game.title || game.gameId}
                        className="table-game-cover"
                      />
                    ) : (
                      <div className="table-game-cover placeholder-cover">🎮</div>
                    )}

                    <span>{game.title || game.gameId}</span>
                  </div>
                </td>
                <td>{game.averageRating}</td>
                <td>{game.reviewCount}</td>
                <td>{game.positiveCount}</td>
                <td>{game.neutralCount}</td>
                <td>{game.negativeCount}</td>
                <td>{game.unknownCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </div>
  );
}