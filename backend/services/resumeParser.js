/**
 * Resume Parser Service
 * Parses uploaded resumes (PDF/DOCX) and extracts text for AI question generation.
 */

class ResumeParser {
  /**
   * Parse resume text and extract structured information
   */
  static parseResumeText(rawText) {
    if (!rawText) return null;

    return {
      rawText: rawText.substring(0, 5000), // limit for AI prompts
      skills: this.extractSkills(rawText),
      experience: this.extractExperience(rawText),
      education: this.extractEducation(rawText),
      projects: this.extractProjects(rawText),
    };
  }

  /**
   * Extract skills from resume text
   */
  static extractSkills(text) {
    const techSkills = [
      'javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'ruby', 'go', 'rust', 'swift',
      'react', 'angular', 'vue', 'node.js', 'express', 'django', 'flask', 'spring',
      'mongodb', 'postgresql', 'mysql', 'redis', 'elasticsearch',
      'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'terraform',
      'git', 'ci/cd', 'jenkins', 'github actions',
      'machine learning', 'deep learning', 'nlp', 'computer vision',
      'data structures', 'algorithms', 'system design', 'microservices',
      'rest api', 'graphql', 'websocket',
      'html', 'css', 'sass', 'tailwind', 'bootstrap',
      'tensorflow', 'pytorch', 'pandas', 'numpy', 'scikit-learn',
      'sql', 'nosql', 'firebase', 'supabase',
      'agile', 'scrum', 'jira', 'confluence',
    ];

    const lower = text.toLowerCase();
    return techSkills.filter((skill) => lower.includes(skill));
  }

  /**
   * Extract experience sections
   */
  static extractExperience(text) {
    const experiencePatterns = [
      /(\d+)\+?\s*years?\s*(?:of)?\s*experience/gi,
      /experience:?\s*(\d+)\s*years?/gi,
    ];

    const years = [];
    for (const pattern of experiencePatterns) {
      const matches = text.matchAll(pattern);
      for (const match of matches) {
        years.push(parseInt(match[1]));
      }
    }

    return {
      yearsOfExperience: years.length > 0 ? Math.max(...years) : null,
      mentions: years,
    };
  }

  /**
   * Extract education info
   */
  static extractEducation(text) {
    const degrees = [];
    const degreePatterns = [
      /(?:B\.?S\.?|Bachelor(?:'s)?)\s+(?:of|in)\s+([A-Za-z\s]+)/gi,
      /(?:M\.?S\.?|Master(?:'s)?)\s+(?:of|in)\s+([A-Za-z\s]+)/gi,
      /(?:Ph\.?D\.?|Doctorate)\s+(?:of|in)\s+([A-Za-z\s]+)/gi,
      /(?:B\.?Tech|M\.?Tech)\s+(?:in)?\s*([A-Za-z\s]+)/gi,
      /(?:BCA|MCA|BBA|MBA)/gi,
    ];

    for (const pattern of degreePatterns) {
      const matches = text.matchAll(pattern);
      for (const match of matches) {
        degrees.push(match[0].trim());
      }
    }

    return degrees;
  }

  /**
   * Extract project mentions
   */
  static extractProjects(text) {
    const lines = text.split('\n');
    const projects = [];
    let inProjectSection = false;

    for (const line of lines) {
      if (/projects?/i.test(line) && line.trim().length < 50) {
        inProjectSection = true;
        continue;
      }
      if (inProjectSection && line.trim().length > 0) {
        if (/^(experience|education|skills|certif)/i.test(line.trim())) {
          inProjectSection = false;
          continue;
        }
        if (line.trim().length > 10 && line.trim().length < 200) {
          projects.push(line.trim());
        }
      }
    }

    return projects.slice(0, 10);
  }
}

module.exports = ResumeParser;
