import React, { useState } from 'react';
import { ChevronRight, DollarSign, PieChart, Target, Camera, Mic, TrendingUp } from 'lucide-react';

interface OnboardingScreenProps {
  onComplete: () => void;
}

const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    {
      title: "Welcome to ExpenseTracker",
      subtitle: "Your smart financial companion",
      description: "Take control of your finances with AI-powered expense tracking, receipt scanning, and personalized insights.",
      icon: DollarSign,
      gradient: "from-blue-500 to-purple-600",
    },
    {
      title: "Smart Categorization",
      subtitle: "AI learns your spending habits",
      description: "Our machine learning engine automatically categorizes your expenses, saving you time and providing better insights.",
      icon: PieChart,
      gradient: "from-green-500 to-teal-600",
    },
    {
      title: "Scan Receipts Instantly",
      subtitle: "No more manual data entry",
      description: "Simply take a photo of your receipt and let our OCR technology extract all the details automatically.",
      icon: Camera,
      gradient: "from-orange-500 to-pink-600",
    },
    {
      title: "Voice Input",
      subtitle: "Add expenses hands-free",
      description: "Just speak your expense details and we'll handle the rest. Perfect for when you're on the go.",
      icon: Mic,
      gradient: "from-purple-500 to-indigo-600",
    },
    {
      title: "Goals & Achievements",
      subtitle: "Gamify your savings",
      description: "Set savings goals, track streaks, and unlock achievements to make budgeting fun and rewarding.",
      icon: Target,
      gradient: "from-red-500 to-orange-600",
    },
    {
      title: "Analytics & Insights",
      subtitle: "Understand your spending",
      description: "Get detailed analytics, spending trends, and personalized recommendations to improve your financial health.",
      icon: TrendingUp,
      gradient: "from-cyan-500 to-blue-600",
    },
  ];

  const currentStepData = steps[currentStep];
  const Icon = currentStepData.icon;

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center p-6">
        <div className="flex space-x-2">
          {steps.map((_, index) => (
            <div
              key={index}
              className={`w-2 h-2 rounded-full transition-colors ${
                index <= currentStep ? 'bg-primary-500' : 'bg-gray-300'
              }`}
            />
          ))}
        </div>
        <button
          onClick={handleSkip}
          className="text-gray-500 hover:text-gray-700 font-medium"
        >
          Skip
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-6">
        <div className="text-center max-w-md">
          {/* Icon */}
          <div className={`w-24 h-24 rounded-3xl bg-gradient-to-r ${currentStepData.gradient} flex items-center justify-center mx-auto mb-8 shadow-lg`}>
            <Icon className="w-12 h-12 text-white" />
          </div>

          {/* Title */}
          <h1 className="text-3xl font-bold text-gray-900 mb-3">
            {currentStepData.title}
          </h1>

          {/* Subtitle */}
          <p className="text-xl text-primary-600 font-semibold mb-4">
            {currentStepData.subtitle}
          </p>

          {/* Description */}
          <p className="text-gray-600 text-lg leading-relaxed mb-12">
            {currentStepData.description}
          </p>

          {/* Navigation */}
          <div className="flex flex-col space-y-4">
            <button
              onClick={handleNext}
              className="bg-gradient-to-r from-primary-500 to-accent-500 text-white py-4 px-8 rounded-2xl font-semibold text-lg hover:from-primary-600 hover:to-accent-600 transition-all shadow-lg flex items-center justify-center"
            >
              {currentStep < steps.length - 1 ? (
                <>
                  Next
                  <ChevronRight className="w-5 h-5 ml-2" />
                </>
              ) : (
                'Get Started'
              )}
            </button>

            {currentStep > 0 && (
              <button
                onClick={() => setCurrentStep(currentStep - 1)}
                className="text-gray-500 hover:text-gray-700 font-medium"
              >
                Back
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Step indicator */}
      <div className="p-6 text-center">
        <p className="text-gray-500">
          {currentStep + 1} of {steps.length}
        </p>
      </div>
    </div>
  );
};

export default OnboardingScreen;
