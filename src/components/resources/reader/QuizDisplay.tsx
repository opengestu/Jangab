
import React, { useState } from "react";
import { Button } from "@/components/ui/button";

interface QuizQuestion {
  id: string;
  question: string;
  type: 'multiple-choice' | 'text';
  options?: string[];
  correctAnswer?: string;
  explanation?: string;
}

interface QuizDisplayProps {
  title: string;
  questions: QuizQuestion[];
  onComplete?: (score: number, total: number) => void;
}

export function QuizDisplay({ title, questions, onComplete }: QuizDisplayProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);

  const handleAnswerChange = (questionId: string, answer: string) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const nextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const calculateResults = () => {
    let calculatedScore = 0;
    const results: string[] = [];

    questions.forEach((question, index) => {
      const userAnswer = answers[question.id];
      
      if (question.type === 'multiple-choice' && question.correctAnswer) {
        if (userAnswer === question.correctAnswer) {
          calculatedScore++;
          results.push(`${index + 1}. Correct ${question.explanation ? `: ${question.explanation}` : ''}`);
        } else {
          results.push(`${index + 1}. Incorrect ${question.explanation ? `: ${question.explanation}` : ''}`);
        }
      } else if (question.type === 'text') {
        results.push(`${index + 1}. Votre réponse : ${userAnswer || "Non répondu"}`);
        if (question.explanation) {
          results.push(`Exemple attendu : ${question.explanation}`);
        }
      }
    });

    setScore(calculatedScore);
    setShowResults(true);
    onComplete?.(calculatedScore, questions.filter(q => q.correctAnswer).length);
  };

  const resetQuiz = () => {
    setCurrentQuestion(0);
    setAnswers({});
    setShowResults(false);
    setScore(0);
  };

  if (showResults) {
    return (
      <div className="max-w-2xl mx-auto bg-gradient-to-b from-white to-slate-100 p-8 rounded-2xl shadow-xl" style={{fontFamily: "'Roboto', sans-serif"}}>
        <h1 className="text-3xl font-bold text-center text-slate-800 mb-6">{title}</h1>
        
        <div className="bg-green-50 border-2 border-green-400 rounded-xl p-6 text-center">
          <h2 className="text-xl font-semibold text-green-700 mb-4">Vos résultats :</h2>
          
          {questions.map((question, index) => {
            const userAnswer = answers[question.id];
            const isCorrect = question.type === 'multiple-choice' && userAnswer === question.correctAnswer;
            
            return (
              <div key={question.id} className="mb-4 text-left">
                <p className={`font-medium ${isCorrect ? 'text-green-600' : 'text-red-600'}`}>
                  {index + 1}. {question.type === 'multiple-choice' ? (isCorrect ? 'Correct' : 'Incorrect') : 'Votre réponse'} 
                  {question.explanation && `: ${question.explanation}`}
                </p>
                {question.type === 'text' && (
                  <p className="text-gray-700 ml-4">"{userAnswer || "Non répondu"}"</p>
                )}
              </div>
            );
          })}
          
          <h3 className="text-2xl font-bold text-green-800 mt-6">
            Score final : {score} sur {questions.filter(q => q.correctAnswer).length}
          </h3>
          
          <button 
            onClick={resetQuiz}
            className="mt-6 w-full bg-blue-600 hover:bg-blue-700 text-white text-xl py-4 px-8 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-200 font-medium"
          >
            Recommencer le Quiz
          </button>
        </div>
      </div>
    );
  }

  const question = questions[currentQuestion];

  return (
    <div className="max-w-2xl mx-auto bg-gradient-to-b from-white to-slate-100 p-8 rounded-2xl shadow-xl" style={{fontFamily: "'Roboto', sans-serif", backgroundColor: '#edf2f7', minHeight: '100vh', padding: '20px'}}>
      <div className="quiz-container bg-gradient-to-b from-white to-slate-100 p-8 rounded-2xl shadow-xl">
        <h1 className="text-3xl font-bold text-center text-slate-800 mb-6">{title}</h1>
        
        <div className="question-container">
          <h2 className="text-xl font-medium mb-4 text-slate-600">
            {currentQuestion + 1}. {question.question}
          </h2>
          
          {question.type === 'multiple-choice' && question.options ? (
            <ul className="space-y-3 mb-6 list-none p-0">
              {question.options.map((option, index) => {
                const optionValue = String.fromCharCode(97 + index); // a, b, c, etc.
                return (
                  <li key={index} className="flex items-center my-3">
                    <label className="flex items-center cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-all duration-200 w-full">
                      <input
                        type="radio"
                        name={question.id}
                        value={optionValue}
                        checked={answers[question.id] === optionValue}
                        onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                        className="mr-3 w-4 h-4 text-blue-600"
                      />
                      <span className="text-slate-700">
                        {optionValue}) {option}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          ) : (
            <textarea
              value={answers[question.id] || ''}
              onChange={(e) => handleAnswerChange(question.id, e.target.value)}
              rows={4}
              placeholder="Votre réponse..."
              className="w-full border-2 border-slate-300 rounded-xl p-3 text-base resize-none transition-all duration-300 focus:border-blue-500 focus:outline-none focus:ring-0 mb-6"
            />
          )}
          
          <button
            onClick={currentQuestion === questions.length - 1 ? calculateResults : nextQuestion}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xl py-4 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-200 font-medium border-none cursor-pointer"
          >
            {currentQuestion === questions.length - 1 ? 'Voir le Résultat' : 'Suivant'}
          </button>
        </div>
      </div>
    </div>
  );
}
