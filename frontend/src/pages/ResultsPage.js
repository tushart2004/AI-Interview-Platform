import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { responseAPI } from '../services/api';

const ResultsPage = () => {
  const { sessionId } = useParams();
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const response = await responseAPI.getUserResponses({ limit: 100 });
        setResponses(response.data.data.responses);
        setLoading(false);
      } catch (error) {
        toast.error('Failed to load results');
        setLoading(false);
      }
    };

    fetchResults();
  }, []);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <p>Loading results...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <h1 className="text-4xl font-bold mb-8">Interview Results</h1>

      <div className="space-y-6">
        {responses.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <p className="text-gray-600">No interview results found yet.</p>
          </div>
        ) : (
          responses.map((response, index) => (
            <div key={response._id} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold">Question {index + 1}</h3>
                  <p className="text-gray-600">{response.questionId?.title}</p>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold text-blue-600">{response.score || '-'}</p>
                  <p className="text-gray-600 text-sm">Score</p>
                </div>
              </div>

              {response.feedback && (
                <div className="bg-blue-50 p-4 rounded mb-4">
                  <h4 className="font-semibold text-blue-900 mb-2">Feedback:</h4>
                  <p className="text-blue-800">{response.feedback}</p>
                </div>
              )}

              {response.evaluationDetails && (
                <div className="grid grid-cols-5 gap-2 text-sm">
                  <div className="bg-gray-50 p-3 rounded text-center">
                    <p className="text-gray-600">Relevance</p>
                    <p className="font-bold text-gray-900">{response.evaluationDetails.relevance}</p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded text-center">
                    <p className="text-gray-600">Clarity</p>
                    <p className="font-bold text-gray-900">{response.evaluationDetails.clarity}</p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded text-center">
                    <p className="text-gray-600">Completeness</p>
                    <p className="font-bold text-gray-900">{response.evaluationDetails.completeness}</p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded text-center">
                    <p className="text-gray-600">Fluency</p>
                    <p className="font-bold text-gray-900">{response.evaluationDetails.fluency}</p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded text-center">
                    <p className="text-gray-600">Accuracy</p>
                    <p className="font-bold text-gray-900">{response.evaluationDetails.technicalAccuracy}</p>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ResultsPage;
