import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { 
  Brain, 
  Heart, 
  Upload, 
  ArrowLeft, 
  CheckCircle, 
  AlertCircle,
  Loader2,
  Download,
  Eye
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { brainAPI, pneumoniaAPI, authUtils } from "@/services/api";

const Analysis = () => {
  const { type } = useParams<{ type: 'brain' | 'pneumonia' }>();
  const navigate = useNavigate();
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [error, setError] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    // Check if user is authenticated
    if (!authUtils.isAuthenticated()) {
      navigate("/login");
      return;
    }

    // Validate analysis type
    if (!type || (type !== 'brain' && type !== 'pneumonia')) {
      navigate("/dashboard");
      return;
    }
  }, [type, navigate]);

  const handleFileSelect = (file: File) => {
    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/bmp', 'image/tiff'];
    if (!validTypes.includes(file.type)) {
      setError("Please select a valid image file (JPEG, PNG, BMP, or TIFF)");
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError("File size must be less than 10MB");
      return;
    }

    setSelectedFile(file);
    setError("");
    setAnalysisResult(null);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      setError("Please select a file first");
      return;
    }

    setIsAnalyzing(true);
    setError("");
    setUploadProgress(0);

    try {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      let result;
      if (type === 'brain') {
        result = await brainAPI.analyze(selectedFile);
      } else {
        result = await pneumoniaAPI.analyze(selectedFile);
      }

      clearInterval(progressInterval);
      setUploadProgress(100);

      setAnalysisResult(result);
      
      toast({
        title: "Analysis Complete",
        description: "Your medical image has been successfully analyzed.",
      });

    } catch (error: any) {
      setError(error.message || "Analysis failed. Please try again.");
      toast({
        title: "Analysis Failed",
        description: error.message || "Please try again with a different image.",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
      setUploadProgress(0);
    }
  };

  const getAnalysisConfig = () => {
    if (type === 'brain') {
      return {
        title: "Brain Tumor Analysis",
        description: "Upload an MRI scan for brain tumor detection",
        icon: Brain,
        color: "text-blue-600",
        bgColor: "bg-blue-50",
        acceptedFormats: "MRI scans (JPEG, PNG, BMP, TIFF)",
        modelInfo: null
      };
    } else {
      return {
        title: "Pneumonia Detection",
        description: "Upload a chest X-ray for pneumonia diagnosis",
        icon: Heart,
        color: "text-green-600",
        bgColor: "bg-green-50",
        acceptedFormats: "Chest X-rays (JPEG, PNG, BMP, TIFF)",
        modelInfo: null
      };
    }
  };

  const config = getAnalysisConfig();
  const IconComponent = config.icon;

  if (!type) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            {/* Back Button - Left Corner */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate("/dashboard")}
              className="flex items-center space-x-2 hover:bg-gray-50"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Dashboard</span>
            </Button>
            
            {/* Title Section - Center */}
            <div className="flex items-center space-x-3">
              <IconComponent className={`h-8 w-8 ${config.color}`} />
              <div className="text-center">
                <h1 className="text-2xl font-bold text-gray-900">{config.title}</h1>
                <p className="text-sm text-gray-600">{config.description}</p>
              </div>
            </div>
            
            {/* Empty space for balance */}
            <div className="w-32"></div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upload Section */}
          <div>
            <Card className="h-fit">
              <CardHeader>
                <CardTitle>Upload Medical Image</CardTitle>
                <CardDescription>
                  {config.acceptedFormats} • Max file size: 10MB
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                {/* File Upload Area */}
                <div
                  className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
                    dragActive
                      ? "border-primary bg-primary/5"
                      : "border-gray-300 hover:border-gray-400"
                  }`}
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                >
                  {selectedFile ? (
                    <div className="space-y-4">
                      <div className={`w-20 h-20 ${config.bgColor} rounded-full flex items-center justify-center mx-auto`}>
                        <IconComponent className={`h-10 w-10 ${config.color}`} />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 text-lg">{selectedFile.name}</p>
                        <p className="text-sm text-gray-500">
                          {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedFile(null)}
                      >
                        Remove File
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      <Upload className="h-16 w-16 text-gray-400 mx-auto" />
                      <div>
                        <p className="text-xl font-medium text-gray-900">
                          Drop your image here, or{" "}
                          <label className="text-primary cursor-pointer hover:underline">
                            browse
                            <input
                              type="file"
                              className="hidden"
                              accept="image/*"
                              onChange={handleFileInput}
                            />
                          </label>
                        </p>
                        <p className="text-sm text-gray-500 mt-3">
                          {config.acceptedFormats}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Upload Progress */}
                {isAnalyzing && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">Analyzing image...</span>
                      <span className="font-bold">{uploadProgress}%</span>
                    </div>
                    <Progress value={uploadProgress} className="h-2" />
                  </div>
                )}

                {/* Analyze Button */}
                <Button
                  onClick={handleAnalyze}
                  disabled={!selectedFile || isAnalyzing}
                  className="w-full"
                  size="lg"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <IconComponent className="mr-2 h-5 w-5" />
                      Start Analysis
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Analysis Result */}
          <div>
            {analysisResult ? (
              <Card className="h-fit">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <CheckCircle className="h-6 w-6 text-green-600" />
                    <span>Analysis Result</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {type === 'brain' ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <span className="font-medium text-lg">Tumor Detected:</span>
                        <span className={`font-bold text-lg ${
                          analysisResult.prediction?.tumor_detected 
                            ? 'text-red-600' 
                            : 'text-green-600'
                        }`}>
                          {analysisResult.prediction?.tumor_detected ? 'Yes' : 'No'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <span className="font-medium text-lg">Confidence:</span>
                        <span className="font-bold text-lg text-blue-600">
                          {analysisResult.prediction?.confidence?.toFixed(1)}%
                        </span>
                      </div>
                      {analysisResult.prediction?.message && (
                        <div className="p-4 bg-blue-50 rounded-lg">
                          <p className="text-sm text-gray-700 leading-relaxed">
                            {analysisResult.prediction.message}
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <span className="font-medium text-lg">Pneumonia:</span>
                        <span className={`font-bold text-lg ${
                          analysisResult.prediction?.pneumonia_detected 
                            ? 'text-red-600' 
                            : 'text-green-600'
                        }`}>
                          {analysisResult.prediction?.pneumonia_detected ? 'Detected' : 'Not Detected'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <span className="font-medium text-lg">Confidence:</span>
                        <span className="font-bold text-lg text-blue-600">
                          {analysisResult.prediction?.confidence?.toFixed(1)}%
                        </span>
                      </div>
                      {analysisResult.prediction?.message && (
                        <div className="p-4 bg-blue-50 rounded-lg">
                          <p className="text-sm text-gray-700 leading-relaxed">
                            {analysisResult.prediction.message}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                  
                  {analysisResult.analysis_id && (
                    <div className="pt-4 border-t">
                      <p className="text-xs text-gray-500">
                        Analysis ID: {analysisResult.analysis_id}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card className="h-fit">
                <CardContent className="p-12 text-center">
                  <div className="space-y-4">
                    <div className={`w-20 h-20 ${config.bgColor} rounded-full flex items-center justify-center mx-auto`}>
                      <IconComponent className={`h-10 w-10 ${config.color}`} />
                    </div>
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 mb-2">Ready for Analysis</h3>
                      <p className="text-sm text-gray-500">
                        Upload your {type === 'brain' ? 'MRI scan' : 'chest X-ray'} to get started with AI-powered medical image analysis.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Analysis;