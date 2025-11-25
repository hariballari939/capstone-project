import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Brain,
  Heart,
  User,
  LogOut,
  Upload,
  History,
  Settings,
  Activity,
  Eye,
  Loader2,
  Menu,
  X,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Calendar,
  BarChart3,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { brainAPI, pneumoniaAPI, authUtils, User as UserType } from "@/services/api";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import ServerWarmupModal from "@/components/ServerWarmupModal";

interface Analysis {
  id: number;
  user_id: number;
  created_at: string;
  confidence: number;
  image_info: {
    size: string;
    filename: string;
    processing_time: string;
  };
  images: {
    original_image_url: string;
    cropped_image_url?: string;
    threshold_image_url?: string;
    processed_image_url?: string;
  };
  // Brain analysis specific
  tumor_detected?: boolean;
  model_metrics?: {
    accuracy: number;
    loss: number;
    precision: number;
    recall: number;
    auc: number;
  };
  // Pneumonia analysis specific
  pneumonia_detected?: boolean;
  prediction_label?: string;
}

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [user, setUser] = useState<UserType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [brainHistory, setBrainHistory] = useState<Analysis[]>([]);
  const [pneumoniaHistory, setPneumoniaHistory] = useState<Analysis[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [activeSection, setActiveSection] = useState('analysis');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showBrainHistory, setShowBrainHistory] = useState(false);
  const [showPneumoniaHistory, setShowPneumoniaHistory] = useState(false);
  const [showRecommendations, setShowRecommendations] = useState(true);
  const [showWarmupModal, setShowWarmupModal] = useState(false);
  const [selectedAnalysisType, setSelectedAnalysisType] = useState<'brain' | 'pneumonia'>('brain');
  const [stats, setStats] = useState({
    totalAnalyses: 0,
    brainScans: 0,
    chestXrays: 0
  });

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");

    if (!token || !userData) {
      navigate("/login");
      return;
    }

    try {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      loadAnalysisHistory();
    } catch (error) {
      console.error("Error parsing user data:", error);
      navigate("/login");
    } finally {
      setIsLoading(false);
    }
  }, [navigate]);

  // Add effect to refresh history when user returns to the page
  useEffect(() => {
    const handleFocus = () => {
      // Refresh history when user returns to the page
      if (!isLoading && user) {
        loadAnalysisHistory();
      }
    };

    const handleVisibilityChange = () => {
      // Refresh history when page becomes visible
      if (!document.hidden && !isLoading && user) {
        loadAnalysisHistory();
      }
    };

    // Listen for window focus and visibility changes
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isLoading, user]);

  const loadAnalysisHistory = async () => {
    setHistoryLoading(true);
    try {
      // Fetch both brain and pneumonia analyses
      const [brainResponse, pneumoniaResponse] = await Promise.all([
        brainAPI.getHistory(),
        pneumoniaAPI.getHistory()
      ]);

      const brainAnalyses = brainResponse.analyses || [];
      const pneumoniaAnalyses = pneumoniaResponse.analyses || [];

      setBrainHistory(brainAnalyses);
      setPneumoniaHistory(pneumoniaAnalyses);

      // Update stats
      setStats({
        totalAnalyses: brainAnalyses.length + pneumoniaAnalyses.length,
        brainScans: brainAnalyses.length,
        chestXrays: pneumoniaAnalyses.length
      });

    } catch (error) {
      console.error("Error loading analysis history:", error);
      toast({
        title: "Error",
        description: "Failed to load analysis history",
        variant: "destructive"
      });
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    toast({
      title: "Logged Out",
      description: "You have been successfully logged out",
      variant: "default"
    });

    navigate("/");
  };

  const handleStartAnalysis = (type: 'brain' | 'pneumonia') => {
    setSelectedAnalysisType(type);
    setShowWarmupModal(true);
  };

  const handleWarmupComplete = () => {
    setShowWarmupModal(false);
    navigate(`/analysis/${selectedAnalysisType}`);
  };

  // Function to refresh analysis history (can be called from other components)
  const refreshAnalysisHistory = async () => {
    await loadAnalysisHistory();
  };

  const handleWarmupClose = () => {
    setShowWarmupModal(false);
  };

  // Helper function to get analysis insights
  const getAnalysisInsights = () => {
    const totalAnalyses = brainHistory.length + pneumoniaHistory.length;
    const brainTumorsDetected = brainHistory.filter(analysis => analysis.tumor_detected).length;
    const pneumoniaDetected = pneumoniaHistory.filter(analysis => analysis.pneumonia_detected).length;

    const recommendations = [];

    // Generate recommendations based on analysis results
    if (brainTumorsDetected > 0) {
      recommendations.push({
        type: 'urgent',
        message: `${brainTumorsDetected} brain tumor(s) detected. Please consult a neurologist immediately.`,
        icon: AlertTriangle,
        color: 'text-red-600',
        bgColor: 'bg-red-50'
      });
    }

    if (pneumoniaDetected > 0) {
      recommendations.push({
        type: 'urgent',
        message: `${pneumoniaDetected} pneumonia case(s) detected. Please consult a pulmonologist.`,
        icon: AlertTriangle,
        color: 'text-red-600',
        bgColor: 'bg-red-50'
      });
    }

    if (totalAnalyses >= 5) {
      recommendations.push({
        type: 'info',
        message: 'Regular health monitoring detected. Consider scheduling routine check-ups.',
        icon: Calendar,
        color: 'text-blue-600',
        bgColor: 'bg-blue-50'
      });
    }

    if (totalAnalyses === 0) {
      recommendations.push({
        type: 'info',
        message: 'Start your health monitoring journey by uploading your first medical image.',
        icon: Upload,
        color: 'text-green-600',
        bgColor: 'bg-green-50'
      });
    }

    return { totalAnalyses, brainTumorsDetected, pneumoniaDetected, recommendations };
  };

  // Prepare chart data
  const getChartData = () => {
    const insights = getAnalysisInsights();

    // Pie chart data for analysis distribution
    const pieData = [
      { name: 'Brain Scans', value: brainHistory.length, color: '#3B82F6' },
      { name: 'Chest X-rays', value: pneumoniaHistory.length, color: '#EF4444' }
    ];

    // Bar chart data for results
    const barData = [
      {
        category: 'Brain Scans',
        normal: brainHistory.length - insights.brainTumorsDetected,
        abnormal: insights.brainTumorsDetected,
      },
      {
        category: 'Chest X-rays',
        normal: pneumoniaHistory.length - insights.pneumoniaDetected,
        abnormal: insights.pneumoniaDetected,
      }
    ];

    // Timeline data for recent analyses
    const timelineData = [...brainHistory, ...pneumoniaHistory]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 7)
      .reverse()
      .map((analysis, index) => ({
        day: `Day ${index + 1}`,
        analyses: 1,
        date: new Date(analysis.created_at).toLocaleDateString()
      }));

    return { pieData, barData, timelineData };
  };



  // Generate chart data and medical recommendations
  const getAnalyticsData = () => {
    const brainPositive = brainHistory.filter(a => a.tumor_detected).length;
    const brainNegative = brainHistory.length - brainPositive;
    const pneumoniaPositive = pneumoniaHistory.filter(a => a.pneumonia_detected).length;
    const pneumoniaNegative = pneumoniaHistory.length - pneumoniaPositive;

    // Pie chart data for analysis results
    const pieData = [
      { name: 'Brain Tumor Detected', value: brainPositive, color: '#ef4444' },
      { name: 'Brain Normal', value: brainNegative, color: '#22c55e' },
      { name: 'Pneumonia Detected', value: pneumoniaPositive, color: '#f97316' },
      { name: 'Chest Normal', value: pneumoniaNegative, color: '#3b82f6' }
    ].filter(item => item.value > 0);

    // Monthly analysis trend (last 6 months)
    const monthlyData = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthName = date.toLocaleDateString('en-US', { month: 'short' });

      const brainCount = brainHistory.filter(a => {
        const analysisDate = new Date(a.created_at);
        return analysisDate.getMonth() === date.getMonth() &&
          analysisDate.getFullYear() === date.getFullYear();
      }).length;

      const pneumoniaCount = pneumoniaHistory.filter(a => {
        const analysisDate = new Date(a.created_at);
        return analysisDate.getMonth() === date.getMonth() &&
          analysisDate.getFullYear() === date.getFullYear();
      }).length;

      monthlyData.push({
        month: monthName,
        brain: brainCount,
        pneumonia: pneumoniaCount,
        total: brainCount + pneumoniaCount
      });
    }

    return { pieData, monthlyData, brainPositive, brainNegative, pneumoniaPositive, pneumoniaNegative };
  };

  const getMedicalRecommendations = () => {
    const { brainPositive, pneumoniaPositive } = getAnalyticsData();
    const totalAnalyses = stats.totalAnalyses;
    const recommendations = [];

    // High-risk recommendations
    if (brainPositive > 0) {
      recommendations.push({
        type: 'urgent',
        icon: AlertTriangle,
        title: 'Brain Tumor Detected',
        message: 'Immediate consultation with a neurologist is recommended. Early detection improves treatment outcomes.',
        action: 'Schedule Neurologist Appointment',
        color: 'text-red-600',
        bgColor: 'bg-red-50',
        borderColor: 'border-red-200'
      });
    }

    if (pneumoniaPositive > 0) {
      recommendations.push({
        type: 'urgent',
        icon: AlertTriangle,
        title: 'Pneumonia Detected',
        message: 'Consult with a pulmonologist or your primary care physician for immediate treatment.',
        action: 'Schedule Doctor Appointment',
        color: 'text-orange-600',
        bgColor: 'bg-orange-50',
        borderColor: 'border-orange-200'
      });
    }

    // Regular monitoring recommendations
    if (totalAnalyses >= 5) {
      recommendations.push({
        type: 'info',
        icon: TrendingUp,
        title: 'Regular Monitoring',
        message: 'You\'ve completed multiple scans. Consider scheduling regular check-ups for preventive care.',
        action: 'View Health Trends',
        color: 'text-blue-600',
        bgColor: 'bg-blue-50',
        borderColor: 'border-blue-200'
      });
    }

    // Healthy status
    if (brainPositive === 0 && pneumoniaPositive === 0 && totalAnalyses > 0) {
      recommendations.push({
        type: 'success',
        icon: CheckCircle,
        title: 'All Clear',
        message: 'Your recent scans show no concerning findings. Continue with regular health maintenance.',
        action: 'Maintain Health Routine',
        color: 'text-green-600',
        bgColor: 'bg-green-50',
        borderColor: 'border-green-200'
      });
    }

    // First-time user
    if (totalAnalyses === 0) {
      recommendations.push({
        type: 'info',
        icon: Activity,
        title: 'Welcome to DualScan.ai',
        message: 'Start your health monitoring journey with our AI-powered medical image analysis.',
        action: 'Upload First Scan',
        color: 'text-purple-600',
        bgColor: 'bg-purple-50',
        borderColor: 'border-purple-200'
      });
    }

    return recommendations;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const sidebarItems = [
    {
      id: 'analysis',
      label: 'Dashboard',
      icon: Activity,
      description: 'View your analysis options'
    },
    {
      id: 'history',
      label: 'History',
      icon: History,
      description: 'View your past analyses'
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: User,
      description: 'Manage your account'
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: Settings,
      description: 'Configure your preferences'
    }
  ];

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Sidebar */}
      <div className={`bg-white shadow-md fixed inset-y-0 left-0 z-30 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 transition-transform duration-200 ease-in-out w-64 lg:static lg:w-64`}>
        <div className="h-full flex flex-col">
          {/* Logo */}
          <div className="p-4 border-b">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="bg-blue-600 rounded-full p-1">
                  <Brain className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h1 className="text-lg font-bold">DualScan.ai</h1>
                  <p className="text-xs text-gray-500">Medical Imaging Analysis</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="lg:hidden"
                onClick={() => setSidebarOpen(!sidebarOpen)}
              >
                {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto p-4">
            <ul className="space-y-2">
              {sidebarItems.map((item) => {
                const IconComponent = item.icon;
                return (
                  <li key={item.id}>
                    <button
                      onClick={() => setActiveSection(item.id)}
                      className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md transition-colors ${activeSection === item.id
                        ? 'bg-blue-50 text-blue-600'
                        : 'text-gray-700 hover:bg-gray-100'
                        }`}
                    >
                      <IconComponent className="h-5 w-5 flex-shrink-0" />
                      <div className={`${sidebarOpen ? 'block' : 'hidden'} lg:block`}>
                        <p className="font-medium">{item.label}</p>
                        <p className="text-xs text-gray-500">{item.description}</p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* User Profile in Sidebar */}
          <div className="p-4 border-t">
            <div className={`flex items-center space-x-3 ${sidebarOpen ? 'block' : 'hidden'} lg:flex`}>
              <Avatar>
                <AvatarFallback>
                  {user.username.substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{user.username}</p>
                <p className="text-xs text-gray-500 truncate">{user.email}</p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className={`w-full mt-3 ${sidebarOpen ? 'block' : 'hidden'} lg:block`}
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {/* Top Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16 py-4">
              <div className="flex items-center space-x-4">
                <Button
                  variant="ghost"
                  size="sm"
                  className="lg:hidden"
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                >
                  <Menu className="h-4 w-4" />
                </Button>
                <div>
                  <h2 className="text-lg font-medium text-gray-900">
                    {sidebarItems.find(item => item.id === activeSection)?.label || 'Dashboard'}
                  </h2>
                  <p className="text-sm text-gray-500">
                    {activeSection === 'analysis' && 'Analyze medical images'}
                    {activeSection === 'history' && 'View your past analyses'}
                    {activeSection === 'profile' && 'Manage your account details'}
                    {activeSection === 'settings' && 'Configure your preferences'}
                  </p>
                </div>
              </div>
              <Badge variant="secondary">
                Welcome back, {user.username}!
              </Badge>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 overflow-auto">
          {/* Analysis Section */}
          {activeSection === 'analysis' && (
            <div className="space-y-6">
              {/* Analysis Options */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Brain Analysis Card */}
                <Card className="hover:shadow-lg cursor-pointer transition-shadow"
                  onClick={() => handleStartAnalysis('brain')}>
                  <CardHeader>
                    <div className="flex items-center space-x-2">
                      <Brain className="h-6 w-6 text-blue-500" />
                      <div>
                        <CardTitle>Brain Tumor Detection</CardTitle>
                        <CardDescription>
                          Upload MRI scans for brain tumor detection
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Processing Time</span>
                        <span className="text-sm text-gray-600">~30 seconds</span>
                      </div>
                      <Button className="w-full" size="lg">
                        <Upload className="h-4 w-4 mr-2" />
                        Start Analysis
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Pneumonia Analysis Card */}
                <Card className="hover:shadow-lg cursor-pointer transition-shadow"
                  onClick={() => handleStartAnalysis('pneumonia')}>
                  <CardHeader>
                    <div className="flex items-center space-x-2">
                      <Heart className="h-6 w-6 text-red-500" />
                      <div>
                        <CardTitle>Pneumonia Detection</CardTitle>
                        <CardDescription>
                          Upload chest X-rays for pneumonia diagnosis
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Processing Time</span>
                        <span className="text-sm text-gray-600">~20 seconds</span>
                      </div>
                      <Button className="w-full" size="lg">
                        <Upload className="h-4 w-4 mr-2" />
                        Start Analysis
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Analytics Dashboard */}
              {stats.totalAnalyses > 0 && (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                    <BarChart3 className="h-5 w-5 mr-2 text-blue-500" />
                    Health Analytics
                  </h3>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Analysis Results Pie Chart */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Analysis Results Distribution</CardTitle>
                        <CardDescription>Overview of your scan results</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="h-64">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={getAnalyticsData().pieData}
                                cx="50%"
                                cy="50%"
                                innerRadius={40}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                              >
                                {getAnalyticsData().pieData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                              </Pie>
                              <Tooltip />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>
                        <div className="mt-4 space-y-2">
                          {getAnalyticsData().pieData.map((entry, index) => (
                            <div key={index} className="flex items-center justify-between text-sm">
                              <div className="flex items-center">
                                <div
                                  className="w-3 h-3 rounded-full mr-2"
                                  style={{ backgroundColor: entry.color }}
                                ></div>
                                <span>{entry.name}</span>
                              </div>
                              <span className="font-medium">{entry.value}</span>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>

                    {/* Monthly Trend Chart */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Analysis Trend</CardTitle>
                        <CardDescription>Your scanning activity over time</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="h-64">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={getAnalyticsData().monthlyData}>
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="month" />
                              <YAxis />
                              <Tooltip />
                              <Line
                                type="monotone"
                                dataKey="brain"
                                stroke="#3B82F6"
                                strokeWidth={2}
                                name="Brain Scans"
                              />
                              <Line
                                type="monotone"
                                dataKey="pneumonia"
                                stroke="#EF4444"
                                strokeWidth={2}
                                name="Chest X-rays"
                              />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              )}

              {/* Enhanced Stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-2">
                      <Activity className="h-6 w-6 text-blue-500" />
                      <div>
                        <p className="text-2xl font-bold">{stats.totalAnalyses}</p>
                        <p className="text-sm text-gray-600">Total Analyses</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-2">
                      <Brain className="h-6 w-6 text-blue-500" />
                      <div>
                        <p className="text-2xl font-bold">{stats.brainScans}</p>
                        <p className="text-sm text-gray-600">Brain Scans</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-2">
                      <Heart className="h-6 w-6 text-red-500" />
                      <div>
                        <p className="text-2xl font-bold">{stats.chestXrays}</p>
                        <p className="text-sm text-gray-600">Chest X-rays</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="h-6 w-6 text-green-500" />
                      <div>
                        <p className="text-2xl font-bold">
                          {stats.totalAnalyses - getAnalyticsData().brainPositive - getAnalyticsData().pneumoniaPositive}
                        </p>
                        <p className="text-sm text-gray-600">Normal Results</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Medical Recommendations Dropdown */}
              {getMedicalRecommendations().length > 0 && (
                <Card className="border-l-4 border-orange-500">
                  <CardHeader className="pb-3">
                    <div
                      className="flex items-center justify-between cursor-pointer"
                      onClick={() => setShowRecommendations(!showRecommendations)}
                    >
                      <div className="flex items-center">
                        <AlertTriangle className="h-5 w-5 mr-2 text-orange-500" />
                        <CardTitle className="text-lg">Doctor Recommendations</CardTitle>
                        <Badge variant="secondary" className="ml-2">
                          {getMedicalRecommendations().length}
                        </Badge>
                      </div>
                      {showRecommendations ? (
                        <ChevronUp className="h-5 w-5 text-gray-500" />
                      ) : (
                        <ChevronDown className="h-5 w-5 text-gray-500" />
                      )}
                    </div>
                    <CardDescription>
                      {showRecommendations ? 'Click to collapse recommendations' : 'Click to view personalized medical recommendations'}
                    </CardDescription>
                  </CardHeader>

                  {showRecommendations && (
                    <CardContent className="pt-0">
                      <div className="space-y-4">
                        {getMedicalRecommendations().map((rec, index) => {
                          const IconComponent = rec.icon;
                          return (
                            <Alert key={index} className={`${rec.bgColor} ${rec.borderColor} border-l-4`}>
                              <IconComponent className={`h-4 w-4 ${rec.color}`} />
                              <div className="ml-3">
                                <h4 className={`font-semibold ${rec.color}`}>{rec.title}</h4>
                                <AlertDescription className="mt-1 text-gray-700">
                                  {rec.message}
                                </AlertDescription>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className={`mt-2 ${rec.color} border-current hover:bg-current hover:text-white`}
                                >
                                  {rec.action}
                                </Button>
                              </div>
                            </Alert>
                          );
                        })}
                      </div>
                    </CardContent>
                  )}
                </Card>
              )}
            </div>
          )}

          {/* History Section */}
          {activeSection === 'history' && (
            <div className="space-y-6">
              {/* Filter Dropdowns with Refresh Button */}
              <div className="flex flex-col sm:flex-row gap-4">
                <Card className="flex-1">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Brain className="h-5 w-5 text-blue-500" />
                        <span className="font-medium">Brain Tumor</span>
                        <Badge>{brainHistory.length}</Badge>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={loadAnalysisHistory}
                          disabled={historyLoading}
                          title="Refresh history"
                        >
                          {historyLoading ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Activity className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setShowBrainHistory(!showBrainHistory);
                            if (!showBrainHistory) {
                              setTimeout(() => {
                                const brainSection = document.getElementById('brain-history-section');
                                if (brainSection) {
                                  brainSection.scrollIntoView({ behavior: 'smooth' });
                                }
                              }, 100);
                            }
                          }}
                        >
                          {showBrainHistory ? 'Hide History' : 'View History'}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="flex-1">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Heart className="h-5 w-5 text-red-500" />
                        <span className="font-medium">Pneumonia</span>
                        <Badge>{pneumoniaHistory.length}</Badge>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setShowPneumoniaHistory(!showPneumoniaHistory);
                          if (!showPneumoniaHistory) {
                            setTimeout(() => {
                              const pneumoniaSection = document.getElementById('pneumonia-history-section');
                              if (pneumoniaSection) {
                                pneumoniaSection.scrollIntoView({ behavior: 'smooth' });
                              }
                            }, 100);
                          }
                        }}
                      >
                        {showPneumoniaHistory ? 'Hide History' : 'View History'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {historyLoading ? (
                <Card>
                  <CardContent className="p-6 flex justify-center">
                    <div className="flex items-center space-x-2">
                      <Loader2 className="h-5 w-5 animate-spin" />
                      <span>Loading history...</span>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <>
                  {/* Brain Analysis History */}
                  {brainHistory.length > 0 && showBrainHistory && (
                    <Card id="brain-history-section">
                      <CardHeader>
                        <div className="flex items-center space-x-2">
                          <Brain className="h-5 w-5 text-blue-500" />
                          <span>Brain Tumor Analysis History</span>
                          <Badge>{brainHistory.length}</Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {brainHistory.map((analysis) => (
                            <Card key={analysis.id} className="overflow-hidden">
                              <div className="relative h-40 bg-gray-100">
                                {analysis.images.original_image_url ? (
                                  <img
                                    src={analysis.images.original_image_url}
                                    alt={`Brain scan ${analysis.id}`}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                      e.currentTarget.src = '/placeholder-brain.png';
                                    }}
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center">
                                    <Brain className="h-12 w-12 text-gray-400" />
                                  </div>
                                )}
                                <div className="absolute top-2 right-2">
                                  <Badge variant={analysis.tumor_detected ? "destructive" : "secondary"}>
                                    {analysis.tumor_detected ? "Tumor Detected" : "No Tumor"}
                                  </Badge>
                                </div>
                              </div>
                              <CardContent className="p-4">
                                <div className="space-y-2">
                                  <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600">Confidence:</span>
                                    <span className="text-sm font-medium">{analysis.confidence}%</span>
                                  </div>
                                  <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600">File:</span>
                                    <span className="text-xs text-gray-500 truncate max-w-24">
                                      {analysis.image_info?.filename || 'Unknown'}
                                    </span>
                                  </div>
                                  <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600">Date:</span>
                                    <span className="text-xs text-gray-500">
                                      {new Date(analysis.created_at).toLocaleDateString()}
                                    </span>
                                  </div>
                                  <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600">Size:</span>
                                    <span className="text-xs text-gray-500">
                                      {analysis.image_info?.size || 'Unknown'}
                                    </span>
                                  </div>

                                  {/* Additional Images */}
                                  {(analysis.images?.cropped_image_url || analysis.images?.processed_image_url) && (
                                    <div className="mt-2">
                                      <div className="flex space-x-2">
                                        {analysis.images?.cropped_image_url && (
                                          <Button
                                            variant="outline"
                                            size="sm"
                                            className="flex-1 text-xs"
                                            onClick={() => window.open(analysis.images.cropped_image_url, '_blank')}
                                          >
                                            <Eye className="h-3 w-3 mr-1" />
                                            Cropped
                                          </Button>
                                        )}
                                        {analysis.images?.processed_image_url && (
                                          <Button
                                            variant="outline"
                                            size="sm"
                                            className="flex-1 text-xs"
                                            onClick={() => window.open(analysis.images.processed_image_url, '_blank')}
                                          >
                                            <Eye className="h-3 w-3 mr-1" />
                                            Processed
                                          </Button>
                                        )}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Pneumonia Analysis History */}
                  {pneumoniaHistory.length > 0 && showPneumoniaHistory && (
                    <Card id="pneumonia-history-section">
                      <CardHeader>
                        <div className="flex items-center space-x-2">
                          <Heart className="h-5 w-5 text-red-500" />
                          <span>Pneumonia Detection History</span>
                          <Badge>{pneumoniaHistory.length}</Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {pneumoniaHistory.map((analysis) => (
                            <Card key={analysis.id} className="overflow-hidden">
                              <div className="relative h-40 bg-gray-100">
                                {analysis.images.original_image_url ? (
                                  <img
                                    src={analysis.images.original_image_url}
                                    alt={`Chest X-ray ${analysis.id}`}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                      e.currentTarget.src = '/placeholder-lung.png';
                                    }}
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center">
                                    <Heart className="h-12 w-12 text-gray-400" />
                                  </div>
                                )}
                                <div className="absolute top-2 right-2">
                                  <Badge variant={analysis.pneumonia_detected ? "destructive" : "secondary"}>
                                    {analysis.pneumonia_detected ? "Pneumonia" : "Normal"}
                                  </Badge>
                                </div>
                              </div>
                              <CardContent className="p-4">
                                <div className="space-y-2">
                                  <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600">Confidence:</span>
                                    <span className="text-sm font-medium">{analysis.confidence}%</span>
                                  </div>
                                  <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600">Result:</span>
                                    <span className="text-xs text-gray-500 truncate max-w-24">
                                      {analysis.prediction_label || 'Unknown'}
                                    </span>
                                  </div>
                                  <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600">File:</span>
                                    <span className="text-xs text-gray-500 truncate max-w-24">
                                      {analysis.image_info?.filename || 'Unknown'}
                                    </span>
                                  </div>
                                  <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600">Date:</span>
                                    <span className="text-xs text-gray-500">
                                      {new Date(analysis.created_at).toLocaleDateString()}
                                    </span>
                                  </div>
                                  <div className="flex items-center justify-between">
                                    <span className="text-sm text-gray-600">Size:</span>
                                    <span className="text-xs text-gray-500">
                                      {analysis.image_info?.size || 'Unknown'}
                                    </span>
                                  </div>

                                  {/* Additional Images */}
                                  {analysis.images?.processed_image_url && (
                                    <div className="mt-2">
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        className="w-full text-xs"
                                        onClick={() => window.open(analysis.images.processed_image_url, '_blank')}
                                      >
                                        <Eye className="h-3 w-3 mr-1" />
                                        View Processed Image
                                      </Button>
                                    </div>
                                  )}
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Empty State */}
                  {brainHistory.length === 0 && pneumoniaHistory.length === 0 && (
                    <Card>
                      <CardContent className="p-8 text-center">
                        <div className="space-y-4">
                          <History className="h-12 w-12 text-gray-400 mx-auto" />
                          <p className="text-gray-600 mb-2">No analyses yet</p>
                          <p className="text-sm text-gray-500 max-w-md mx-auto mb-4">
                            Start by uploading your medical images for analysis
                          </p>
                          <div className="flex justify-center space-x-4">
                            <Button onClick={() => handleStartAnalysis('brain')} variant="default">
                              <Brain className="h-4 w-4 mr-2" />
                              Brain Analysis
                            </Button>
                            <Button onClick={() => handleStartAnalysis('pneumonia')} variant="default">
                              <Heart className="h-4 w-4 mr-2" />
                              Pneumonia Detection
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </>
              )}
            </div>
          )}

          {/* Profile Section */}
          {activeSection === 'profile' && (
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <User className="h-5 w-5 text-blue-500" />
                  <CardTitle>Profile Information</CardTitle>
                </div>
                <CardDescription>
                  Your account details and settings
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Username</label>
                    <p className="mt-1 text-sm text-gray-900">{user.username}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Email</label>
                    <p className="mt-1 text-sm text-gray-900">{user.email}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Age</label>
                    <p className="mt-1 text-sm text-gray-900">{user.age} years</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Member Since</label>
                    <p className="mt-1 text-sm text-gray-900">
                      {new Date(user.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="pt-4">
                  <Button variant="outline">
                    <Settings className="h-4 w-4 mr-2" />
                    Edit Profile
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Settings Section */}
          {activeSection === 'settings' && (
            <Card>
              <CardHeader>
                <div className="flex items-center space-x-2">
                  <Settings className="h-5 w-5 text-blue-500" />
                  <CardTitle>Settings</CardTitle>
                </div>
                <CardDescription>
                  Configure your application preferences
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="border-t pt-4">
                  <h3 className="text-lg font-medium text-gray-900">Data & Privacy</h3>
                  <p className="text-sm text-gray-600">Manage your data and privacy settings</p>
                  <div className="mt-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Delete my account</span>
                      <Button variant="destructive" size="sm">Delete</Button>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Download my data</span>
                      <Button variant="outline" size="sm">Download</Button>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h3 className="text-lg font-medium text-gray-900">Notifications</h3>
                  <p className="text-sm text-gray-600">Manage your notification preferences</p>
                  <div className="mt-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Analysis completion alerts</span>
                      <Button variant="outline" size="sm">Configure</Button>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Email notifications</span>
                      <Button variant="outline" size="sm">Configure</Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </main>
      </div>

      {/* Server Warmup Modal */}
      <ServerWarmupModal
        isOpen={showWarmupModal}
        onClose={handleWarmupClose}
        onComplete={handleWarmupComplete}
        analysisType={selectedAnalysisType}
        context="dashboard"
      />
    </div>
  );
};

export default Dashboard;