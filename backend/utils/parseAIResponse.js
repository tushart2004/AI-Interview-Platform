/**
 * Robust JSON extraction from AI responses.
 * Handles cases where LLMs (especially Groq/Llama) wrap JSON in explanatory text,
 * markdown code fences, or return slightly malformed JSON.
 */

function parseAIResponse(response) {
  if (!response || typeof response !== 'string') {
    throw new Error('Empty or invalid AI response');
  }

  let trimmed = response.trim();

  // Remove any trailing incomplete content after the last complete JSON
  // This handles truncated responses that end with partial text
  
  // 1. Try direct parse first (ideal case)
  try {
    return JSON.parse(trimmed);
  } catch (_) {
    // continue to extraction strategies
  }

  // 2. Extract from markdown code fences: ```json ... ``` or ``` ... ```
  const fenceMatch = trimmed.match(/```(?:json)?\s*\n?([\s\S]*?)\n?\s*```/);
  if (fenceMatch) {
    try {
      return JSON.parse(fenceMatch[1].trim());
    } catch (_) {
      // Try to fix truncated JSON in code fence
      const partialJson = fenceMatch[1].trim();
      const fixed = tryFixTruncatedJson(partialJson);
      if (fixed) {
        try {
          return JSON.parse(fixed);
        } catch (_) {}
      }
    }
  }

  // 3. Handle responses that start with ```json but don't have closing fence
  const openFenceMatch = trimmed.match(/```(?:json)?\s*\n?([\s\S]+)/);
  if (openFenceMatch) {
    const content = openFenceMatch[1].replace(/```\s*$/, '').trim();
    const fixed = tryFixTruncatedJson(content);
    if (fixed) {
      try {
        return JSON.parse(fixed);
      } catch (_) {}
    }
  }

  // 4. Find the first { ... } or [ ... ] block (greedy, outermost)
  const jsonBlock = extractOutermostJSON(trimmed);
  if (jsonBlock) {
    try {
      return JSON.parse(jsonBlock);
    } catch (_) {
      // Try fixing common issues: trailing commas, single quotes
      try {
        const fixed = jsonBlock
          .replace(/,\s*([}\]])/g, '$1')        // trailing commas
          .replace(/(['"])?(\w+)(['"])?\s*:/g, '"$2":') // unquoted keys
          .replace(/:\s*'([^']*)'/g, ': "$1"');  // single-quoted values
        return JSON.parse(fixed);
      } catch (_) {
        // Try to fix truncated JSON
        const fixedTruncated = tryFixTruncatedJson(jsonBlock);
        if (fixedTruncated) {
          try {
            return JSON.parse(fixedTruncated);
          } catch (_) {}
        }
      }
    }
  }

  throw new Error(`Could not extract valid JSON from AI response: ${trimmed.substring(0, 120)}...`);
}

/**
 * Try to fix truncated JSON by closing unclosed brackets/braces
 */
function tryFixTruncatedJson(str) {
  if (!str) return null;
  
  // Remove trailing incomplete strings or values
  let fixed = str.trim();
  
  // If it ends with a partial string, try to close it
  const lastQuoteIndex = fixed.lastIndexOf('"');
  const lastOpenBrace = Math.max(fixed.lastIndexOf('{'), fixed.lastIndexOf('['));
  const lastCloseBrace = Math.max(fixed.lastIndexOf('}'), fixed.lastIndexOf(']'));
  
  // If last quote is after last close brace, we might have an incomplete string
  if (lastQuoteIndex > lastCloseBrace) {
    // Count quotes to see if we need to close a string
    const quoteCount = (fixed.match(/"/g) || []).length;
    if (quoteCount % 2 === 1) {
      // Odd number of quotes - find where to truncate
      const lastCompleteField = fixed.lastIndexOf('",');
      const lastCompleteValue = fixed.lastIndexOf('": ');
      const truncatePoint = Math.max(lastCompleteField, lastCompleteValue);
      if (truncatePoint > 0) {
        fixed = fixed.substring(0, truncatePoint + (lastCompleteField > lastCompleteValue ? 1 : 0));
      }
    }
  }
  
  // Remove trailing commas
  fixed = fixed.replace(/,\s*$/, '');
  
  // Count and close unclosed brackets
  let openBraces = 0;
  let openBrackets = 0;
  let inString = false;
  let escape = false;
  
  for (let i = 0; i < fixed.length; i++) {
    const ch = fixed[i];
    if (escape) {
      escape = false;
      continue;
    }
    if (ch === '\\') {
      escape = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;
    
    if (ch === '{') openBraces++;
    if (ch === '}') openBraces--;
    if (ch === '[') openBrackets++;
    if (ch === ']') openBrackets--;
  }
  
  // Close any remaining open braces/brackets
  while (openBrackets > 0) {
    fixed += ']';
    openBrackets--;
  }
  while (openBraces > 0) {
    fixed += '}';
    openBraces--;
  }
  
  return fixed;
}

/**
 * Extract the outermost JSON object or array from a string
 */
function extractOutermostJSON(str) {
  // Try object first, then array
  for (const [open, close] of [['{', '}'], ['[', ']']]) {
    const start = str.indexOf(open);
    if (start === -1) continue;

    let depth = 0;
    let inString = false;
    let escape = false;

    for (let i = start; i < str.length; i++) {
      const ch = str[i];

      if (escape) {
        escape = false;
        continue;
      }
      if (ch === '\\') {
        escape = true;
        continue;
      }
      if (ch === '"') {
        inString = !inString;
        continue;
      }
      if (inString) continue;

      if (ch === open) depth++;
      if (ch === close) depth--;

      if (depth === 0) {
        return str.substring(start, i + 1);
      }
    }
  }
  return null;
}

module.exports = parseAIResponse;
