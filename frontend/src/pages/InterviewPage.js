import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { questionAPI, responseAPI } from '../services/api';
import { FaPlay, FaSpinner } from 'react-icons/fa';

const InterviewPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: Setup, 2: Interview
  const [config, setConfig] = useState({
    jobRole: 'Software Engineer',
    category: 'Technical',
    difficulty: 'Medium',
    numberOfQuestions: 5,
  });
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const jobRoles = [
    'Software Engineer',
    'Frontend Developer',
    'Backend Developer',
    'Full Stack Developer',
    'Data Scientist',
    'DevOps Engineer',
    'Product Manager',
  ];

  const categories = ['Technical', 'Behavioral', 'HR', 'Problem Solving', 'Communication', 'Leadership'];
  const difficulties = ['Easy', 'Medium', 'Hard'];

  const handleConfigChange = (field, value) => {
    setConfig({ ...config, [field]: value });
  };

  const handleStartInterview = async () => {
    setLoading(true);
    try {
      // Fetch questions based on config
      const response = await questionAPI.getQuestions({
        jobRole: config.jobRole,
        category: config.category,
        difficulty: config.difficulty,
        limit: config.numberOfQuestions,
      });

      if (response.data.data.questions.length === 0) {
        toast.error('No questions available for this configuration. Try generating new questions.');
        setLoading(false);
        return;
      }

      setQuestions(response.data.data.questions);
      setCurrentQuestionIndex(0);
      setAnswers({});
      setStep(2);
    } catch (error) {
      toast.error('Failed to load questions');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (e) => {
    setAnswers({
      ...answers,
      [currentQuestionIndex]: e.target.value,
    });
  };

  const handleNextQuestion = () => {
    if (!answers[currentQuestionIndex]) {
      toast.error('Please provide an answer before moving to the next question');
      return;
    }

    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmitInterview = async () => {
    if (!answers[currentQuestionIndex]) {
      toast.error('Please provide an answer for the last question');
      return;
    }

    setSubmitting(true);
    try {
      // Submit all answers
      const responses = [];
      for (let i = 0; i < questions.length; i++) {
        if (answers[i]) {
          const res = await responseAPI.submitAnswer({
            questionId: questions[i]._id,
            answer: answers[i],
            answerDuration: 0,
          });
          responses.push(res.data.data.response);
        }
      }

      toast.success('Interview submitted successfully! Your responses are being evaluated.');
      navigate('/dashboard');
    } catch (error) {
      toast.error('Failed to submit interview');
    } finally {
      setSubmitting(false);
    }
  };

  if (step === 1) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-2xl">
        <h1 className="text-4xl font-bold mb-8">Start Interview Practice</h1>

        <div className="bg-white rounded-lg shadow-md p-8 space-y-6">
          {/* Job Role */}
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Target Job Role</label>
            <select
              value={config.jobRole}
              onChange={(e) => handleConfigChange('jobRole', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              {jobRoles.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>

          {/* Category */}
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Question Category</label>
            <select
              value={config.category}
              onChange={(e) => handleConfigChange('category', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Difficulty */}
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Difficulty Level</label>
            <select
              value={config.difficulty}
              onChange={(e) => handleConfigChange('difficulty', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              {difficulties.map((diff) => (
                <option key={diff} value={diff}>
                  {diff}
                </option>
              ))}
            </select>
          </div>

          {/* Number of Questions */}
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Number of Questions</label>
            <input
              type="number"
              min="1"
              max="10"
              value={config.numberOfQuestions}
              onChange={(e) => handleConfigChange('numberOfQuestions', parseInt(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          {/* Start Button */}
          <button
            onClick={handleStartInterview}
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <FaSpinner className="animate-spin" />
                Loading Questions...
              </>
            ) : (
              <>
                <FaPlay />
                Start Interview
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between mb-2">
          <span className="font-semibold">Question {currentQuestionIndex + 1} of {questions.length}</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="w-full bg-gray-300 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* Question */}
      <div className="bg-white rounded-lg shadow-md p-8 mb-8">
        <h2 className="text-2xl font-bold mb-4">{currentQuestion.title}</h2>
        <p className="text-gray-700 mb-6">{currentQuestion.description}</p>

        {currentQuestion.expectedKeyPoints && (
          <div className="bg-blue-50 p-4 rounded mb-6">
            <h3 className="font-semibold text-blue-900 mb-2">Key Points to Cover:</h3>
            <ul className="list-disc list-inside text-blue-800">
              {currentQuestion.expectedKeyPoints.map((point, index) => (
                <li key={index}>{point}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Answer Textarea */}
        <textarea
          value={answers[currentQuestionIndex] || ''}
          onChange={handleAnswerChange}
          placeholder="Type your answer here..."
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 h-32"
        ></textarea>
      </div>

      {/* Navigation Buttons */}
      <div className="flex gap-4 justify-between">
        <button
          onClick={handlePreviousQuestion}
          disabled={currentQuestionIndex === 0}
          className="px-6 py-2 border border-gray-300 rounded-lg font-semibold hover:bg-gray-50 disabled:opacity-50"
        >
          Previous
        </button>

        {currentQuestionIndex < questions.length - 1 ? (
          <button
            onClick={handleNextQuestion}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"
          >
            Next
          </button>
        ) : (
          <button
            onClick={handleSubmitInterview}
            disabled={submitting}
            className="px-6 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50"
          >
            {submitting ? 'Submitting...' : 'Submit Interview'}
          </button>
        )}
      </div>
    </div>
  );
};

export default InterviewPage;
