import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, CheckCircle, AlertCircle, Server, Brain, Heart } from "lucide-react";
import { serverAPI } from "@/services/api";

interface ServerWarmupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
  analysisType?: 'brain' | 'pneumonia';
  context?: 'homepage' | 'dashboard';
}

const ServerWarmupModal: React.FC<ServerWarmupModalProps> = ({
  isOpen,
  onClose,
  onComplete,
  analysisType = 'brain',
  context = 'dashboard'
}) => {
  const [warmupStage, setWarmupStage] = useState<'starting' | 'warming' | 'loading-models' | 'complete' | 'error'>('starting');
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      startWarmup();
    }
  }, [isOpen]);

  const startWarmup = async () => {
    let progressInterval: NodeJS.Timeout;
    
    try {
      setWarmupStage('starting');
      setProgress(10);
      setStatusMessage(content.stages.starting);
      setError('');

      // Simulate progress for better UX
      progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev < 85) return prev + 3; // Slower progress to give server more time
          return prev;
        });
      }, 300); // Slower interval

      // Stage 1: Initial connection
      setWarmupStage('warming');
      setStatusMessage(content.stages.warming);
      
      await new Promise(resolve => setTimeout(resolve, 1500)); // Give more time
      
      // Stage 2: Server warmup with better error handling
      setStatusMessage(content.stages['loading-models']);
      
      let warmupResult;
      let attempts = 0;
      const maxAttempts = 3;
      
      while (attempts < maxAttempts) {
        try {
          console.log(`🔄 Warmup attempt ${attempts + 1}/${maxAttempts}`);
          warmupResult = await serverAPI.warmup();
          break; // Success, exit retry loop
        } catch (attemptError: any) {
          attempts++;
          console.error(`❌ Warmup attempt ${attempts} failed:`, attemptError);
          
          if (attempts < maxAttempts) {
            setStatusMessage(`Retrying connection... (${attempts}/${maxAttempts})`);
            await new Promise(resolve => setTimeout(resolve, 2000)); // Wait before retry
          } else {
            throw attemptError; // Final attempt failed
          }
        }
      }
      
      clearInterval(progressInterval);
      
      // Stage 3: Models loaded
      setWarmupStage('loading-models');
      setProgress(95);
      
      // Handle different warmup results
      if (warmupResult) {
        const isFullyWarmed = warmupResult.status === 'warmed_up';
        const isPartiallyWarmed = warmupResult.status === 'partial_warmup';
        
        if (isFullyWarmed || isPartiallyWarmed) {
          setStatusMessage(
            warmupResult.models_loaded 
              ? content.stages.complete
              : 'Server ready, models will load on first analysis'
          );
          
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          // Complete
          setWarmupStage('complete');
          setProgress(100);
          setStatusMessage(content.stages.complete);
          
          // Auto-proceed immediately after showing success
          setTimeout(() => {
            onComplete();
          }, 800);
        } else {
          throw new Error(warmupResult.message || 'Server warmup incomplete');
        }
      } else {
        throw new Error('No response from server');
      }
      
    } catch (error: any) {
      if (progressInterval) {
        clearInterval(progressInterval);
      }
      
      console.error('🚨 Warmup failed completely:', error);
      setWarmupStage('error');
      
      // Provide user-friendly error messages
      let userMessage = 'Failed to warm up server';
      if (error.message.includes('timeout')) {
        userMessage = 'Server is taking too long to respond. This may be due to high traffic or server maintenance.';
      } else if (error.message.includes('Failed to fetch')) {
        userMessage = 'Cannot connect to server. Please check your internet connection.';
      } else if (error.message.includes('NetworkError')) {
        userMessage = 'Network error occurred. Please try again.';
      }
      
      setError(userMessage);
      setStatusMessage(content.stages.error);
      setProgress(0); // Reset progress on error
    }
  };

  const getStageIcon = () => {
    switch (warmupStage) {
      case 'starting':
      case 'warming':
      case 'loading-models':
        return <Loader2 className="h-6 w-6 animate-spin text-blue-500" />;
      case 'complete':
        return <CheckCircle className="h-6 w-6 text-green-500" />;
      case 'error':
        return <AlertCircle className="h-6 w-6 text-red-500" />;
      default:
        return <Server className="h-6 w-6 text-gray-500" />;
    }
  };

  const getAnalysisIcon = () => {
    if (context === 'homepage') {
      return <Server className="h-5 w-5 text-purple-500" />;
    }
    return analysisType === 'brain' 
      ? <Brain className="h-5 w-5 text-blue-500" />
      : <Heart className="h-5 w-5 text-red-500" />;
  };

  const getContextualContent = () => {
    if (context === 'homepage') {
      return {
        title: 'Preparing DualScan.ai Platform',
        description: 'Starting up the AI-powered medical imaging platform',
        stages: {
          starting: 'Connecting to DualScan.ai servers...',
          warming: 'Waking up the medical AI platform...',
          'loading-models': 'Initializing dual-analysis system...',
          complete: 'Platform is ready for medical analysis!',
          error: 'Connection failed. Please check your internet and try again.'
        },
        statusMessages: {
          starting: '🚀 Establishing secure connection to medical servers...',
          warming: '⚡ Platform is starting up from sleep mode...',
          'loading-models': '🧠 Preparing AI models for brain and pneumonia analysis...',
          complete: '✅ Ready for secure medical image analysis!',
          error: '❌ Unable to connect to medical platform.'
        }
      };
    } else {
      // Dashboard context - specific to analysis type
      const isBrein = analysisType === 'brain';
      return {
        title: `Preparing ${isBrein ? 'Brain Tumor' : 'Pneumonia'} Analysis`,
        description: `Starting up AI models for ${isBrein ? 'brain MRI' : 'chest X-ray'} analysis`,
        stages: {
          starting: `Initializing ${isBrein ? 'brain tumor detection' : 'pneumonia detection'} system...`,
          warming: `Loading ${isBrein ? 'neurological AI' : 'pulmonary AI'} models...`,
          'loading-models': `Preparing ${isBrein ? 'MRI analysis' : 'X-ray analysis'} algorithms...`,
          complete: `${isBrein ? 'Brain tumor detection' : 'Pneumonia detection'} system ready!`,
          error: `Failed to load ${isBrein ? 'brain analysis' : 'pneumonia detection'} models.`
        },
        statusMessages: {
          starting: `🧠 Loading ${isBrein ? 'neurological' : 'pulmonary'} AI models...`,
          warming: `⚡ ${isBrein ? 'Brain tumor detection' : 'Pneumonia detection'} system starting...`,
          'loading-models': `🎯 Calibrating ${isBrein ? 'MRI analysis' : 'chest X-ray'} algorithms...`,
          complete: `✅ Ready for ${isBrein ? 'brain scan' : 'chest X-ray'} analysis!`,
          error: `❌ ${isBrein ? 'Brain analysis' : 'Pneumonia detection'} system unavailable.`
        }
      };
    }
  };

  const content = getContextualContent();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center space-x-2 mb-2">
            {getAnalysisIcon()}
            <CardTitle className="text-xl">
              {content.title}
            </CardTitle>
          </div>
          <CardDescription>
            {content.description}
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Progress Section */}
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              {getStageIcon()}
              <div className="flex-1">
                <p className="text-sm font-medium">
                  {statusMessage || content.stages[warmupStage]}
                </p>
                {error && (
                  <p className="text-xs text-red-500 mt-1">{error}</p>
                )}
              </div>
            </div>
            
            {/* Progress Bar */}
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className={`h-2 rounded-full transition-all duration-300 ${
                  warmupStage === 'error' ? 'bg-red-500' : 
                  warmupStage === 'complete' ? 'bg-green-500' : 'bg-blue-500'
                }`}
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            
            <p className="text-xs text-gray-500 text-center">
              {progress}% complete
            </p>
          </div>

          {/* Status Messages */}
          <div className="bg-gray-50 rounded-lg p-3 text-xs text-gray-600">
            <p>{content.statusMessages[warmupStage]}</p>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-2">
            {warmupStage === 'error' && (
              <>
                <Button 
                  variant="outline" 
                  onClick={onClose}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button 
                  onClick={startWarmup}
                  className="flex-1"
                >
                  Retry
                </Button>
              </>
            )}
            

            
            {(warmupStage === 'starting' || warmupStage === 'warming' || warmupStage === 'loading-models') && (
              <Button 
                variant="outline" 
                onClick={onClose}
                className="w-full"
              >
                Cancel
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ServerWarmupModal;