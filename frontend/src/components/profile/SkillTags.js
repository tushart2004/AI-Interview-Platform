import React, { useState } from 'react';
import { FiX, FiPlus } from 'react-icons/fi';

const SkillTags = ({ skills = [], onUpdate, editable = true }) => {
  const [input, setInput] = useState('');

  const addSkill = () => {
    const skill = input.trim();
    if (skill && !skills.includes(skill)) {
      onUpdate?.([...skills, skill]);
      setInput('');
    }
  };

  const removeSkill = (skill) => {
    onUpdate?.(skills.filter((s) => s !== skill));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSkill();
    }
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-3">
        {skills.map((skill) => (
          <span
            key={skill}
            className="inline-flex items-center gap-1 bg-blue-600/20 text-blue-400 px-3 py-1 rounded-full text-sm"
          >
            {skill}
            {editable && (
              <button onClick={() => removeSkill(skill)} className="hover:text-red-400">
                <FiX className="w-3 h-3" />
              </button>
            )}
          </span>
        ))}
        {skills.length === 0 && (
          <span className="text-sm text-gray-500 italic">No skills added yet</span>
        )}
      </div>
      {editable && (
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Add a skill..."
            className="flex-1 bg-gray-900 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={addSkill}
            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg"
          >
            <FiPlus className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default SkillTags;
