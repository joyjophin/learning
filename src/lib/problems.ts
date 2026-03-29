export type FractionType = 'same_denominator' | 'same_numerator' | 'benchmarks' | 'unlike';

export interface Fraction {
  numerator: number;
  denominator: number;
}

export interface Problem {
  id: string;
  type: FractionType;
  fraction1: Fraction;
  fraction2: Fraction;
  correctAnswer: '<' | '=' | '>';
  strategyText: string;
}

function getRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getCorrectAnswer(f1: Fraction, f2: Fraction): '<' | '=' | '>' {
  const val1 = f1.numerator / f1.denominator;
  const val2 = f2.numerator / f2.denominator;
  if (Math.abs(val1 - val2) < 0.0001) return '=';
  return val1 < val2 ? '<' : '>';
}

export function generateProblem(type: FractionType): Problem {
  let f1: Fraction = { numerator: 1, denominator: 2 };
  let f2: Fraction = { numerator: 1, denominator: 2 };
  let strategyText = '';

  while (true) {
    if (type === 'same_denominator') {
      const denominator = getRandomInt(3, 12);
      const num1 = getRandomInt(1, denominator - 1);
      let num2 = getRandomInt(1, denominator - 1);
      while (num1 === num2) {
        num2 = getRandomInt(1, denominator - 1);
      }
      f1 = { numerator: num1, denominator };
      f2 = { numerator: num2, denominator };
      strategyText = `Think: The pieces are the same size (${denominator}ths). More pieces means a larger fraction.`;
    } else if (type === 'same_numerator') {
      const numerator = getRandomInt(1, 6);
      const den1 = getRandomInt(numerator + 1, 12);
      let den2 = getRandomInt(numerator + 1, 12);
      while (den1 === den2) {
        den2 = getRandomInt(numerator + 1, 12);
      }
      f1 = { numerator, denominator: den1 };
      f2 = { numerator, denominator: den2 };
      strategyText = `Think: Same number of pieces, but ${Math.min(den1, den2)}ths are larger than ${Math.max(den1, den2)}ths.`;
    } else if (type === 'benchmarks') {
      // One fraction is near or exactly 1/2, the other is clearly less or more
      const isF1Benchmark = Math.random() > 0.5;
      const benchmarkDenom = getRandomInt(2, 6) * 2; // Even denominator for clean 1/2
      const benchmarkFraction = { numerator: benchmarkDenom / 2, denominator: benchmarkDenom };
      
      const otherDenom = getRandomInt(3, 11);
      let otherNumerator;
      if (Math.random() > 0.5) {
        // More than 1/2
        otherNumerator = Math.floor(otherDenom / 2) + getRandomInt(1, 3);
      } else {
        // Less than 1/2
        otherNumerator = Math.floor(otherDenom / 2) - getRandomInt(1, 3);
        if (otherNumerator < 1) otherNumerator = 1;
      }
      const otherFraction = { numerator: Math.min(otherNumerator, otherDenom - 1), denominator: otherDenom };

      if (isF1Benchmark) {
        f1 = benchmarkFraction;
        f2 = otherFraction;
      } else {
        f1 = otherFraction;
        f2 = benchmarkFraction;
      }
      
      strategyText = `Think: Compare to the benchmark 1/2. Is the fraction more than half or less than half?`;
    } else if (type === 'unlike') {
      const den1 = getRandomInt(3, 9);
      const den2 = getRandomInt(3, 9);
      if (den1 !== den2) {
         const num1 = getRandomInt(1, den1 - 1);
         const num2 = getRandomInt(1, den2 - 1);
         f1 = { numerator: num1, denominator: den1 };
         f2 = { numerator: num2, denominator: den2 };
         strategyText = `Think: Find a common denominator or cross-multiply to compare pieces accurately.`;
      } else {
          continue; // Try again to ensure unlike denominators
      }
    }
    
    // Allow equivalent fractions occasionally, especially for unlike denominators
    if (getCorrectAnswer(f1, f2) !== '=' || Math.random() > 0.8) {
        break;
    }
  }

  return {
    id: Math.random().toString(36).substring(7),
    type,
    fraction1: f1,
    fraction2: f2,
    correctAnswer: getCorrectAnswer(f1, f2),
    strategyText
  };
}

export function generateProblemSet(count: number = 10): Problem[] {
    const types: FractionType[] = ['same_denominator', 'same_numerator', 'benchmarks', 'unlike'];
    const problems: Problem[] = [];
    for (let i = 0; i < count; i++) {
        // Ensure somewhat even distribution initially
        const type = types[i % types.length];
        problems.push(generateProblem(type));
    }
    // Shuffle the array
    for (let i = problems.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [problems[i], problems[j]] = [problems[j], problems[i]];
    }
    return problems;
}
