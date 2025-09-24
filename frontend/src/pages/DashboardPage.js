import React, { useEffect, useState } from "react";
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Avatar,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "@mui/material";
import { Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import {
  ClipboardList,
  Loader,
  CheckCircle,
  User,
} from "lucide-react";
import api from "../api";
import { useUI } from "../context/UIContext";

ChartJS.register(ArcElement, Tooltip, Legend);

function DashboardPage() {
  const [tasksPerDay, setTasksPerDay] = useState([]);
  const [topUsers, setTopUsers] = useState([]);
  const [statusCounts, setStatusCounts] = useState({
    Todo: 0,
    "In Progress": 0,
    Done: 0,
  });
  const { setLoading, showError } = useUI();

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res1 = await api.get("/analytics/tasks-per-day");
        setTasksPerDay(res1.data.data || res1.data);

        const res2 = await api.get("/analytics/top-users");
        setTopUsers(res2.data.data || res2.data);

        const res3 = await api.get("/analytics/task-status-counts");
        setStatusCounts(res3.data.data || res3.data);
      } catch (err) {
        showError("Failed to load analytics");
      } finally {
        setLoading(false);
      }
    })();
  }, [setLoading, showError]);

  // Pie chart data
  const pieData = {
    labels: ["Todo", "In Progress", "Done"],
    datasets: [
      {
        data: [
          statusCounts.Todo,
          statusCounts["In Progress"],
          statusCounts.Done,
        ],
        backgroundColor: ["#f43f5e", "#f59e0b", "#22c55e"],
        borderWidth: 2,
        hoverOffset: 8,
      },
    ],
  };

  const statusCards = [
    {
      label: "Todo",
      value: statusCounts.Todo,
      color: "#f43f5e",
      icon: <ClipboardList size={26} />,
    },
    {
      label: "In Progress",
      value: statusCounts["In Progress"],
      color: "#f59e0b",
      icon: <Loader size={26} />,
    },
    {
      label: "Done",
      value: statusCounts.Done,
      color: "#22c55e",
      icon: <CheckCircle size={26} />,
    },
  ];

  return (
    <Box p={3} bgcolor="#f9fafc" minHeight="100vh">
      <Typography variant="h4" mb={4} fontWeight={700} color="primary">
        Dashboard
      </Typography>

      {/* Status Cards in One Row */}
      <Grid container spacing={3} mb={4}>
        {statusCards.map((s, i) => (
          <Grid item xs={12} md={4} key={i}>
            <Card
              sx={{
                borderRadius: "20px",
                boxShadow: "0 6px 25px rgba(0,0,0,0.07)",
                transition: "0.3s",
                "&:hover": { transform: "translateY(-4px)" },
              }}
            >
              <CardContent>
                <Box display="flex" alignItems="center" gap={2}>
                  <Avatar
                    sx={{
                      bgcolor: s.color,
                      width: 50,
                      height: 50,
                    }}
                  >
                    {s.icon}
                  </Avatar>
                  <Box>
                    <Typography color="text.secondary">{s.label}</Typography>
                    <Typography variant="h5" fontWeight={700}>
                      {s.value}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card
            sx={{
              borderRadius: "20px",
              boxShadow: "0 6px 25px rgba(0,0,0,0.07)",
              height: "100%",
            }}
          >
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Task Distribution
              </Typography>
              <Box display="flex" justifyContent="center" p={2}>
                <Pie data={pieData} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card
            sx={{
              borderRadius: "20px",
              boxShadow: "0 6px 25px rgba(0,0,0,0.07)",
              height: "100%",
            }}
          >
            <CardContent>
              <Typography variant="h6" fontWeight={600} gutterBottom>
                Top 5 Users by Tasks Completed
              </Typography>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>User</TableCell>
                    <TableCell>Completed</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {topUsers.map((user, idx) => (
                    <TableRow key={idx}>
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={1.5}>
                          <Avatar sx={{ bgcolor: "#6366f1" }}>
                            <User size={18} />
                          </Avatar>
                          {user.name}
                        </Box>
                      </TableCell>
                      <TableCell>{user.completed}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

export default DashboardPage;
