import { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { 
  Mic, 
  MicOff, 
  Send, 
  SkipForward, 
  Volume2, 
  VolumeX,
  User,
  Bot,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function InterviewSession() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [response, setResponse] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  const totalQuestions = 5;
  const progress = ((currentQuestion + 1) / totalQuestions) * 100;

  // Mock question for demo
  const currentQuestionText = "Tell me about yourself and your experience as a software engineer. What projects are you most proud of?";

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
        {/* Progress bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              Question {currentQuestion + 1} of {totalQuestions}
            </span>
            <span className="flex items-center gap-1 text-muted-foreground">
              <Clock className="w-4 h-4" />
              12:34
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Interview container */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* AI Interviewer */}
          <Card className="interview-container">
            <CardContent className="p-6">
              <div className="flex flex-col items-center text-center">
                {/* Avatar */}
                <div 
                  className={cn(
                    "avatar-container w-32 h-32 flex items-center justify-center mb-6",
                    isSpeaking && "animate-avatar-speaking"
                  )}
                >
                  <Bot className="w-16 h-16 text-primary" />
                </div>
                
                <h3 className="font-semibold text-lg mb-2">AI Interviewer</h3>
                
                {/* Question */}
                <div className="bg-card rounded-lg p-4 border mt-4 text-left">
                  <p className="text-sm text-muted-foreground mb-2">Current Question:</p>
                  <p className="font-medium">{currentQuestionText}</p>
                </div>

                {/* Audio controls */}
                <div className="flex items-center gap-4 mt-6">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setIsMuted(!isMuted)}
                  >
                    {isMuted ? (
                      <VolumeX className="w-4 h-4" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setIsSpeaking(true)}
                  >
                    Repeat Question
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* User response area */}
          <Card>
            <CardContent className="p-6 space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">Your Response</h3>
                  <p className="text-sm text-muted-foreground">
                    Speak or type your answer
                  </p>
                </div>
              </div>

              {/* Voice recording */}
              <div className="flex flex-col items-center gap-4 py-6 bg-muted/50 rounded-lg">
                <Button
                  size="lg"
                  variant={isRecording ? "destructive" : "default"}
                  className="w-16 h-16 rounded-full"
                  onClick={() => setIsRecording(!isRecording)}
                >
                  {isRecording ? (
                    <MicOff className="w-6 h-6" />
                  ) : (
                    <Mic className="w-6 h-6" />
                  )}
                </Button>
                <p className="text-sm text-muted-foreground">
                  {isRecording ? "Recording... Click to stop" : "Click to start recording"}
                </p>
              </div>

              <div className="relative">
                <div className="absolute inset-x-0 top-0 h-px bg-border" />
                <p className="text-center text-sm text-muted-foreground py-2 bg-card relative -top-3">
                  or type your response
                </p>
              </div>

              {/* Text input */}
              <Textarea
                placeholder="Type your response here..."
                className="min-h-[120px] resize-none"
                value={response}
                onChange={(e) => setResponse(e.target.value)}
              />

              {/* Action buttons */}
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1 gap-2"
                  onClick={() => {
                    setCurrentQuestion((prev) => Math.min(prev + 1, totalQuestions - 1));
                    setResponse("");
                  }}
                >
                  <SkipForward className="w-4 h-4" />
                  Skip
                </Button>
                <Button
                  className="flex-1 gap-2"
                  disabled={!response.trim()}
                  onClick={() => {
                    setCurrentQuestion((prev) => Math.min(prev + 1, totalQuestions - 1));
                    setResponse("");
                  }}
                >
                  <Send className="w-4 h-4" />
                  Submit Answer
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tips */}
        <Card className="border-primary/20 bg-accent/30">
          <CardContent className="py-4">
            <p className="text-sm text-muted-foreground">
              <strong className="text-foreground">Tip:</strong> Use the STAR method (Situation, Task, Action, Result) 
              for behavioral questions to structure your responses effectively.
            </p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
